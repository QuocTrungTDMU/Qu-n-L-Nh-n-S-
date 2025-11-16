import Luong from "../models/Luong.js";
import NhanVien from "../models/NhanVien.js";
import ExcelJS from "exceljs";

// @desc    Get all salary records with filters
// @route   GET /api/luong
// @access  Private
export const getLuongs = async (req, res) => {
  try {
    const { search, thang, nam, page = 1, limit = 10 } = req.query;

    let query = {};

    // Search by employee name or code
    if (search) {
      const employees = await NhanVien.find({
        $or: [
          { ten_nv: { $regex: search, $options: "i" } },
          { ma_nv: { $regex: search, $options: "i" } },
        ],
      }).select("_id");

      query.nhan_vien_id = { $in: employees.map((e) => e._id) };
    }

    // Filter by month/year
    if (thang) {
      query.thang = parseInt(thang);
    }
    if (nam) {
      query.nam = parseInt(nam);
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const luongs = await Luong.find(query)
      .populate({
        path: "nhan_vien_id",
        select: "ma_nv ten_nv",
        populate: {
          path: "chuc_vu_id",
          select: "ten_chuc_vu luong_ngay",
        },
      })
      .sort({ ngay_cham: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await Luong.countDocuments(query);

    res.json({
      success: true,
      data: luongs,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get single salary record
// @route   GET /api/luong/:id
// @access  Private
export const getLuong = async (req, res) => {
  try {
    const luong = await Luong.findById(req.params.id).populate({
      path: "nhan_vien_id",
      select: "ma_nv ten_nv",
      populate: {
        path: "chuc_vu_id",
        select: "ten_chuc_vu luong_ngay",
      },
    });

    if (!luong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bảng lương",
      });
    }

    res.json({
      success: true,
      data: luong,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Calculate salary for employee
// @route   POST /api/luong/calculate
// @access  Private/Admin
export const calculateSalary = async (req, res) => {
  try {
    const {
      nhan_vien_id,
      ngay_cong,
      phu_cap,
      khoan_nop,
      tam_ung,
      ngay_cham,
      ghi_chu,
    } = req.body;

    // Validate required fields
    if (!nhan_vien_id || !ngay_cong || !ngay_cham) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin bắt buộc",
      });
    }

    // Get employee with position info
    const employee = await NhanVien.findById(nhan_vien_id).populate(
      "chuc_vu_id"
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhân viên",
      });
    }

    // Check if employee has position
    if (!employee.chuc_vu_id) {
      return res.status(400).json({
        success: false,
        message:
          "Nhân viên chưa được gán chức vụ. Vui lòng cập nhật thông tin chức vụ cho nhân viên!",
      });
    }

    // Check if position has salary info
    if (
      !employee.chuc_vu_id.luong_ngay ||
      employee.chuc_vu_id.luong_ngay <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: `Chức vụ "${employee.chuc_vu_id.ten_chuc_vu}" chưa có thông tin lương ngày. Vui lòng cập nhật lương ngày cho chức vụ này!`,
      });
    }

    // Calculate salary with OT
    const luong_ngay = employee.chuc_vu_id.luong_ngay;
    const ngay_cong_num = parseInt(ngay_cong);
    let luong_thang = 0;

    // If ngay_cong > 25, OT days x2
    if (ngay_cong_num <= 25) {
      luong_thang = ngay_cong_num * luong_ngay;
    } else {
      luong_thang = (25 + (ngay_cong_num - 25) * 2) * luong_ngay;
    }

    // Auto calculate khoan_nop (insurance)
    const bao_hiem_xa_hoi = luong_thang * 0.08; // 8%
    const bao_hiem_y_te = luong_thang * 0.015; // 1.5%
    const bao_hiem_that_nghiep = luong_thang * 0.01; // 1%
    const khoan_nop_auto =
      bao_hiem_xa_hoi + bao_hiem_y_te + bao_hiem_that_nghiep;

    const phu_cap_num = parseFloat(phu_cap) || 0;
    const khoan_nop_num = parseFloat(khoan_nop) || khoan_nop_auto; // Use provided or auto
    const tam_ung_num = parseFloat(tam_ung) || 0;

    // Check tam_ung limit (max 2/3 luong_thang)
    const tam_ung_max = (2 / 3) * luong_thang;
    if (tam_ung_num > tam_ung_max) {
      return res.status(400).json({
        success: false,
        message: `Tạm ứng vượt quá 2/3 lương tháng. Tối đa: ${Math.ceil(
          tam_ung_max
        )} VNĐ`,
      });
    }

    const thuc_lanh = luong_thang + phu_cap_num - khoan_nop_num - tam_ung_num;

    // Generate ma_luong
    const ma_luong = "ML" + Date.now();

    // Check if salary already exists for this employee in this month
    const existingLuong = await Luong.findOne({
      nhan_vien_id,
      ngay_cham: {
        $gte: new Date(
          new Date(ngay_cham).getFullYear(),
          new Date(ngay_cham).getMonth(),
          1
        ),
        $lte: new Date(
          new Date(ngay_cham).getFullYear(),
          new Date(ngay_cham).getMonth() + 1,
          0
        ),
      },
    });

    if (existingLuong) {
      return res.status(400).json({
        success: false,
        message: "Đã tính lương cho nhân viên này trong tháng này",
      });
    }

    // Create salary record
    const luong = await Luong.create({
      ma_luong,
      nhan_vien_id,
      luong_thang,
      ngay_cong: parseInt(ngay_cong),
      phu_cap: phu_cap_num,
      khoan_nop: khoan_nop_num,
      tam_ung: tam_ung_num,
      thuc_lanh,
      ngay_cham: new Date(ngay_cham),
      ghi_chu: ghi_chu || "",
      nguoi_tao_id: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Tính lương thành công",
      data: luong,
    });
  } catch (error) {
    console.error("Error calculating salary:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Lỗi khi tính lương",
      error: error.message,
    });
  }
};

// @desc    Update salary record
// @route   PUT /api/luong/:id
// @access  Private/Admin
export const updateLuong = async (req, res) => {
  try {
    const { ngay_cong, phu_cap, khoan_nop, tam_ung, ghi_chu } = req.body;

    const luong = await Luong.findById(req.params.id).populate({
      path: "nhan_vien_id",
      populate: { path: "chuc_vu_id" },
    });

    if (!luong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bảng lương",
      });
    }

    // Recalculate if ngay_cong changed
    if (ngay_cong) {
      const luong_ngay = luong.nhan_vien_id.chuc_vu_id.luong_ngay;
      luong.luong_thang = luong_ngay * parseInt(ngay_cong);
      luong.ngay_cong = parseInt(ngay_cong);
    }

    // Update other fields
    if (phu_cap !== undefined) luong.phu_cap = parseFloat(phu_cap);
    if (khoan_nop !== undefined) luong.khoan_nop = parseFloat(khoan_nop);
    if (tam_ung !== undefined) luong.tam_ung = parseFloat(tam_ung);
    if (ghi_chu !== undefined) luong.ghi_chu = ghi_chu;

    // Recalculate thuc_lanh
    luong.thuc_lanh =
      luong.luong_thang + luong.phu_cap - luong.khoan_nop - luong.tam_ung;

    // Update modifier
    luong.nguoi_sua_id = req.user._id;
    luong.ngay_sua = Date.now();

    await luong.save();

    res.json({
      success: true,
      message: "Cập nhật bảng lương thành công",
      data: luong,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Lỗi khi cập nhật",
      error: error.message,
    });
  }
};

