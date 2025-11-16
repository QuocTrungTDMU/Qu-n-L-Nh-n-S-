import ChuyenMon from "../models/ChuyenMon.js";

// Get all chuyen mon with search and pagination
export const getChuyenMons = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build search query
    const searchQuery = search
      ? {
          $or: [
            { ma_chuyen_mon: { $regex: search, $options: "i" } },
            { ten_chuyen_mon: { $regex: search, $options: "i" } },
          ],
        }
      : {};

    // Get total count
    const total = await ChuyenMon.countDocuments(searchQuery);

    // Get paginated data
    const chuyenmons = await ChuyenMon.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.json({
      success: true,
      data: chuyenmons,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    console.error("Error in getChuyenMons:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy danh sách chuyên môn",
      error: error.message,
    });
  }
};

// Get single chuyen mon
export const getChuyenMon = async (req, res) => {
  try {
    const chuyenmon = await ChuyenMon.findById(req.params.id).lean();

    if (!chuyenmon) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chuyên môn",
      });
    }

    res.json({
      success: true,
      data: chuyenmon,
    });
  } catch (error) {
    console.error("Error in getChuyenMon:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi lấy thông tin chuyên môn",
      error: error.message,
    });
  }
};

// Create chuyen mon
export const createChuyenMon = async (req, res) => {
  try {
    const { ten_chuyen_mon, ghi_chu } = req.body;

    // Auto-generate ma_chuyen_mon
    const ma_chuyen_mon = "MCM" + Date.now();

    // Get user info from req.user
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;

    const chuyenmon = new ChuyenMon({
      ma_chuyen_mon,
      ten_chuyen_mon,
      ghi_chu,
      nguoi_tao,
      nguoi_sua: nguoi_tao,
      ngay_tao: new Date(),
      ngay_sua: new Date(),
    });

    await chuyenmon.save();

    res.status(201).json({
      success: true,
      message: "Tạo chuyên môn thành công",
      data: chuyenmon,
    });
  } catch (error) {
    console.error("Error in createChuyenMon:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi tạo chuyên môn",
      error: error.message,
    });
  }
};

// Update chuyen mon
export const updateChuyenMon = async (req, res) => {
  try {
    const { ten_chuyen_mon, ghi_chu } = req.body;

    // Get user info from req.user
    const nguoi_sua = `${req.user.ho} ${req.user.ten}`;

    const chuyenmon = await ChuyenMon.findByIdAndUpdate(
      req.params.id,
      {
        ten_chuyen_mon,
        ghi_chu,
        nguoi_sua,
        ngay_sua: new Date(),
      },
      { new: true, runValidators: true }
    );

    if (!chuyenmon) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chuyên môn",
      });
    }

    res.json({
      success: true,
      message: "Cập nhật chuyên môn thành công",
      data: chuyenmon,
    });
  } catch (error) {
    console.error("Error in updateChuyenMon:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi cập nhật chuyên môn",
      error: error.message,
    });
  }
};

// Delete chuyen mon
export const deleteChuyenMon = async (req, res) => {
  try {
    const chuyenmon = await ChuyenMon.findByIdAndDelete(req.params.id);

    if (!chuyenmon) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy chuyên môn",
      });
    }

    res.json({
      success: true,
      message: "Xóa chuyên môn thành công",
    });
  } catch (error) {
    console.error("Error in deleteChuyenMon:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi khi xóa chuyên môn",
      error: error.message,
    });
  }
};
