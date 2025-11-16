import LoaiNhanVien from "../models/LoaiNhanVien.js";

// Get all loai nhan vien with search and pagination
export const getLoaiNhanViens = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { ma_loai_nv: { $regex: search, $options: "i" } },
            { ten_loai_nv: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Get total count
    const total = await LoaiNhanVien.countDocuments(searchQuery);

    // Get paginated data
    const loainhanviens = await LoaiNhanVien.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: loainhanviens,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Error in getLoaiNhanViens:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách loại nhân viên",
      error: error.message,
    });
  }
};

// Get single loai nhan vien
export const getLoaiNhanVien = async (req, res) => {
  try {
    const loainhanvien = await LoaiNhanVien.findById(req.params.id).lean();

    if (!loainhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại nhân viên",
      });
    }

    res.json({
      success: true,
      data: loainhanvien,
    });
  } catch (error) {
    console.error("Error in getLoaiNhanVien:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin loại nhân viên",
      error: error.message,
    });
  }
};

// Create loai nhan vien
export const createLoaiNhanVien = async (req, res) => {
  try {
    const { ten_loai_nv, ghi_chu } = req.body;

    // Auto-generate ma_loai_nv
    const ma_loai_nv = "LNV" + Date.now();

    // Get user info from req.user
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;

    const loainhanvien = new LoaiNhanVien({
      ma_loai_nv,
      ten_loai_nv,
      ghi_chu,
      nguoi_tao,
      nguoi_sua: nguoi_tao,
      ngay_tao: new Date(),
      ngay_sua: new Date(),
    });

    await loainhanvien.save();

    res.status(201).json({
      success: true,
      message: "Tạo loại nhân viên thành công",
      data: loainhanvien,
    });
  } catch (error) {
    console.error("Error in createLoaiNhanVien:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo loại nhân viên",
      error: error.message,
    });
  }
};

// Update loai nhan vien
export const updateLoaiNhanVien = async (req, res) => {
  try {
    const { ten_loai_nv, ghi_chu } = req.body;

    // Get user info from req.user
    const nguoi_sua = `${req.user.ho} ${req.user.ten}`;

    const loainhanvien = await LoaiNhanVien.findByIdAndUpdate(
      req.params.id,
      {
        ten_loai_nv,
        ghi_chu,
        nguoi_sua,
        ngay_sua: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!loainhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại nhân viên",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật loại nhân viên thành công",
      data: loainhanvien,
    });
  } catch (error) {
    console.error("Error in updateLoaiNhanVien:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật loại nhân viên",
      error: error.message,
    });
  }
};

// Delete loai nhan vien
export const deleteLoaiNhanVien = async (req, res) => {
  try {
    const loainhanvien = await LoaiNhanVien.findByIdAndDelete(req.params.id);

    if (!loainhanvien) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại nhân viên",
      });
    }

    res.json({
      success: true,
      message: "Xóa loại nhân viên thành công",
    });
  } catch (error) {
    console.error("Error in deleteLoaiNhanVien:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa loại nhân viên",
      error: error.message,
    });
  }
};
