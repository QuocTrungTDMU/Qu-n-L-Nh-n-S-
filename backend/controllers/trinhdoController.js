import TrinhDo from "../models/TrinhDo.js";

// Get all trinh do with search and pagination
export const getTrinhDos = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { ma_trinh_do: { $regex: search, $options: "i" } },
            { ten_trinh_do: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Get total count
    const total = await TrinhDo.countDocuments(searchQuery);

    // Get paginated data
    const trinhdos = await TrinhDo.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: trinhdos,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Error in getTrinhDos:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách trình độ",
      error: error.message,
    });
  }
};

// Get single trinh do
export const getTrinhDo = async (req, res) => {
  try {
    const trinhdo = await TrinhDo.findById(req.params.id).lean();

    if (!trinhdo) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy trình độ",
      });
    }

    res.json({
      success: true,
      data: trinhdo,
    });
  } catch (error) {
    console.error("Error in getTrinhDo:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin trình độ",
      error: error.message,
    });
  }
};

// Create trinh do
export const createTrinhDo = async (req, res) => {
  try {
    const { ten_trinh_do, ghi_chu } = req.body;

    // Auto-generate ma_trinh_do
    const ma_trinh_do = "MTD" + Date.now();

    // Get user info from req.user
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;

    const trinhdo = new TrinhDo({
      ma_trinh_do,
      ten_trinh_do,
      ghi_chu,
      nguoi_tao,
      nguoi_sua: nguoi_tao,
      ngay_tao: new Date(),
      ngay_sua: new Date(),
    });

    await trinhdo.save();

    res.status(201).json({
      success: true,
      message: "Tạo trình độ thành công",
      data: trinhdo,
    });
  } catch (error) {
    console.error("Error in createTrinhDo:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo trình độ",
      error: error.message,
    });
  }
};

// Update trinh do
export const updateTrinhDo = async (req, res) => {
  try {
    const { ten_trinh_do, ghi_chu } = req.body;

    // Get user info from req.user
    const nguoi_sua = `${req.user.ho} ${req.user.ten}`;

    const trinhdo = await TrinhDo.findByIdAndUpdate(
      req.params.id,
      {
        ten_trinh_do,
        ghi_chu,
        nguoi_sua,
        ngay_sua: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!trinhdo) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy trình độ",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật trình độ thành công",
      data: trinhdo,
    });
  } catch (error) {
    console.error("Error in updateTrinhDo:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật trình độ",
      error: error.message,
    });
  }
};

// Delete trinh do
export const deleteTrinhDo = async (req, res) => {
  try {
    const trinhdo = await TrinhDo.findByIdAndDelete(req.params.id);

    if (!trinhdo) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy trình độ",
      });
    }

    res.json({
      success: true,
      message: "Xóa trình độ thành công",
    });
  } catch (error) {
    console.error("Error in deleteTrinhDo:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa trình độ",
      error: error.message,
    });
  }
};
