import TaiKhoan from "../models/TaiKhoan.js";

// @desc    Get all accounts with search and pagination
// @route   GET /api/taikhoan
// @access  Private
export const getTaiKhoans = async (req, res) => {
  try {
    const { search = "", limit = 10, page = 1 } = req.query;

    // Build search query
    const searchQuery = {};

    if (search) {
      searchQuery.$or = [
        { ho: { $regex: search, $options: "i" } },
        { ten: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { so_dt: { $regex: search, $options: "i" } },
      ];
    }

    // Execute query with pagination
    const total = await TaiKhoan.countDocuments(searchQuery);
    const accounts = await TaiKhoan.find(searchQuery)
      .select("-mat_khau") // Exclude password
      .sort({ ngay_tao: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit))
      .lean();

    res.status(200).json({
      success: true,
      count: accounts.length,
      total,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: accounts,
    });
  } catch (error) {
    console.error("Error in getTaiKhoans:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy danh sách tài khoản",
      error: error.message,
    });
  }
};

// @desc    Get single account by ID
// @route   GET /api/taikhoan/:id
// @access  Private
export const getTaiKhoan = async (req, res) => {
  try {
    const account = await TaiKhoan.findById(req.params.id)
      .select("-mat_khau")
      .lean();

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    console.error("Error in getTaiKhoan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thông tin tài khoản",
      error: error.message,
    });
  }
};

// @desc    Create new account
// @route   POST /api/taikhoan
// @access  Private/Admin
export const createTaiKhoan = async (req, res) => {
  try {
    const { ho, ten, email, mat_khau, so_dt, quyen, trang_thai } = req.body;

    // Check if email already exists
    const existingAccount = await TaiKhoan.findOne({ email });
    if (existingAccount) {
      return res.status(400).json({
        success: false,
        message: "Email đã tồn tại",
      });
    }

    // Create account data
    const accountData = {
      ho,
      ten,
      email,
      mat_khau, // Will be hashed by pre-save middleware
      so_dt,
      quyen: quyen || 2,
      trang_thai: trang_thai !== undefined ? trang_thai : 1,
      truy_cap: 0,
    };

    // Handle image upload
    if (req.file) {
      accountData.hinh_anh = req.file.filename;
    }

    const account = await TaiKhoan.create(accountData);

    // Remove password from response
    const accountResponse = account.toObject();
    delete accountResponse.mat_khau;

    res.status(201).json({
      success: true,
      data: accountResponse,
      message: "Tạo tài khoản thành công",
    });
  } catch (error) {
    console.error("Error in createTaiKhoan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi tạo tài khoản",
      error: error.message,
    });
  }
};

// @desc    Update account
// @route   PUT /api/taikhoan/:id
// @access  Private/Admin
export const updateTaiKhoan = async (req, res) => {
  try {
    let account = await TaiKhoan.findById(req.params.id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    // Prepare update data
    const updateData = { ...req.body };

    // Handle image upload
    if (req.file) {
      updateData.hinh_anh = req.file.filename;
    }

    // If password is being updated, it will be hashed by pre-save middleware
    // Remove empty password field
    if (updateData.mat_khau === "" || updateData.mat_khau === undefined) {
      delete updateData.mat_khau;
    }

    account = await TaiKhoan.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select("-mat_khau");

    res.status(200).json({
      success: true,
      data: account,
      message: "Cập nhật tài khoản thành công",
    });
  } catch (error) {
    console.error("Error in updateTaiKhoan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật tài khoản",
      error: error.message,
    });
  }
};

// @desc    Delete account
// @route   DELETE /api/taikhoan/:id
// @access  Private/Admin
export const deleteTaiKhoan = async (req, res) => {
  try {
    const account = await TaiKhoan.findById(req.params.id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    // Cannot delete admin account
    if (account._id.toString() === "1" || account.quyen === 1) {
      return res.status(400).json({
        success: false,
        message: "Không thể xóa tài khoản quản trị viên",
      });
    }

    await account.deleteOne();

    res.status(200).json({
      success: true,
      message: "Xóa tài khoản thành công",
    });
  } catch (error) {
    console.error("Error in deleteTaiKhoan:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi xóa tài khoản",
      error: error.message,
    });
  }
};

// @desc    Get account statistics
// @route   GET /api/taikhoan/stats
// @access  Private/Admin
export const getTaiKhoanStats = async (req, res) => {
  try {
    const total = await TaiKhoan.countDocuments();
    const active = await TaiKhoan.countDocuments({ trang_thai: 1 });
    const inactive = await TaiKhoan.countDocuments({ trang_thai: 0 });
    const admins = await TaiKhoan.countDocuments({ quyen: 1 });
    const users = await TaiKhoan.countDocuments({ quyen: 2 });

    res.status(200).json({
      success: true,
      data: {
        total,
        active,
        inactive,
        admins,
        users,
      },
    });
  } catch (error) {
    console.error("Error in getTaiKhoanStats:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thống kê tài khoản",
      error: error.message,
    });
  }
};

// @desc    Get current user profile
// @route   GET /api/taikhoan/profile/me
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const account = await TaiKhoan.findById(req.user._id).select("-mat_khau");

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    res.status(200).json({
      success: true,
      data: account,
    });
  } catch (error) {
    console.error("Error in getProfile:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi lấy thông tin cá nhân",
      error: error.message,
    });
  }
};

// @desc    Update current user profile
// @route   PUT /api/taikhoan/profile/me
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    let account = await TaiKhoan.findById(req.user._id);

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    // Only allow updating specific fields
    const { ho, ten, so_dt, email } = req.body;
    const updateData = {};

    if (ho) updateData.ho = ho;
    if (ten) updateData.ten = ten;
    if (so_dt) updateData.so_dt = so_dt;
    if (email) updateData.email = email;

    // Handle image upload
    if (req.file) {
      updateData.hinh_anh = req.file.filename;
    }

    updateData.ngay_sua = Date.now();

    account = await TaiKhoan.findByIdAndUpdate(req.user._id, updateData, {
      new: true,
      runValidators: true,
    }).select("-mat_khau");

    res.status(200).json({
      success: true,
      data: account,
      message: "Cập nhật thông tin thành công",
    });
  } catch (error) {
    console.error("Error in updateProfile:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi cập nhật thông tin",
      error: error.message,
    });
  }
};

// @desc    Change password
// @route   PUT /api/taikhoan/change-password
// @access  Private
export const changePassword = async (req, res) => {
  try {
    const { mat_khau_cu, mat_khau_moi } = req.body;

    if (!mat_khau_cu || !mat_khau_moi) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập đầy đủ thông tin",
      });
    }

    // Get user with password
    const account = await TaiKhoan.findById(req.user._id).select("+mat_khau");

    if (!account) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy tài khoản",
      });
    }

    // Check if old password matches
    const isMatch = await account.matchPassword(mat_khau_cu);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Mật khẩu cũ không đúng",
      });
    }

    // Update password
    account.mat_khau = mat_khau_moi;
    await account.save();

    res.status(200).json({
      success: true,
      message: "Đổi mật khẩu thành công",
    });
  } catch (error) {
    console.error("Error in changePassword:", error);
    res.status(500).json({
      success: false,
      message: "Lỗi server khi đổi mật khẩu",
      error: error.message,
    });
  }
};
