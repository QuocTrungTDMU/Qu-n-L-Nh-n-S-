import Nhom from "../models/Nhom.js";
import ChiTietNhom from "../models/ChiTietNhom.js";
import NhanVien from "../models/NhanVien.js";

// @desc    Get all nhoms
// @route   GET /api/nhom
// @access  Private
export const getNhoms = async (req, res) => {
  try {
    const nhoms = await Nhom.find()
      .populate("nguoi_tao_id", "ten ho")
      .sort({ createdAt: -1 });

    // Get employee count for each group
    const nhomsWithCount = await Promise.all(
      nhoms.map(async (nhom) => {
        const count = await ChiTietNhom.countDocuments({ nhom_id: nhom._id });
        const nhomObj = nhom.toObject();

        // Handle old data format (nguoi_tao as String) vs new format (nguoi_tao_id as ObjectId)
        const nguoiTao = nhomObj.nguoi_tao_id
          ? `${nhomObj.nguoi_tao_id.ho} ${nhomObj.nguoi_tao_id.ten}`
          : nhomObj.nguoi_tao || "Admin";

        return {
          _id: nhomObj._id,
          ma_nhom: nhomObj.ma_nhom,
          ten_nhom: nhomObj.ten_nhom,
          mo_ta: nhomObj.mo_ta,
          nguoi_tao: nguoiTao,
          createdAt: nhomObj.createdAt,
          updatedAt: nhomObj.updatedAt,
          so_luong_nhan_vien: count,
        };
      })
    );

    res.json({
      success: true,
      data: nhomsWithCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get single nhom
// @route   GET /api/nhom/:id
// @access  Private
export const getNhom = async (req, res) => {
  try {
    const nhom = await Nhom.findById(req.params.id)
      .populate("nguoi_tao_id", "ten ho")
      .populate("nguoi_sua_id", "ten ho");

    if (!nhom) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhóm",
      });
    }

    // Get employee count
    const count = await ChiTietNhom.countDocuments({ nhom_id: nhom._id });

    const nhomObj = nhom.toObject();

    res.json({
      success: true,
      data: {
        ...nhomObj,
        nguoi_tao_id: nhomObj.nguoi_tao_id || null,
        nguoi_sua_id: nhomObj.nguoi_sua_id || null,
        so_luong_nhan_vien: count,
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

// @desc    Get employees in nhom
// @route   GET /api/nhom/:id/nhanvien
// @access  Private
export const getNhomEmployees = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    const nhom = await Nhom.findById(req.params.id);
    if (!nhom) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhóm",
      });
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Get all employees in this group
    const chiTietNhoms = await ChiTietNhom.find({ nhom_id: req.params.id })
      .populate({
        path: "nhan_vien_id",
        populate: [
          { path: "chuc_vu_id", select: "ten_chuc_vu" },
          { path: "phong_ban_id", select: "ten_phong_ban" },
        ],
      })
      .sort({ ngay_them: -1 });

    let employees = chiTietNhoms
      .map((ct) => {
        if (!ct.nhan_vien_id) return null;

        const empObj = ct.nhan_vien_id.toObject();
        return {
          ...empObj,
          chi_tiet_nhom_id: ct._id,
          ngay_them: ct.ngay_them,
          // Preserve populated fields
          chuc_vu_id: empObj.chuc_vu_id,
          phong_ban_id: empObj.phong_ban_id,
        };
      })
      .filter((e) => e !== null); // Filter out null employees

    // Apply search filter
    if (search) {
      employees = employees.filter(
        (emp) =>
          emp.ten_nv?.toLowerCase().includes(search.toLowerCase()) ||
          emp.ma_nv?.toLowerCase().includes(search.toLowerCase())
      );
    }

    const total = employees.length;
    const paginatedEmployees = employees.slice(skip, skip + limitNum);

    res.json({
      success: true,
      data: paginatedEmployees,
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

// @desc    Create new nhom
// @route   POST /api/nhom
// @access  Private/Admin
export const createNhom = async (req, res) => {
  try {
    const { ten_nhom, mo_ta } = req.body;

    // Validate required fields
    if (!ten_nhom || !ten_nhom.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên nhóm",
      });
    }

    // Generate ma_nhom
    const ma_nhom = "GRP" + Date.now();

    // Create nhom
    const nhom = await Nhom.create({
      ma_nhom,
      ten_nhom: ten_nhom.trim(),
      mo_ta: mo_ta || "",
      nguoi_tao_id: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Tạo nhóm thành công",
      data: nhom,
    });
  } catch (error) {
    console.error("Error creating nhom:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Lỗi khi tạo nhóm",
      error: error.message,
    });
  }
};

// @desc    Update nhom
// @route   PUT /api/nhom/:id
// @access  Private/Admin
export const updateNhom = async (req, res) => {
  try {
    const { ten_nhom, mo_ta } = req.body;

    const nhom = await Nhom.findById(req.params.id);

    if (!nhom) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhóm",
      });
    }

    // Validate
    if (!ten_nhom || !ten_nhom.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên nhóm",
      });
    }

    // Update fields
    nhom.ten_nhom = ten_nhom.trim();
    nhom.mo_ta = mo_ta || "";
    nhom.nguoi_sua_id = req.user._id;

    await nhom.save();

    res.json({
      success: true,
      message: "Cập nhật nhóm thành công",
      data: nhom,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Lỗi khi cập nhật",
      error: error.message,
    });
  }
};

