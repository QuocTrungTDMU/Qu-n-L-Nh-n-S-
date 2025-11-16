import KhenThuong from "../models/KhenThuong.js";

// @desc    Get all ky luat
// @route   GET /api/ky-luat
// @access  Private
export const getKyLuats = async (req, res) => {
  try {
    const kyLuats = await KhenThuong.find()
      .populate("nhan_vien_id", "ma_nv ten_nv")
      .populate({
        path: "loai_khen_thuong_id",
        match: { flag: 0 }, // Only get discipline types (flag=0)
        select: "ten_loai",
      })
      .populate("nguoi_tao_id", "ten_tai_khoan")
      .populate("nguoi_sua_id", "ten_tai_khoan")
      .sort({ ngay_quyet_dinh: -1 });

    // Filter out records where loai_khen_thuong_id is null (not a discipline)
    const filteredKyLuats = kyLuats.filter(
      (kl) => kl.loai_khen_thuong_id !== null
    );

    const formattedKyLuats = filteredKyLuats.map((kl) => {
      const klObj = kl.toObject();
      return {
        ...klObj,
        ten_nhan_vien: klObj.nhan_vien_id?.ten_nv || "N/A",
        ma_nhan_vien: klObj.nhan_vien_id?.ma_nv || "N/A",
        ten_loai: klObj.loai_khen_thuong_id?.ten_loai || "N/A",
        nguoi_tao:
          klObj.nguoi_tao_id?.ten_tai_khoan || klObj.nguoi_tao || "Admin",
        nguoi_sua:
          klObj.nguoi_sua_id?.ten_tai_khoan ||
          klObj.nguoi_sua ||
          klObj.nguoi_tao ||
          "Admin",
      };
    });

    res.json({
      success: true,
      data: formattedKyLuats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Get single ky luat
// @route   GET /api/ky-luat/:id
// @access  Private
export const getKyLuat = async (req, res) => {
  try {
    const kyLuat = await KhenThuong.findById(req.params.id)
      .populate("nhan_vien_id", "ma_nv ten_nv")
      .populate("loai_khen_thuong_id", "ten_loai")
      .populate("nguoi_tao_id", "ten_tai_khoan")
      .populate("nguoi_sua_id", "ten_tai_khoan");

    if (!kyLuat) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy kỷ luật",
      });
    }

    res.json({
      success: true,
      data: kyLuat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Create new ky luat
// @route   POST /api/ky-luat
// @access  Private/Admin
export const createKyLuat = async (req, res) => {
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

    // Generate ma_khen_thuong for ky luat (using MKL prefix)
    const ma_khen_thuong = "MKL" + Date.now();

    const kyLuat = await KhenThuong.create({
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
      message: "Tạo kỷ luật thành công",
      data: kyLuat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Update ky luat
// @route   PUT /api/ky-luat/:id
// @access  Private/Admin
export const updateKyLuat = async (req, res) => {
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

    const kyLuat = await KhenThuong.findById(req.params.id);

    if (!kyLuat) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy kỷ luật",
      });
    }

    // Update fields
    if (so_quyet_dinh) kyLuat.so_quyet_dinh = so_quyet_dinh;
    if (ngay_quyet_dinh) kyLuat.ngay_quyet_dinh = ngay_quyet_dinh;
    if (ten_khen_thuong) kyLuat.ten_khen_thuong = ten_khen_thuong;
    if (nhan_vien_id) kyLuat.nhan_vien_id = nhan_vien_id;
    if (loai_khen_thuong_id) kyLuat.loai_khen_thuong_id = loai_khen_thuong_id;
    if (hinh_thuc !== undefined) kyLuat.hinh_thuc = hinh_thuc;
    if (so_tien !== undefined) kyLuat.so_tien = so_tien;
    if (mo_ta !== undefined) kyLuat.mo_ta = mo_ta;
    kyLuat.nguoi_sua_id = req.user._id;

    await kyLuat.save();

    res.json({
      success: true,
      message: "Cập nhật kỷ luật thành công",
      data: kyLuat,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// @desc    Delete ky luat
// @route   DELETE /api/ky-luat/:id
// @access  Private/Admin
export const deleteKyLuat = async (req, res) => {
  try {
    const kyLuat = await KhenThuong.findById(req.params.id);

    if (!kyLuat) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy kỷ luật",
      });
    }

    await kyLuat.deleteOne();

    res.json({
      success: true,
      message: "Xóa kỷ luật thành công",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};
