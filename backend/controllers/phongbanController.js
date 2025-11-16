import PhongBan from "../models/PhongBan.js";

// @desc    Get all phong ban with search and pagination
// @route   GET /api/phongban
// @access  Private
export const getPhongBans = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;

    // Build search query
    const searchQuery = {};

    if (search) {
      searchQuery.$or = [
        { ma_phong_ban: { $regex: search, $options: "i" } },
        { ten_phong_ban: { $regex: search, $options: "i" } },
        { ghi_chu: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const total = await PhongBan.countDocuments(searchQuery);
    const phongbans = await PhongBan.find(searchQuery)
      .sort({ ngay_tao: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    res.status(200).json({
      success: true,
      count: phongbans.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: phongbans,
    });
  } catch (error) {
    console.error("Error in getPhongBans:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách phòng ban",
      error: error.message,
    });
  }
};

// @desc    Get single phong ban by ID
// @route   GET /api/phongban/:id
// @access  Private
export const getPhongBan = async (req, res) => {
  try {
    const phongban = await PhongBan.findById(req.params.id).lean();

    if (!phongban) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy phòng ban",
      });
    }

    res.status(200).json({
      success: true,
      data: phongban,
    });
  } catch (error) {
    console.error("Error in getPhongBan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thông tin phòng ban",
      error: error.message,
    });
  }
};

// @desc    Create new phong ban
// @route   POST /api/phongban
// @access  Private/Admin
export const createPhongBan = async (req, res) => {
  try {
    const { ten_phong_ban, ghi_chu } = req.body;

    // Generate ma_phong_ban
    const ma_phong_ban = "MBP" + Date.now();

    // Get user info
    const nguoi_tao = `${req.user.ho} ${req.user.ten}`;
    const nguoi_sua = nguoi_tao;

    const phongbanData = {
      ma_phong_ban,
      ten_phong_ban,
      ghi_chu: ghi_chu || "",
      nguoi_tao,
      nguoi_sua,
    };

    const phongban = await PhongBan.create(phongbanData);

    res.status(201).json({
      success: true,
      data: phongban,
      message: "Tạo phòng ban thành công",
    });
  } catch (error) {
    console.error("Error in createPhongBan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tạo phòng ban",
      error: error.message,
    });
  }
};

// @desc    Update phong ban
// @route   PUT /api/phongban/:id
// @access  Private/Admin
export const updatePhongBan = async (req, res) => {
  try {
    let phongban = await PhongBan.findById(req.params.id);

    if (!phongban) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy phòng ban",
      });
    }

    // Prepare update data
    const updateData = {
      ...req.body,
      nguoi_sua: `${req.user.ho} ${req.user.ten}`,
      ngay_sua: new Date(),
    };

    // Don't allow updating ma_phong_ban
    delete updateData.ma_phong_ban;

    phongban = await PhongBan.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: phongban,
      message: "Cập nhật phòng ban thành công",
    });
  } catch (error) {
    console.error("Error in updatePhongBan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật phòng ban",
      error: error.message,
    });
  }
};

// @desc    Delete phong ban
// @route   DELETE /api/phongban/:id
// @access  Private/Admin
export const deletePhongBan = async (req, res) => {
  try {
    const phongban = await PhongBan.findById(req.params.id);

    if (!phongban) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy phòng ban",
      });
    }

    await phongban.deleteOne();

    res.status(200).json({
      success: true,
      message: "Xóa phòng ban thành công",
    });
  } catch (error) {
    console.error("Error in deletePhongBan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa phòng ban",
      error: error.message,
    });
  }
};
