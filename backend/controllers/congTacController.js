import CongTac from "../models/CongTac.js";
import NhanVien from "../models/NhanVien.js";

// @desc    Get all cong tac with filters
// @route   GET /api/congtac
// @access  Private
export const getCongTacs = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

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

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const congTacs = await CongTac.find(query)
      .populate({
        path: "nhan_vien_id",
        select: "ma_nv ten_nv",
        populate: {
          path: "chuc_vu_id",
          select: "ten_chuc_vu",
        },
      })
      .populate("nguoi_tao_id", "ten ho")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    const total = await CongTac.countDocuments(query);

    res.json({
      success: true,
      data: congTacs,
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

// @desc    Get single cong tac
// @route   GET /api/congtac/:id
// @access  Private
export const getCongTac = async (req, res) => {
  try {
    const congTac = await CongTac.findById(req.params.id)
      .populate({
        path: "nhan_vien_id",
        select: "ma_nv ten_nv",
        populate: {
          path: "chuc_vu_id",
          select: "ten_chuc_vu",
        },
      })
      .populate("nguoi_tao_id", "ten ho")
      .populate("nguoi_sua_id", "ten ho");

    if (!congTac) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy công tác",
      });
    }

    res.json({
      success: true,
      data: congTac,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Create new cong tac
// @route   POST /api/congtac
// @access  Private/Admin
export const createCongTac = async (req, res) => {
  try {
    const {
      nhan_vien_id,
      ngay_bat_dau,
      ngay_ket_thuc,
      dia_diem,
      muc_dich,
      ghi_chu,
    } = req.body;

    // Validate required fields
    if (
      !nhan_vien_id ||
      !ngay_bat_dau ||
      !ngay_ket_thuc ||
      !dia_diem ||
      !muc_dich
    ) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin bắt buộc",
      });
    }

    // Check if employee exists
    const employee = await NhanVien.findById(nhan_vien_id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhân viên",
      });
    }

    // Validate dates
    if (new Date(ngay_ket_thuc) < new Date(ngay_bat_dau)) {
      return res.status(400).json({
        success: false,
        message: "Ngày kết thúc phải sau ngày bắt đầu",
      });
    }

    // Generate ma_cong_tac
    const ma_cong_tac = "MCT" + Date.now();

    // Auto determine trang_thai based on dates
    const now = new Date();
    const startDate = new Date(ngay_bat_dau);
    const endDate = new Date(ngay_ket_thuc);
    let trang_thai = 1; // Đang công tác

    if (now > endDate) {
      trang_thai = 0; // Đã kết thúc
    }

    // Create cong tac
    const congTac = await CongTac.create({
      ma_cong_tac,
      nhan_vien_id,
      ngay_bat_dau,
      ngay_ket_thuc,
      dia_diem,
      muc_dich,
      ghi_chu: ghi_chu || "",
      trang_thai,
      nguoi_tao_id: req.user._id,
    });

    // Populate before sending response
    await congTac.populate({
      path: "nhan_vien_id",
      select: "ma_nv ten_nv",
      populate: {
        path: "chuc_vu_id",
        select: "ten_chuc_vu",
      },
    });

    res.status(201).json({
      success: true,
      message: "Thêm công tác thành công",
      data: congTac,
    });
  } catch (error) {
    console.error("Error creating cong tac:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Lỗi khi thêm công tác",
      error: error.message,
    });
  }
};

// @desc    Update cong tac
// @route   PUT /api/congtac/:id
// @access  Private/Admin
export const updateCongTac = async (req, res) => {
  try {
    const { ngay_bat_dau, ngay_ket_thuc, dia_diem, muc_dich, ghi_chu } =
      req.body;

    const congTac = await CongTac.findById(req.params.id);

    if (!congTac) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy công tác",
      });
    }

    // Validate dates
    if (ngay_ket_thuc && ngay_bat_dau) {
      if (new Date(ngay_ket_thuc) < new Date(ngay_bat_dau)) {
        return res.status(400).json({
          success: false,
          message: "Ngày kết thúc phải sau ngày bắt đầu",
        });
      }
    }

    // Update fields
    if (ngay_bat_dau) congTac.ngay_bat_dau = ngay_bat_dau;
    if (ngay_ket_thuc) congTac.ngay_ket_thuc = ngay_ket_thuc;
    if (dia_diem) congTac.dia_diem = dia_diem;
    if (muc_dich) congTac.muc_dich = muc_dich;
    if (ghi_chu !== undefined) congTac.ghi_chu = ghi_chu;

    // Auto update trang_thai based on dates
    const now = new Date();
    const endDate = new Date(congTac.ngay_ket_thuc);
    congTac.trang_thai = now > endDate ? 0 : 1;

    // Update modifier
    congTac.nguoi_sua_id = req.user._id;

    await congTac.save();

    // Populate before sending response
    await congTac.populate({
      path: "nhan_vien_id",
      select: "ma_nv ten_nv",
      populate: {
        path: "chuc_vu_id",
        select: "ten_chuc_vu",
      },
    });

    res.json({
      success: true,
      message: "Cập nhật công tác thành công",
      data: congTac,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Lỗi khi cập nhật",
      error: error.message,
    });
  }
};

// @desc    Delete cong tac
// @route   DELETE /api/congtac/:id
// @access  Private/Admin
export const deleteCongTac = async (req, res) => {
  try {
    const congTac = await CongTac.findById(req.params.id);

    if (!congTac) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy công tác",
      });
    }

    await congTac.deleteOne();

    res.json({
      success: true,
      message: "Xóa công tác thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
