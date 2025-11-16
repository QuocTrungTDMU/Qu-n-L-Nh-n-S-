import NhanVien from "../models/NhanVien.js";
import PhongBan from "../models/PhongBan.js";
import ChucVu from "../models/ChucVu.js";

// @desc    Get all employees (with search, filter, pagination)
// @route   GET /api/nhanvien
// @access  Private
export const getNhanViens = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    let query = {};

    // Enhanced search by multiple fields
    if (search) {
      query.$or = [
        { ma_nv: { $regex: search, $options: "i" } },
        { ten_nv: { $regex: search, $options: "i" } },
        { noi_sinh: { $regex: search, $options: "i" } },
        { so_cmnd: { $regex: search, $options: "i" } },
        { so_dien_thoai: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }

    const total = await NhanVien.countDocuments(query);
    const nhanviens = await NhanVien.find(query)
      .populate("phong_ban_id", "ten_phong_ban")
      .populate("chuc_vu_id", "ten_chuc_vu luong_ngay")
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select("-__v");

    res.json({
      success: true,
      data: nhanviens,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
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

// @desc    Get single employee
// @route   GET /api/nhanvien/:id
// @access  Private
export const getNhanVien = async (req, res) => {
  try {
    const nhanvien = await NhanVien.findById(req.params.id)
      .populate("phong_ban_id")
      .populate("chuc_vu_id")
      .populate("bang_cap_id")
      .populate("trinh_do_id")
      .populate("chuyen_mon_id")
      .populate("loai_nv_id")
      .populate("dan_toc_id")
      .populate("ton_giao_id")
      .populate("quoc_tich_id")
      .populate("hon_nhan_id");

    if (!nhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhân viên",
      });
    }

    res.json({
      success: true,
      data: nhanvien,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Create employee
// @route   POST /api/nhanvien
// @access  Private/Admin
export const createNhanVien = async (req, res) => {
  try {
    const nhanvienData = { ...req.body };

    // Convert number fields from string to number
    if (nhanvienData.gioi_tinh) {
      nhanvienData.gioi_tinh = parseInt(nhanvienData.gioi_tinh);
    }
    if (nhanvienData.trang_thai !== undefined) {
      nhanvienData.trang_thai = parseInt(nhanvienData.trang_thai);
    }

    // Remove empty string IDs (convert to null or undefined)
    const idFields = [
      "hon_nhan_id",
      "quoc_tich_id",
      "ton_giao_id",
      "dan_toc_id",
      "loai_nv_id",
      "trinh_do_id",
      "chuyen_mon_id",
      "bang_cap_id",
      "phong_ban_id",
      "chuc_vu_id",
    ];
    idFields.forEach((field) => {
      if (nhanvienData[field] === "" || nhanvienData[field] === "null") {
        delete nhanvienData[field];
      }
    });

    // If image uploaded, add to data
    if (req.file) {
      nhanvienData.hinh_anh = req.file.filename;
    }

    // Add creator info
    if (req.user) {
      nhanvienData.nguoi_tao_id = req.user._id;
    }

    const nhanvien = await NhanVien.create(nhanvienData);

    res.status(201).json({
      success: true,
      message: "Thêm nhân viên thành công",
      data: nhanvien,
    });
  } catch (error) {
    console.error("Error creating employee:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Lỗi khi thêm nhân viên",
      error: error.message,
    });
  }
};

// @desc    Update employee
// @route   PUT /api/nhanvien/:id
// @access  Private/Admin
export const updateNhanVien = async (req, res) => {
  try {
    const updateData = { ...req.body };

    // Convert number fields from string to number
    if (updateData.gioi_tinh !== undefined) {
      updateData.gioi_tinh = parseInt(updateData.gioi_tinh);
    }
    if (updateData.trang_thai !== undefined) {
      updateData.trang_thai = parseInt(updateData.trang_thai);
    }

    // Remove empty string IDs (convert to null or undefined)
    const idFields = [
      "hon_nhan_id",
      "quoc_tich_id",
      "ton_giao_id",
      "dan_toc_id",
      "loai_nv_id",
      "trinh_do_id",
      "chuyen_mon_id",
      "bang_cap_id",
      "phong_ban_id",
      "chuc_vu_id",
    ];
    idFields.forEach((field) => {
      if (updateData[field] === "" || updateData[field] === "null") {
        delete updateData[field];
      }
    });

    // If new image uploaded, add to update data
    if (req.file) {
      updateData.hinh_anh = req.file.filename;
    }

    // Update modifier info
    if (req.user) {
      updateData.nguoi_sua_id = req.user._id;
      updateData.ngay_sua = Date.now();
    }

    const nhanvien = await NhanVien.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!nhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhân viên",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật nhân viên thành công",
      data: nhanvien,
    });
  } catch (error) {
    console.error("Error updating employee:", error);
    res.status(400).json({
      success: false,
      message: "Lỗi khi cập nhật nhân viên",
      error: error.message,
    });
  }
};

// @desc    Delete employee
// @route   DELETE /api/nhanvien/:id
// @access  Private/Admin
export const deleteNhanVien = async (req, res) => {
  try {
    const nhanvien = await NhanVien.findByIdAndDelete(req.params.id);

    if (!nhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy nhân viên",
      });
    }

    // TODO: Delete image file if exists

    res.json({
      success: true,
      message: "Xóa nhân viên thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa nhân viên",
      error: error.message,
    });
  }
};

// @desc    Get statistics
// @route   GET /api/nhanvien/stats
// @access  Private
export const getStats = async (req, res) => {
  try {
    const total = await NhanVien.countDocuments();
    const active = await NhanVien.countDocuments({ trang_thai: 1 });
    const inactive = await NhanVien.countDocuments({ trang_thai: 0 });

    // Count by gender
    const male = await NhanVien.countDocuments({ gioi_tinh: "Nam" });
    const female = await NhanVien.countDocuments({ gioi_tinh: "Nữ" });

    res.json({
      success: true,
      data: {
        total,
        active,
        inactive,
        male,
        female,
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
