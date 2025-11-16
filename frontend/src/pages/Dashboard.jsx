import { useAuth } from '../context/AuthContext';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageHelper';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';

const Dashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        tongNV: 0,
        tongPB: 0,
        tongTK: 0,
        tongNghiViec: 0
    });
    const [phongBans, setPhongBans] = useState([]);
    const [chucVus, setChucVus] = useState([]);
    const [luongThang, setLuongThang] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            // Gọi 4 API song song
            const [statsRes, phongBanRes, chucVuRes, luongRes] = await Promise.all([
                api.get('/dashboard/stats'),
                api.get('/dashboard/phongban'),
                api.get('/dashboard/chucvu'),
                api.get('/dashboard/luong-thang')
            ]);

            setStats(statsRes.data.data);
            setPhongBans(phongBanRes.data.data);
            setChucVus(chucVuRes.data.data);
            setLuongThang(luongRes.data.data);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('vi-VN');
    };

    // Xuất Excel danh sách nhân viên
    const exportNhanVienToExcel = async () => {
        try {
            Swal.fire({
                title: 'Đang xuất file...',
                text: 'Vui lòng đợi',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            // Lấy tất cả nhân viên
            const response = await api.get('/nhanvien');
            const nhanviens = response.data.data || [];

            if (nhanviens.length === 0) {
                Swal.fire('Thông báo', 'Không có dữ liệu để xuất', 'warning');
                return;
            }

            // Chuẩn bị dữ liệu cho Excel
            const excelData = nhanviens.map((nv, index) => ({
                'STT': index + 1,
                'Mã nhân viên': nv.ma_nv || '',
                'Tên nhân viên': nv.ten_nv || '',
                'Giới tính': nv.gioi_tinh === 1 ? 'Nam' : 'Nữ',
                'Ngày sinh': formatDate(nv.ngay_sinh),
                'Nơi sinh': nv.noi_sinh || '',
                'Số CMND': nv.so_cmnd || '',
                'Tình trạng': nv.trang_thai === 1 ? 'Đang làm việc' : 'Đã nghỉ việc'
            }));

            // Tạo worksheet
            const ws = XLSX.utils.json_to_sheet(excelData);

            // Định dạng độ rộng cột
            const wscols = [
                { wch: 5 },  // STT
                { wch: 15 }, // Mã nhân viên
                { wch: 25 }, // Tên nhân viên
                { wch: 10 }, // Giới tính
                { wch: 12 }, // Ngày sinh
                { wch: 20 }, // Nơi sinh
                { wch: 15 }, // Số CMND
                { wch: 15 }  // Tình trạng
            ];
            ws['!cols'] = wscols;

            // Tạo workbook
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Danh sách nhân viên');

            // Xuất file
            const now = new Date();
            const fileName = `Danh_sach_nhan_vien_${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}.xlsx`;
            XLSX.writeFile(wb, fileName);

            Swal.fire('Thành công!', `Đã xuất ${nhanviens.length} nhân viên ra file Excel`, 'success');
        } catch (error) {
            console.error('Export error:', error);
            Swal.fire('Lỗi!', 'Không thể xuất file Excel: ' + error.message, 'error');
        }
    };

    // Xuất Excel bảng lương
    const exportLuongToExcel = async () => {
        try {
            Swal.fire({
                title: 'Đang xuất file...',
                text: 'Vui lòng đợi',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            const response = await api.get('/luong/export', {
                responseType: 'blob'
            });

            // Kiểm tra response có data không
            if (!response.data || response.data.size === 0) {
                Swal.fire('Lỗi!', 'Không có dữ liệu để xuất', 'error');
                return;
            }

            // Create download link
            const url = URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            const now = new Date();
            link.setAttribute('download', `Bang_Luong_${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);

            Swal.fire('Thành công!', 'Đã xuất file Excel', 'success');
        } catch (error) {
            console.error('Lỗi xuất Excel:', error);
            Swal.fire('Lỗi!', 'Không thể xuất file Excel: ' + (error.response?.data?.message || error.message), 'error');
        }
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <div className="container-fluid">
                    <div className="row mb-2">
                        <div className="col-sm-6">
                            <h1>Trang chủ</h1>
                        </div>
                        <div className="col-sm-6">
                            <ol className="breadcrumb float-sm-right">
                                <li className="breadcrumb-item active">Dashboard</li>
                            </ol>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="container-fluid">
                    {/* Info boxes */}
                    <div className="row">
                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-aqua">
                                <div className="inner">
                                    <h3>{stats.tongNV}</h3>
                                    <p>Nhân viên</p>
                                </div>
                                <div className="icon">
                                    <i className="fa fa-user"></i>
                                </div>
                                <button
                                    onClick={() => navigate('/nhan-vien')}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Danh sách nhân viên <i className="fa fa-arrow-circle-right"></i>
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-orange">
                                <div className="inner">
                                    <h3>{stats.tongPB}</h3>
                                    <p>Phòng ban</p>
                                </div>
                                <div className="icon">
                                    <i className="fa fa-bank"></i>
                                </div>
                                <button
                                    onClick={() => navigate('/phong-ban')}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Danh sách phòng ban <i className="fa fa-arrow-circle-right"></i>
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-yellow">
                                <div className="inner">
                                    <h3>{stats.tongTK}</h3>
                                    <p>Tài khoản người dùng</p>
                                </div>
                                <div className="icon">
                                    <i className="ion ion-person-add"></i>
                                </div>
                                <button
                                    onClick={() => navigate('/tai-khoan')}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Danh sách tài khoản <i className="fa fa-arrow-circle-right"></i>
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-red">
                                <div className="inner">
                                    <h3>{stats.tongNghiViec}</h3>
                                    <p>Nhân viên nghỉ việc</p>
                                </div>
                                <div className="icon">
                                    <i className="ion ion-pie-graph"></i>
                                </div>
                                <button
                                    onClick={() => navigate('/nhan-vien')}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Danh sách nghỉ việc <i className="fa fa-arrow-circle-right"></i>
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-green">
                                <div className="inner">
                                    <h3>EXCEL</h3>
                                    <p>Xuất báo cáo</p>
                                </div>
                                <div className="icon">
                                    <i className="fa fa-file-excel-o"></i>
                                </div>
                                <button
                                    onClick={exportNhanVienToExcel}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Danh sách nhân viên <i className="fa fa-download"></i>
                                </button>
                            </div>
                        </div>

                        <div className="col-lg-3 col-xs-6">
                            {/* small box */}
                            <div className="small-box bg-green">
                                <div className="inner">
                                    <h3>EXCEL</h3>
                                    <p>Xuất báo cáo</p>
                                </div>
                                <div className="icon">
                                    <i className="fa fa-file-excel-o"></i>
                                </div>
                                <button
                                    onClick={exportLuongToExcel}
                                    className="small-box-footer"
                                    style={{ border: 'none', width: '100%', textAlign: 'left', background: 'transparent', cursor: 'pointer' }}
                                >
                                    Lương nhân viên <i className="fa fa-download"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Tables row */}
                    <div className="row">
                        {/* Danh sách phòng ban */}
                        <div className="col-lg-6">
                            <div className="box box-primary">
                                <div className="box-header with-border">
                                    <h3 className="box-title">Danh sách phòng ban</h3>
                                </div>
                                <div className="box-body">
                                    <table className="table table-bordered table-striped">
                                        <thead>
                                            <tr>
                                                <th>STT</th>
                                                <th>Mã Phòng</th>
                                                <th>Tên phòng</th>
                                                <th>Ngày tạo</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr><td colSpan="4" className="text-center">Đang tải dữ liệu...</td></tr>
                                            ) : phongBans.length === 0 ? (
                                                <tr><td colSpan="4" className="text-center">Không có dữ liệu</td></tr>
                                            ) : (
                                                phongBans.map((pb, index) => (
                                                    <tr key={pb._id}>
                                                        <td>{index + 1}</td>
                                                        <td>{pb.ma_phong_ban}</td>
                                                        <td>{pb.ten_phong_ban}</td>
                                                        <td>{formatDate(pb.ngay_tao)}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Danh sách chức vụ */}
                        <div className="col-lg-6">
                            <div className="box box-success">
                                <div className="box-header with-border">
                                    <h3 className="box-title">Danh sách chức vụ</h3>
                                </div>
                                <div className="box-body">
                                    <table className="table table-bordered table-striped">
                                        <thead>
                                            <tr>
                                                <th>STT</th>
                                                <th>Mã chức vụ</th>
                                                <th>Tên chức vụ</th>
                                                <th>Ngày tạo</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr><td colSpan="4" className="text-center">Đang tải dữ liệu...</td></tr>
                                            ) : chucVus.length === 0 ? (
                                                <tr><td colSpan="4" className="text-center">Không có dữ liệu</td></tr>
                                            ) : (
                                                chucVus.map((cv, index) => (
                                                    <tr key={cv._id}>
                                                        <td>{index + 1}</td>
                                                        <td>{cv.ma_chuc_vu}</td>
                                                        <td>{cv.ten_chuc_vu}</td>
                                                        <td>{formatDate(cv.ngay_tao)}</td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        {/* Danh sách lương tháng */}
                        <div className="col-lg-12">
                            <div className="box box-info">
                                <div className="box-header with-border">
                                    <h3 className="box-title">Danh sách lương tháng: {new Date().toLocaleDateString('vi-VN', { month: '2-digit', year: 'numeric' })}</h3>
                                </div>
                                <div className="box-body">
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-striped">
                                            <thead>
                                                <tr>
                                                    <th>STT</th>
                                                    <th>Mã lương</th>
                                                    <th>Ảnh</th>
                                                    <th>Tên nhân viên</th>
                                                    <th>Giới tính</th>
                                                    <th>Lương tháng</th>
                                                    <th>Ngày công</th>
                                                    <th>Khoản nộp</th>
                                                    <th>Thực lãnh</th>
                                                    <th>Trạng thái</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {loading ? (
                                                    <tr><td colSpan="10" className="text-center">Đang tải dữ liệu...</td></tr>
                                                ) : luongThang.length === 0 ? (
                                                    <tr><td colSpan="10" className="text-center">Không có dữ liệu lương tháng này</td></tr>
                                                ) : (
                                                    luongThang.map((lt, index) => (
                                                        <tr key={lt.ma_luong}>
                                                            <td>{index + 1}</td>
                                                            <td>{lt.ma_luong}</td>
                                                            <td>
                                                                <img
                                                                    src={getImageUrl(lt.hinh_anh)}
                                                                    alt={lt.ten_nv}
                                                                    width="80"
                                                                    onError={handleImageError}
                                                                />
                                                            </td>
                                                            <td>{lt.ten_nv}</td>
                                                            <td>{lt.gioi_tinh === 1 ? 'Nam' : 'Nữ'}</td>
                                                            <td>{formatCurrency(lt.luong_thang)}</td>
                                                            <td>{lt.ngay_cong}</td>
                                                            <td>
                                                                <span style={{ color: 'red', fontWeight: 'bold' }}>
                                                                    {formatCurrency(lt.khoan_nop)}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span style={{ color: 'blue', fontWeight: 'bold' }}>
                                                                    {formatCurrency(lt.thuc_lanh)}
                                                                </span>
                                                            </td>
                                                            <td>
                                                                {lt.trang_thai === 1 ? (
                                                                    <span className="badge bg-blue">Đang làm việc</span>
                                                                ) : (
                                                                    <span className="badge bg-red">Đã nghỉ việc</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Welcome card - đưa xuống cuối */}
                    <div className="row">
                        <div className="col-md-12">
                            <div className="callout callout-info">
                                <h4>
                                    <i className="fa fa-info-circle"></i> Chào mừng, {user?.ho} {user?.ten}!
                                </h4>
                                <p>
                                    Email: <strong>{user?.email}</strong> |
                                    Quyền: <span className={`badge ${user?.quyen === 1 ? 'bg-red' : 'bg-blue'}`}>
                                        {user?.quyen === 1 ? 'Quản trị viên' : 'Nhân viên'}
                                    </span>
                                </p>
                                <p className="text-muted mb-0">
                                    Hệ thống quản lý nhân sự đang hoạt động tốt. Chúc bạn làm việc hiệu quả!
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Dashboard;