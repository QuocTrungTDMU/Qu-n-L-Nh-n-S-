import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const DoiMatKhau = () => {
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        mat_khau_cu: '',
        mat_khau_moi: '',
        mat_khau_xac_nhan: '',
    });

    const token = localStorage.getItem('token');
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');

    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    const resetForm = () => {
        setFormData({
            mat_khau_cu: '',
            mat_khau_moi: '',
            mat_khau_xac_nhan: '',
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.mat_khau_cu || !formData.mat_khau_moi || !formData.mat_khau_xac_nhan) {
            Swal.fire('Lỗi!', 'Vui lòng nhập đầy đủ thông tin', 'error');
            return;
        }

        if (formData.mat_khau_moi !== formData.mat_khau_xac_nhan) {
            Swal.fire('Lỗi!', 'Mật khẩu mới và xác nhận không khớp', 'error');
            return;
        }

        if (formData.mat_khau_moi.length < 6) {
            Swal.fire('Lỗi!', 'Mật khẩu mới phải có ít nhất 6 ký tự', 'error');
            return;
        }

        try {
            setLoading(true);

            const response = await axios.put(
                'http://localhost:5000/api/taikhoan/change-password',
                {
                    mat_khau_cu: formData.mat_khau_cu,
                    mat_khau_moi: formData.mat_khau_moi,
                },
                axiosConfig
            );

            if (response.data.success) {
                Swal.fire('Thành công!', response.data.message, 'success');
                resetForm();
            }
        } catch (error) {
            console.error('Error changing password:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Đổi mật khẩu</h1>
                <ol className="breadcrumb">
                    <li><a href="/"><i className="fa fa-dashboard"></i> Tổng quan</a></li>
                    <li><a href="#">Tài khoản</a></li>
                    <li className="active">Đổi mật khẩu</li>
                </ol>
            </section>

            <section className="content">
                <div className="row">
                    {/* Left col - User Info */}
                    <div className="col-md-4">
                        <div className="box box-primary">
                            <div className="box-body box-profile">
                                <img
                                    className="profile-user-img img-responsive img-circle"
                                    src={`http://localhost:5000/uploads/${currentUser.hinh_anh || 'admin.png'}`}
                                    alt="User profile picture"
                                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                />

                                <h3 className="profile-username text-center">
                                    {currentUser.ho} {currentUser.ten}
                                </h3>

                                <p className="text-muted text-center">
                                    {currentUser.quyen === 1 ? 'Quản trị viên' : 'Nhân viên'}
                                </p>

                                <ul className="list-group list-group-unbordered">
                                    <li className="list-group-item">
                                        <b>Lượt truy cập</b>
                                        <span className="pull-right">{currentUser.truy_cap || 51}</span>
                                    </li>
                                    <li className="list-group-item">
                                        <b>Ngày tạo</b>
                                        <span className="pull-right text-muted">
                                            {currentUser.ngay_tao ? new Date(currentUser.ngay_tao).toLocaleDateString('vi-VN') : '12/09/2019'}
                                        </span>
                                    </li>
                                    <li className="list-group-item">
                                        <b>Trạng thái</b>
                                        <span className="pull-right">
                                            <span className="label label-success">Đang hoạt động</span>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Right col - Change Password Form */}
                    <div className="col-md-8">
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Đổi mật khẩu</h3>
                            </div>

                            <form onSubmit={handleSubmit}>
                                <div className="box-body">
                                    <div className="form-group">
                                        <label>Nhập mật khẩu cũ <span className="text-danger">*</span></label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Nhập mật khẩu cũ"
                                            value={formData.mat_khau_cu}
                                            onChange={(e) => setFormData({ ...formData, mat_khau_cu: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Nhập mật khẩu mới <span className="text-danger">*</span></label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Nhập mật khẩu mới"
                                            value={formData.mat_khau_moi}
                                            onChange={(e) => setFormData({ ...formData, mat_khau_moi: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Nhập lại mật khẩu mới <span className="text-danger">*</span></label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Nhập lại mật khẩu mới"
                                            value={formData.mat_khau_xac_nhan}
                                            onChange={(e) => setFormData({ ...formData, mat_khau_xac_nhan: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="box-footer">
                                    <button type="submit" className="btn btn-primary" disabled={loading}>
                                        <i className="fa fa-save"></i> Lưu lại
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default DoiMatKhau;
