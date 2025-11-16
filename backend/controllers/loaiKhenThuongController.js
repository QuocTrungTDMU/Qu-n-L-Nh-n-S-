import LoaiKhenThuong from "../models/LoaiKhenThuong.js";

// @desc    Get all loai khen thuong (filter by flag)
// @route   GET /api/loai-khen-thuong?flag=1
// @access  Private
export const getLoaiKhenThuongs = async (req, res) => {
  try {
    const { flag } = req.query;
    const filter = flag !== undefined ? { flag: parseInt(flag) } : {};

    const loais = await LoaiKhenThuong.find(filter)
      .populate("nguoi_tao_id", "ten ho")
      .populate("nguoi_sua_id", "ten ho")
      .sort({ createdAt: -1 });

    // Handle old data format
    const formattedLoais = loais.map((loai) => {
      const loaiObj = loai.toObject();
      const nguoiTao = loaiObj.nguoi_tao_id
        ? `${loaiObj.nguoi_tao_id.ho} ${loaiObj.nguoi_tao_id.ten}`
        : loaiObj.nguoi_tao || "Admin";
      const nguoiSua = loaiObj.nguoi_sua_id
        ? `${loaiObj.nguoi_sua_id.ho} ${loaiObj.nguoi_sua_id.ten}`
        : loaiObj.nguoi_sua || nguoiTao;

      return {
        _id: loaiObj._id,
        ma_loai: loaiObj.ma_loai,
        ten_loai: loaiObj.ten_loai,
        mo_ta: loaiObj.mo_ta,
        flag: loaiObj.flag,
        nguoi_tao: nguoiTao,
        nguoi_sua: nguoiSua,
        createdAt: loaiObj.createdAt,
        updatedAt: loaiObj.updatedAt,
      };
    });

    res.json({
      success: true,
      data: formattedLoais,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get single loai khen thuong
// @route   GET /api/loai-khen-thuong/:id
// @access  Private
export const getLoaiKhenThuong = async (req, res) => {
  try {
    const loai = await LoaiKhenThuong.findById(req.params.id)
      .populate("nguoi_tao_id", "ten ho")
      .populate("nguoi_sua_id", "ten ho");

    if (!loai) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại khen thưởng",
      });
    }

    res.json({
      success: true,
      data: loai,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Create new loai khen thuong
// @route   POST /api/loai-khen-thuong
// @access  Private/Admin
export const createLoaiKhenThuong = async (req, res) => {
  try {
    const { ten_loai, mo_ta, flag } = req.body;

    if (!ten_loai || !ten_loai.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên loại",
      });
    }

    // Generate ma_loai
    const flagValue = flag !== undefined ? parseInt(flag) : 1;
    const prefix = flagValue === 1 ? "LKT" : "LKL";
    const ma_loai = prefix + Date.now();

    const loai = await LoaiKhenThuong.create({
      ma_loai,
      ten_loai: ten_loai.trim(),
      mo_ta: mo_ta || "",
      flag: flagValue,
      nguoi_tao_id: req.user._id,
      nguoi_sua_id: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Tạo loại khen thưởng thành công",
      data: loai,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Update loai khen thuong
// @route   PUT /api/loai-khen-thuong/:id
// @access  Private/Admin
export const updateLoaiKhenThuong = async (req, res) => {
  try {
    const { ten_loai, mo_ta } = req.body;

    const loai = await LoaiKhenThuong.findById(req.params.id);

    if (!loai) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại khen thưởng",
      });
    }

    if (!ten_loai || !ten_loai.trim()) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng nhập tên loại",
      });
    }

    loai.ten_loai = ten_loai.trim();
    loai.mo_ta = mo_ta || "";
    loai.nguoi_sua_id = req.user._id;

    await loai.save();

    res.json({
      success: true,
      message: "Cập nhật loại khen thưởng thành công",
      data: loai,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Delete loai khen thuong
// @route   DELETE /api/loai-khen-thuong/:id
// @access  Private/Admin
export const deleteLoaiKhenThuong = async (req, res) => {
  try {
    const loai = await LoaiKhenThuong.findById(req.params.id);

    if (!loai) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy loại khen thưởng",
      });
    }

    await loai.deleteOne();

    res.json({
      success: true,
      message: "Xóa loại khen thưởng thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
