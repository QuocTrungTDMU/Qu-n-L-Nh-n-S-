import ChucVu from "../models/ChucVu.js";

// Get all chuc vu with search and pagination
export const getChucVus = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { ma_chuc_vu: { $regex: search, $options: "i" } },
            { ten_chuc_vu: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Get total count
    const total = await ChucVu.countDocuments(searchQuery);

    // Get paginated data
    const chucvus = await ChucVu.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: chucvus,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Error in getChucVus:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách chức vụ",
      error: error.message,
    });
  }
};

// Get single chuc vu
export const getChucVu = async (req, res) => {
  try {
    const chucvu = await ChucVu.findById(req.params.id).lean();

    if (!chucvu) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chức vụ",
      });
    }

    res.json({
      success: true,
      data: chucvu,
    });
  } catch (error) {
    console.error("Error in getChucVu:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin chức vụ",
      error: error.message,
    });
  }
};

// Create chuc vu
export const createChucVu = async (req, res) => {
  try {
    const { ten_chuc_vu, luong_ngay, ghi_chu } = req.body;

    // Auto-generate ma_chuc_vu
    const ma_chuc_vu = "MCV" + Date.now();

    // Get user info from req.user
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;

    const chucvu = new ChucVu({
      ma_chuc_vu,
      ten_chuc_vu,
      luong_ngay: Number(luong_ngay),
      ghi_chu,
      nguoi_tao,
      nguoi_sua: nguoi_tao,
      ngay_tao: new Date(),
      ngay_sua: new Date(),
    });

    await chucvu.save();

    res.status(201).json({
      success: true,
      message: "Tạo chức vụ thành công",
      data: chucvu,
    });
  } catch (error) {
    console.error("Error in createChucVu:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo chức vụ",
      error: error.message,
    });
  }
};

// Update chuc vu
export const updateChucVu = async (req, res) => {
  try {
    const { ten_chuc_vu, luong_ngay, ghi_chu } = req.body;

    // Get user info from req.user
    const nguoi_sua = `${req.user.ho} ${req.user.ten}`;

    const chucvu = await ChucVu.findByIdAndUpdate(
      req.params.id,
      {
        ten_chuc_vu,
        luong_ngay: Number(luong_ngay),
        ghi_chu,
        nguoi_sua,
        ngay_sua: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!chucvu) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chức vụ",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật chức vụ thành công",
      data: chucvu,
    });
  } catch (error) {
    console.error("Error in updateChucVu:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật chức vụ",
      error: error.message,
    });
  }
};

// Delete chuc vu
export const deleteChucVu = async (req, res) => {
  try {
    const chucvu = await ChucVu.findByIdAndDelete(req.params.id);

    if (!chucvu) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chức vụ",
      });
    }

    res.json({
      success: true,
      message: "Xóa chức vụ thành công",
    });
  } catch (error) {
    console.error("Error in deleteChucVu:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa chức vụ",
      error: error.message,
    });
  }
};
