import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageHelper';
import { showError } from '../utils/notification';

const ThongTinTaiKhoan = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [account, setAccount] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAccount();
    }, [id]);

    const fetchAccount = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/taikhoan/${id}`);
            setAccount(response.data.data);
        } catch (error) {
            console.error('Error fetching account:', error);
            showError('Lỗi khi tải thông tin tài khoản');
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

    if (!account) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="alert alert-warning">
                        <h4><i className="icon fa fa-warning"></i> Cảnh báo!</h4>
                        Không tìm thấy thông tin tài khoản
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
                    Thông tin tài khoản
                    <small>{account.ho} {account.ten}</small>
                </h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/tai-khoan">Tài khoản</Link></li>
                    <li className="active">Thông tin tài khoản</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Chi tiết tài khoản</h3>
                        <div className="box-tools pull-right">
                            <button
                                type="button"
                                className="btn btn-box-tool"
                                onClick={() => navigate('/tai-khoan')}
                            >
                                <i className="fa fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <div className="box-body">
                        <div className="row">
                            {/* Left Column - Image */}
                            <div className="col-md-3">
                                <div className="text-center" style={{ marginBottom: '20px' }}>
                                    <img
                                        src={getImageUrl(account.hinh_anh, 'images')}
                                        alt={account.ten}
                                        style={{
                                            width: '200px',
                                            height: 'auto',
                                            border: '3px solid #3c8dbc',
                                            borderRadius: '5px',
                                            padding: '5px'
                                        }}
                                        onError={handleImageError}
                                    />
                                </div>
                                <div style={{ textAlign: 'center' }}>
                                    <h4 style={{ marginBottom: '10px', color: '#00a7d0' }}>
                                        {account.ho} {account.ten}
                                    </h4>
                                    {account.quyen === 1 ? (
                                        <span className="label label-primary" style={{ fontSize: '14px', padding: '5px 15px' }}>
                                            Quản trị viên
                                        </span>
                                    ) : (
                                        <span className="label label-info" style={{ fontSize: '14px', padding: '5px 15px' }}>
                                            Nhân viên
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Middle Column - Basic Info */}
                            <div className="col-md-4">
                                <h4 style={{ borderBottom: '2px solid #3c8dbc', paddingBottom: '10px', marginBottom: '15px' }}>
                                    Thông tin cơ bản
                                </h4>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Họ:</strong> {account.ho || 'Chưa cập nhật'}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Tên:</strong> {account.ten || 'Chưa cập nhật'}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Email:</strong> {account.email || 'Chưa cập nhật'}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Số điện thoại:</strong> {account.so_dt || 'Chưa cập nhật'}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Số lần truy cập:</strong> {account.truy_cap?.toLocaleString() || 0}
                                </p>
                            </div>

                            {/* Right Column - Status & System Info */}
                            <div className="col-md-5">
                                <h4 style={{ borderBottom: '2px solid #3c8dbc', paddingBottom: '10px', marginBottom: '15px' }}>
                                    Thông tin hệ thống
                                </h4>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Quyền hạn:</strong>{' '}
                                    {account.quyen === 1 ? (
                                        <span className="label label-primary">Quản trị viên</span>
                                    ) : (
                                        <span className="label label-info">Nhân viên</span>
                                    )}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Trạng thái:</strong>{' '}
                                    {account.trang_thai === 1 ? (
                                        <span className="label label-success">Đang hoạt động</span>
                                    ) : (
                                        <span className="label label-danger">Ngưng hoạt động</span>
                                    )}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Ngày tạo:</strong> {formatDate(account.ngay_tao)}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Ngày cập nhật:</strong> {formatDate(account.ngay_sua)}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Created At:</strong> {formatDate(account.createdAt)}
                                </p>

                                <p style={{ lineHeight: '1.8', marginBottom: '8px' }}>
                                    <strong>Updated At:</strong> {formatDate(account.updatedAt)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="box-footer">
                        <button
                            className="btn btn-default"
                            onClick={() => navigate('/tai-khoan')}
                        >
                            <i className="fa fa-arrow-left"></i> Quay lại
                        </button>
                        <Link
                            to={`/tai-khoan/sua/${account._id}`}
                            className="btn btn-warning pull-right"
                        >
                            <i className="fa fa-edit"></i> Chỉnh sửa
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ThongTinTaiKhoan;
