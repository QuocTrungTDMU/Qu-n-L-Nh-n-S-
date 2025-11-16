import PhongBan from "../models/PhongBan.js";
import ChucVu from "../models/ChucVu.js";
import TrinhDo from "../models/TrinhDo.js";
import ChuyenMon from "../models/ChuyenMon.js";
import BangCap from "../models/BangCap.js";
import LoaiNhanVien from "../models/LoaiNhanVien.js";
import TinhTrangHonNhan from "../models/TinhTrangHonNhan.js";
import QuocTich from "../models/QuocTich.js";
import TonGiao from "../models/TonGiao.js";
import DanToc from "../models/DanToc.js";

// Generic function to get all items from a model
const getAllItems = (Model) => async (req, res) => {
  try {
    const items = await Model.find().sort({ _id: -1 }).lean();

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Lỗi server",
      error: error.message,
    });
  }
};

// Export all controllers
export const getPhongBans = getAllItems(PhongBan);
export const getChucVus = getAllItems(ChucVu);
export const getTrinhDos = getAllItems(TrinhDo);
export const getChuyenMons = getAllItems(ChuyenMon);
export const getBangCaps = getAllItems(BangCap);
export const getLoaiNVs = getAllItems(LoaiNhanVien);
export const getHonNhans = getAllItems(TinhTrangHonNhan);
export const getQuocTichs = getAllItems(QuocTich);
export const getTonGiaos = getAllItems(TonGiao);
export const getDanTocs = getAllItems(DanToc);
