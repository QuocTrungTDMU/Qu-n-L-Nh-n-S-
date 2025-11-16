import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const ProfileTaiKhoan = () => {
    const [loading, setLoading] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        ho: '',
        ten: '',
        email: '',
        so_dt: '',
        hinh_anh: '',
        quyen: 2,
        trang_thai: 1,
        truy_cap: 0,
        ngay_tao: '',
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const token = localStorage.getItem('token');
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/taikhoan/profile/me', axiosConfig);
            if (response.data.success) {
                const profile = response.data.data;
                setFormData(profile);
                setImagePreview(`http://localhost:5000/uploads/${profile.hinh_anh}`);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể tải thông tin', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.ho.trim() || !formData.ten.trim() || !formData.email.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập đầy đủ thông tin bắt buộc', 'error');
            return;
        }

        try {
            setLoading(true);

            const dataToSend = new FormData();
            dataToSend.append('ho', formData.ho);
            dataToSend.append('ten', formData.ten);
            dataToSend.append('email', formData.email);
            dataToSend.append('so_dt', formData.so_dt || '');

            if (imageFile) {
                dataToSend.append('hinh_anh', imageFile);
            }

            const response = await axios.put(
                'http://localhost:5000/api/taikhoan/profile/me',
                dataToSend,
                {
                    ...axiosConfig,
                    headers: {
                        ...axiosConfig.headers,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.data.success) {
                Swal.fire('Thành công!', response.data.message, 'success');
                setIsEditing(false);
                fetchProfile();
                // Update user in localStorage
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                localStorage.setItem('user', JSON.stringify({ ...user, ...response.data.data }));
            }
        } catch (error) {
            console.error('Error updating profile:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Thông tin tài khoản
                    <small>Quản lý thông tin cá nhân</small>
                </h1>
                <ol className="breadcrumb">
                    <li><a href="/"><i className="fa fa-dashboard"></i> Tổng quan</a></li>
                    <li><a href="#">Tài khoản</a></li>
                    <li className="active">Thông tin tài khoản</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {loading && <div className="overlay"><i className="fa fa-refresh fa-spin"></i></div>}

                <div className="row">
                    {/* Left col - Profile Card */}
                    <div className="col-md-4">
                        <div className="box box-primary">
                            <div className="box-body box-profile">
                                <img
                                    className="profile-user-img img-responsive img-circle"
                                    src={imagePreview}
                                    alt="User profile picture"
                                    style={{ width: '100px', height: '100px', objectFit: 'cover' }}
                                />

                                <h3 className="profile-username text-center">
                                    {formData.ho} {formData.ten}
                                </h3>

                                <p className="text-muted text-center">
                                    {formData.quyen === 1 ? 'Quản trị viên' : 'Nhân viên'}
                                </p>

                                <ul className="list-group list-group-unbordered">
                                    <li className="list-group-item">
                                        <b>Lượt truy cập</b>
                                        <span className="pull-right">{formData.truy_cap || 0}</span>
                                    </li>
                                    <li className="list-group-item">
                                        <b>Ngày tạo</b>
                                        <span className="pull-right text-muted">{formatDate(formData.ngay_tao)}</span>
                                    </li>
                                    <li className="list-group-item">
                                        <b>Trạng thái</b>
                                        <span className="pull-right">
                                            <span className={`label ${formData.trang_thai === 1 ? 'label-success' : 'label-danger'}`}>
                                                {formData.trang_thai === 1 ? 'Đang hoạt động' : 'Ngưng hoạt động'}
                                            </span>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    {/* Right col - Edit Form */}
                    <div className="col-md-8">
                        <div className="nav-tabs-custom">
                            <ul className="nav nav-tabs">
                                <li className="active"><a href="#settings" data-toggle="tab">Thay đổi thông tin</a></li>
                            </ul>
                            <div className="tab-content">
                                <div className="active tab-pane" id="settings">
                                    <form onSubmit={handleSubmit} className="form-horizontal">
                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Chọn ảnh:</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleImageChange}
                                                    disabled={!isEditing}
                                                />
                                                <p className="help-block">Vui lòng chọn file đúng định dạng jpg, jpeg, png, gif.</p>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Họ: <span className="text-danger">*</span></label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Nhập họ"
                                                    value={formData.ho}
                                                    onChange={(e) => setFormData({ ...formData, ho: e.target.value })}
                                                    disabled={!isEditing}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Tên: <span className="text-danger">*</span></label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Nhập tên"
                                                    value={formData.ten}
                                                    onChange={(e) => setFormData({ ...formData, ten: e.target.value })}
                                                    disabled={!isEditing}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Email:</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="email"
                                                    className="form-control"
                                                    placeholder="Nhập email"
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    disabled={!isEditing}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Số điện thoại:</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Nhập số điện thoại"
                                                    value={formData.so_dt}
                                                    onChange={(e) => setFormData({ ...formData, so_dt: e.target.value })}
                                                    disabled={!isEditing}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Quyền hạn:</label>
                                            <div className="col-sm-9">
                                                <div className="radio">
                                                    <label>
                                                        <input type="radio" checked={formData.quyen === 1} disabled />
                                                        Quản trị viên
                                                    </label>
                                                </div>
                                                <div className="radio">
                                                    <label>
                                                        <input type="radio" checked={formData.quyen === 2} disabled />
                                                        Nhân viên
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Trạng thái:</label>
                                            <div className="col-sm-9">
                                                <div className="radio">
                                                    <label>
                                                        <input type="radio" checked={formData.trang_thai === 1} disabled />
                                                        Đang hoạt động
                                                    </label>
                                                </div>
                                                <div className="radio">
                                                    <label>
                                                        <input type="radio" checked={formData.trang_thai === 0} disabled />
                                                        Ngưng hoạt động
                                                    </label>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label className="col-sm-3 control-label">Ngày tạo:</label>
                                            <div className="col-sm-9">
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={formatDate(formData.ngay_tao) + ' ' + new Date(formData.ngay_tao).toLocaleTimeString('vi-VN')}
                                                    disabled
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <div className="col-sm-offset-3 col-sm-9">
                                                {!isEditing ? (
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            setIsEditing(true);
                                                        }}
                                                    >
                                                        <i className="fa fa-edit"></i> Chỉnh sửa
                                                    </button>
                                                ) : (
                                                    <>
                                                        <button type="submit" className="btn btn-success" disabled={loading}>
                                                            <i className="fa fa-save"></i> Lưu lại
                                                        </button>
                                                        {' '}
                                                        <button
                                                            type="button"
                                                            className="btn btn-default"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                setIsEditing(false);
                                                                setImageFile(null);
                                                                fetchProfile();
                                                            }}
                                                        >
                                                            <i className="fa fa-times"></i> Hủy
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ProfileTaiKhoan;