// @desc    Delete nhom
// @route   DELETE /api/nhom/:id
// @access  Private/Admin
export const deleteNhom = async (req, res) => {
  try {
    const nhom = await Nhom.findById(req.params.id);

    if (!nhom) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhóm",
      });
    }

    // Delete all chi tiet nhom
    await ChiTietNhom.deleteMany({ nhom_id: req.params.id });

    // Delete nhom
    await nhom.deleteOne();

    res.json({
      success: true,
      message: "Xóa nhóm thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Add employee to nhom
// @route   POST /api/nhom/:id/nhanvien
// @access  Private/Admin
export const addEmployeeToNhom = async (req, res) => {
  try {
    const { nhan_vien_id } = req.body;

    if (!nhan_vien_id) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng chọn nhân viên",
      });
    }

    // Check if nhom exists
    const nhom = await Nhom.findById(req.params.id);
    if (!nhom) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhóm",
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

    // Check if already exists
    const existing = await ChiTietNhom.findOne({
      nhom_id: req.params.id,
      nhan_vien_id,
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Nhân viên đã có trong nhóm",
      });
    }

    // Add to group
    const chiTietNhom = await ChiTietNhom.create({
      nhom_id: req.params.id,
      nhan_vien_id,
      ngay_them: new Date(),
    });

    // Populate before sending
    await chiTietNhom.populate({
      path: "nhan_vien_id",
      populate: [
        { path: "chuc_vu_id", select: "ten_chuc_vu" },
        { path: "phong_ban_id", select: "ten_phong_ban" },
      ],
    });

    res.status(201).json({
      success: true,
      message: "Thêm nhân viên vào nhóm thành công",
      data: chiTietNhom,
    });
  } catch (error) {
    console.error("Error adding employee to nhom:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Lỗi khi thêm nhân viên",
      error: error.message,
    });
  }
};

// @desc    Remove employee from nhom
// @route   DELETE /api/nhom/:id/nhanvien/:employeeId
// @access  Private/Admin
export const removeEmployeeFromNhom = async (req, res) => {
  try {
    const chiTietNhom = await ChiTietNhom.findOne({
      nhom_id: req.params.id,
      nhan_vien_id: req.params.employeeId,
    });

    if (!chiTietNhom) {
      return res.status(404).json({
        success: false,
        message: "Nhân viên không có trong nhóm",
      });
    }

    await chiTietNhom.deleteOne();

    res.json({
      success: true,
      message: "Xóa nhân viên khỏi nhóm thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