// @desc    Delete salary record
// @route   DELETE /api/luong/:id
// @access  Private/Admin
export const deleteLuong = async (req, res) => {
  try {
    const luong = await Luong.findById(req.params.id);

    if (!luong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bảng lương",
      });
    }

    await luong.deleteOne();

    res.json({
      success: true,
      message: "Xóa bảng lương thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get salary statistics
// @route   GET /api/luong/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const { thang, nam } = req.query;

    let query = {};
    if (thang && nam) {
      const startDate = new Date(nam, thang - 1, 1);
      const endDate = new Date(nam, thang, 0);
      query.ngay_cham = { $gte: startDate, $lte: endDate };
    }

    const stats = await Luong.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalSalary: { $sum: "$thuc_lanh" },
          avgSalary: { $avg: "$thuc_lanh" },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      success: true,
      data: stats[0] || { totalSalary: 0, avgSalary: 0, count: 0 },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Export salary to Excel
// @route   GET /api/luong/export
// @access  Private
export const exportToExcel = async (req, res) => {
  try {
    const { thang, nam } = req.query;

    let query = {};
    if (thang && nam) {
      const startDate = new Date(nam, thang - 1, 1);
      const endDate = new Date(nam, thang, 0);
      query.ngay_cham = { $gte: startDate, $lte: endDate };
    }

    const luongs = await Luong.find(query)
      .populate({
        path: "nhan_vien_id",
        select: "ma_nv ten_nv",
        populate: {
          path: "chuc_vu_id",
          select: "ten_chuc_vu luong_ngay",
        },
      })
      .sort({ ngay_cham: -1 });

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Bảng Lương");

    // Add title
    worksheet.mergeCells("A1:J1");
    worksheet.getCell("A1").value = "BÁO CÁO BẢNG LƯƠNG";
    worksheet.getCell("A1").font = { size: 16, bold: true };
    worksheet.getCell("A1").alignment = {
      vertical: "middle",
      horizontal: "center",
    };

    // Add date info if filtered
    if (thang && nam) {
      worksheet.mergeCells("A2:J2");
      worksheet.getCell("A2").value = `Tháng ${thang}/${nam}`;
      worksheet.getCell("A2").font = { size: 12, bold: true };
      worksheet.getCell("A2").alignment = {
        vertical: "middle",
        horizontal: "center",
      };
    }

    // Add headers
    const headerRow = worksheet.addRow([
      "STT",
      "Mã lương",
      "Mã NV",
      "Tên nhân viên",
      "Chức vụ",
      "Ngày công",
      "Lương tháng",
      "Phụ cấp",
      "Tạm ứng",
      "Thực lãnh",
    ]);

    headerRow.font = { bold: true };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFD3D3D3" },
    };
    headerRow.alignment = { vertical: "middle", horizontal: "center" };

    // Add data
    luongs.forEach((luong, index) => {
      worksheet.addRow([
        index + 1,
        luong.ma_luong,
        luong.nhan_vien_id?.ma_nv || "",
        luong.nhan_vien_id?.ten_nv || "",
        luong.nhan_vien_id?.chuc_vu_id?.ten_chuc_vu || "",
        luong.ngay_cong,
        luong.luong_thang,
        luong.phu_cap,
        luong.tam_ung,
        luong.thuc_lanh,
      ]);
    });

    // Auto width columns
    worksheet.columns = [
      { width: 5 },
      { width: 15 },
      { width: 15 },
      { width: 25 },
      { width: 20 },
      { width: 12 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
      { width: 15 },
    ];

    // Format numbers
    for (let i = 4 + (thang && nam ? 1 : 0); i <= worksheet.rowCount; i++) {
      worksheet.getCell(`G${i}`).numFmt = "#,##0";
      worksheet.getCell(`H${i}`).numFmt = "#,##0";
      worksheet.getCell(`I${i}`).numFmt = "#,##0";
      worksheet.getCell(`J${i}`).numFmt = "#,##0";
    }

    // Set response headers
    const filename = `Bang_Luong_${thang || "All"}_${
      nam || new Date().getFullYear()
    }.xlsx`;
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error("Export error:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xuất file Excel",
      error: error.message,
    });
  }
};
