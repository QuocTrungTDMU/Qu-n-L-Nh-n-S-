import KhenThuong from "../models/KhenThuong.js";

// @desc    Get all khen thuong
// @route   GET /api/khen-thuong
// @access  Private
export const getKhenThuongs = async (req, res) => {
  try {
    const khenThuongs = await KhenThuong.find()
      .populate("nhan_vien_id", "ma_nv ten_nv")
      .populate("loai_khen_thuong_id", "ten_loai")
      .populate("nguoi_tao_id", "ten_tai_khoan")
      .populate("nguoi_sua_id", "ten_tai_khoan")
      .sort({ ngay_quyet_dinh: -1 });

    const formattedKhenThuongs = khenThuongs.map((kt) => {
      const ktObj = kt.toObject();
      return {
        ...ktObj,
        ten_nhan_vien: ktObj.nhan_vien_id?.ten_nv || "N/A",
        ma_nhan_vien: ktObj.nhan_vien_id?.ma_nv || "N/A",
        ten_loai: ktObj.loai_khen_thuong_id?.ten_loai || "N/A",
        nguoi_tao:
          ktObj.nguoi_tao_id?.ten_tai_khoan || ktObj.nguoi_tao || "Admin",
        nguoi_sua:
          ktObj.nguoi_sua_id?.ten_tai_khoan ||
          ktObj.nguoi_sua ||
          ktObj.nguoi_tao ||
          "Admin",
      };
    });

    res.json({
      success: true,
      data: formattedKhenThuongs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get single khen thuong
// @route   GET /api/khen-thuong/:id
// @access  Private
export const getKhenThuong = async (req, res) => {
  try {
    const khenThuong = await KhenThuong.findById(req.params.id)
      .populate("nhan_vien_id", "ma_nv ten_nv")
      .populate("loai_khen_thuong_id", "ten_loai")
      .populate("nguoi_tao_id", "ten_tai_khoan")
      .populate("nguoi_sua_id", "ten_tai_khoan");

    if (!khenThuong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khen thưởng",
      });
    }

    res.json({
      success: true,
      data: khenThuong,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Create new khen thuong
// @route   POST /api/khen-thuong
// @access  Private/Admin
export const createKhenThuong = async (req, res) => {
  try {
    const {
      so_quyet_dinh,
      ngay_quyet_dinh,
      ten_khen_thuong,
      nhan_vien_id,
      loai_khen_thuong_id,
      hinh_thuc,
      so_tien,
      mo_ta,
    } = req.body;

    // Validation
    if (
      !so_quyet_dinh ||
      !ngay_quyet_dinh ||
      !ten_khen_thuong ||
      !nhan_vien_id ||
      !loai_khen_thuong_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Vui lòng điền đầy đủ thông tin bắt buộc",
      });
    }

    // Generate ma_khen_thuong
    const ma_khen_thuong = "MKT" + Date.now();

    const khenThuong = await KhenThuong.create({
      ma_khen_thuong,
      so_quyet_dinh,
      ngay_quyet_dinh,
      ten_khen_thuong,
      nhan_vien_id,
      loai_khen_thuong_id,
      hinh_thuc: hinh_thuc || "",
      so_tien: so_tien || 0,
      mo_ta: mo_ta || "",
      nguoi_tao_id: req.user._id,
      nguoi_sua_id: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Tạo khen thưởng thành công",
      data: khenThuong,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Update khen thuong
// @route   PUT /api/khen-thuong/:id
// @access  Private/Admin
export const updateKhenThuong = async (req, res) => {
  try {
    const {
      so_quyet_dinh,
      ngay_quyet_dinh,
      ten_khen_thuong,
      nhan_vien_id,
      loai_khen_thuong_id,
      hinh_thuc,
      so_tien,
      mo_ta,
    } = req.body;

    const khenThuong = await KhenThuong.findById(req.params.id);

    if (!khenThuong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khen thưởng",
      });
    }

    // Update fields
    if (so_quyet_dinh) khenThuong.so_quyet_dinh = so_quyet_dinh;
    if (ngay_quyet_dinh) khenThuong.ngay_quyet_dinh = ngay_quyet_dinh;
    if (ten_khen_thuong) khenThuong.ten_khen_thuong = ten_khen_thuong;
    if (nhan_vien_id) khenThuong.nhan_vien_id = nhan_vien_id;
    if (loai_khen_thuong_id)
      khenThuong.loai_khen_thuong_id = loai_khen_thuong_id;
    if (hinh_thuc !== undefined) khenThuong.hinh_thuc = hinh_thuc;
    if (so_tien !== undefined) khenThuong.so_tien = so_tien;
    if (mo_ta !== undefined) khenThuong.mo_ta = mo_ta;
    khenThuong.nguoi_sua_id = req.user._id;

    await khenThuong.save();

    res.json({
      success: true,
      message: "Cập nhật khen thưởng thành công",
      data: khenThuong,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Delete khen thuong
// @route   DELETE /api/khen-thuong/:id
// @access  Private/Admin
export const deleteKhenThuong = async (req, res) => {
  try {
    const khenThuong = await KhenThuong.findById(req.params.id);

    if (!khenThuong) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy khen thưởng",
      });
    }

    await khenThuong.deleteOne();

    res.json({
      success: true,
      message: "Xóa khen thưởng thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
