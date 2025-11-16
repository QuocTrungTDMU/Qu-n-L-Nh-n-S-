import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageHelper';
import { showError } from '../utils/notification';

const ThongTinNhanVien = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [nhanvien, setNhanvien] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNhanVien();
    }, [id]);

    const fetchNhanVien = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/nhanvien/${id}`);
            setNhanvien(response.data.data);
        } catch (error) {
            console.error('Error fetching employee:', error);
            showError('Lỗi khi tải thông tin nhân viên');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const handleClose = () => {
        navigate('/nhan-vien');
    };

    if (loading) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="text-center" style={{ padding: '50px' }}>
                        <i className="fa fa-spinner fa-spin fa-3x"></i>
                        <p>Đang tải dữ liệu...</p>
                    </div>
                </section>
            </div>
        );
    }

    if (!nhanvien) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="alert alert-danger">
                        Không tìm thấy thông tin nhân viên
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Thông tin nhân viên
                </h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/nhan-vien">Danh sách nhân viên</Link></li>
                    <li className="active">Thông tin nhân viên</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Mã nhân viên: {nhanvien.ma_nv}</h3>
                        <div className="box-tools pull-right">
                            <button
                                type="button"
                                className="btn btn-box-tool"
                                onClick={handleClose}
                            >
                                <i className="fa fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <div className="box-body">
                        <div className="row">
                            {/* Left Column - Image */}
                            <div className="col-md-3">
                                <div style={{ marginBottom: '20px' }}>
                                    <img
                                        src={getImageUrl(nhanvien.hinh_anh, 'staffs')}
                                        alt={nhanvien.ten_nv}
                                        style={{ width: '100%', maxWidth: '240px', height: 'auto', border: '2px solid #ddd', padding: '5px' }}
                                        onError={handleImageError}
                                    />
                                </div>
                            </div>

                            {/* Middle Column - Basic Info */}
                            <div className="col-md-4">
                                <div style={{ lineHeight: '1.8' }}>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Tên nhân viên: </strong>
                                        <span style={{ color: '#00a7d0', fontWeight: 'bold' }}>{nhanvien.ten_nv}</span>
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Biệt danh: </strong>{nhanvien.biet_danh || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Giới tính: </strong>{nhanvien.gioi_tinh === 1 ? 'Nam' : 'Nữ'}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Ngày sinh: </strong>{formatDate(nhanvien.ngay_sinh)}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Nơi sinh: </strong>{nhanvien.noi_sinh || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Tình trạng hôn nhân: </strong>{nhanvien.hon_nhan_id?.ten_tinh_trang || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Số CMND: </strong>{nhanvien.so_cmnd || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Ngày cấp: </strong>{formatDate(nhanvien.ngay_cap_cmnd)}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Nơi cấp: </strong>{nhanvien.noi_cap_cmnd || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Nguyên quán: </strong>{nhanvien.nguyen_quan || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Quốc tịch: </strong>{nhanvien.quoc_tich_id?.ten_quoc_tich || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Dân tộc: </strong>{nhanvien.dan_toc_id?.ten_dan_toc || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Tôn giáo: </strong>{nhanvien.ton_giao_id?.ten_ton_giao || ''}
                                    </p>
                                </div>
                            </div>

                            {/* Right Column - Detailed Info */}
                            <div className="col-md-5">
                                <div style={{ lineHeight: '1.8' }}>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Hộ khẩu: </strong>
                                        <span style={{ color: '#00a7d0' }}>{nhanvien.ho_khau || ''}</span>
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Tạm trú: </strong>{nhanvien.tam_tru || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Loại nhân viên: </strong>{nhanvien.loai_nv_id?.ten_loai_nv || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Trình độ: </strong>{nhanvien.trinh_do_id?.ten_trinh_do || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Chuyên môn: </strong>{nhanvien.chuyen_mon_id?.ten_chuyen_mon || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Bằng cấp: </strong>{nhanvien.bang_cap_id?.ten_bang_cap || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Phòng ban: </strong>{nhanvien.phong_ban_id?.ten_phong_ban || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Chức vụ: </strong>{nhanvien.chuc_vu_id?.ten_chuc_vu || ''}
                                    </p>
                                    <p style={{ marginBottom: '8px' }}>
                                        <strong>Trạng thái: </strong>
                                        {nhanvien.trang_thai === 1 ? (
                                            <span className="badge bg-blue">Đang làm việc</span>
                                        ) : (
                                            <span className="badge bg-red">Đã nghỉ việc</span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="box-footer">
                        <Link to="/nhan-vien" className="btn btn-default">
                            <i className="fa fa-arrow-left"></i> Quay lại
                        </Link>
                        <Link to={`/nhan-vien/sua/${nhanvien._id}`} className="btn btn-primary pull-right">
                            <i className="fa fa-edit"></i> Chỉnh sửa
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ThongTinNhanVien;
