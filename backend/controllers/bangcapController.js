import BangCap from "../models/BangCap.js";

// Get all bang cap with search and pagination
export const getBangCaps = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { ma_bang_cap: { $regex: search, $options: "i" } },
            { ten_bang_cap: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Get total count
    const total = await BangCap.countDocuments(searchQuery);

    // Get paginated data
    const bangcaps = await BangCap.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: bangcaps,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Error in getBangCaps:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách bằng cấp",
      error: error.message,
    });
  }
};

// Get single bang cap
export const getBangCap = async (req, res) => {
  try {
    const bangcap = await BangCap.findById(req.params.id).lean();

    if (!bangcap) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bằng cấp",
      });
    }

    res.json({
      success: true,
      data: bangcap,
    });
  } catch (error) {
    console.error("Error in getBangCap:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin bằng cấp",
      error: error.message,
    });
  }
};

// Create bang cap
export const createBangCap = async (req, res) => {
  try {
    const { ten_bang_cap, ghi_chu } = req.body;

    // Auto-generate ma_bang_cap
    const ma_bang_cap = "MBC" + Date.now();

    // Get user info from req.user
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;

    const bangcap = new BangCap({
      ma_bang_cap,
      ten_bang_cap,
      ghi_chu,
      nguoi_tao,
      nguoi_sua: nguoi_tao,
      ngay_tao: new Date(),
      ngay_sua: new Date(),
    });

    await bangcap.save();

    res.status(201).json({
      success: true,
      message: "Tạo bằng cấp thành công",
      data: bangcap,
    });
  } catch (error) {
    console.error("Error in createBangCap:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo bằng cấp",
      error: error.message,
    });
  }
};

// Update bang cap
export const updateBangCap = async (req, res) => {
  try {
    const { ten_bang_cap, ghi_chu } = req.body;

    // Get user info from req.user
    const nguoi_sua = `${req.user.ho} ${req.user.ten}`;

    const bangcap = await BangCap.findByIdAndUpdate(
      req.params.id,
      {
        ten_bang_cap,
        ghi_chu,
        nguoi_sua,
        ngay_sua: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!bangcap) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bằng cấp",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật bằng cấp thành công",
      data: bangcap,
    });
  } catch (error) {
    console.error("Error in updateBangCap:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật bằng cấp",
      error: error.message,
    });
  }
};

// Delete bang cap
export const deleteBangCap = async (req, res) => {
  try {
    const bangcap = await BangCap.findByIdAndDelete(req.params.id);

    if (!bangcap) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy bằng cấp",
      });
    }

    res.json({
      success: true,
      message: "Xóa bằng cấp thành công",
    });
  } catch (error) {
    console.error("Error in deleteBangCap:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa bằng cấp",
      error: error.message,
    });
  }
};
