import { useState } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';

const TaoTaiKhoan = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        ho: '',
        ten: '',
        email: '',
        mat_khau: '',
        mat_khau_xac_nhan: '',
        so_dt: '',
        quyen: 2,
        trang_thai: 1,
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    const token = localStorage.getItem('token');
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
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

    const resetForm = () => {
        setFormData({
            ho: '',
            ten: '',
            email: '',
            mat_khau: '',
            mat_khau_xac_nhan: '',
            so_dt: '',
            quyen: 2,
            trang_thai: 1,
        });
        setImageFile(null);
        setImagePreview('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.ho.trim() || !formData.ten.trim() || !formData.email.trim() || !formData.mat_khau) {
            Swal.fire('Lỗi!', 'Vui lòng nhập đầy đủ thông tin bắt buộc', 'error');
            return;
        }

        if (formData.mat_khau !== formData.mat_khau_xac_nhan) {
            Swal.fire('Lỗi!', 'Mật khẩu xác nhận không khớp', 'error');
            return;
        }

        if (formData.mat_khau.length < 6) {
            Swal.fire('Lỗi!', 'Mật khẩu phải có ít nhất 6 ký tự', 'error');
            return;
        }

        try {
            setLoading(true);

            const dataToSend = new FormData();
            dataToSend.append('ho', formData.ho);
            dataToSend.append('ten', formData.ten);
            dataToSend.append('email', formData.email);
            dataToSend.append('mat_khau', formData.mat_khau);
            dataToSend.append('so_dt', formData.so_dt || '');
            dataToSend.append('quyen', formData.quyen);
            dataToSend.append('trang_thai', formData.trang_thai);

            if (imageFile) {
                dataToSend.append('hinh_anh', imageFile);
            }

            const response = await axios.post(
                'http://localhost:5000/api/taikhoan',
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
                resetForm();
            }
        } catch (error) {
            console.error('Error creating account:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Tài khoản</h1>
                <ol className="breadcrumb">
                    <li><a href="/"><i className="fa fa-dashboard"></i> Tổng quan</a></li>
                    <li><a href="#">Tài khoản</a></li>
                    <li className="active">Tạo mới tài khoản</li>
                </ol>
            </section>

            <section className="content">
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Tạo tài khoản</h3>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="box-body">
                            <div className="form-group">
                                <label>Chọn ảnh:</label>
                                <input type="file" accept="image/*" onChange={handleImageChange} />
                                <p className="help-block">Vui lòng chọn file đúng định dạng jpg, jpeg, png, gif.</p>
                                {imagePreview && (
                                    <img src={imagePreview} alt="Preview" style={{ width: '150px', marginTop: '10px' }} />
                                )}
                            </div>

                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Họ: <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập họ"
                                            value={formData.ho}
                                            onChange={(e) => setFormData({ ...formData, ho: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Tên: <span className="text-danger">*</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập tên"
                                            value={formData.ten}
                                            onChange={(e) => setFormData({ ...formData, ten: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Email: <span className="text-danger">*</span></label>
                                <input
                                    type="email"
                                    className="form-control"
                                    placeholder="Nhập email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>

                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Mật khẩu: <span className="text-danger">*</span></label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Nhập mật khẩu"
                                            value={formData.mat_khau}
                                            onChange={(e) => setFormData({ ...formData, mat_khau: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Nhập lại mật khẩu: <span className="text-danger">*</span></label>
                                        <input
                                            type="password"
                                            className="form-control"
                                            placeholder="Nhập lại mật khẩu"
                                            value={formData.mat_khau_xac_nhan}
                                            onChange={(e) => setFormData({ ...formData, mat_khau_xac_nhan: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Số điện thoại:</label>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Nhập số điện thoại"
                                    value={formData.so_dt}
                                    onChange={(e) => setFormData({ ...formData, so_dt: e.target.value })}
                                />
                            </div>

                            <div className="form-group">
                                <label>Quyền hạn:</label>
                                <div>
                                    <label className="radio-inline">
                                        <input
                                            type="radio"
                                            value="1"
                                            checked={formData.quyen === 1}
                                            onChange={() => setFormData({ ...formData, quyen: 1 })}
                                        />
                                        Quản trị viên
                                    </label>
                                    <label className="radio-inline">
                                        <input
                                            type="radio"
                                            value="2"
                                            checked={formData.quyen === 2}
                                            onChange={() => setFormData({ ...formData, quyen: 2 })}
                                        />
                                        Nhân viên
                                    </label>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Trạng thái:</label>
                                <div>
                                    <label className="radio-inline">
                                        <input
                                            type="radio"
                                            value="1"
                                            checked={formData.trang_thai === 1}
                                            onChange={() => setFormData({ ...formData, trang_thai: 1 })}
                                        />
                                        Đang hoạt động
                                    </label>
                                    <label className="radio-inline">
                                        <input
                                            type="radio"
                                            value="0"
                                            checked={formData.trang_thai === 0}
                                            onChange={() => setFormData({ ...formData, trang_thai: 0 })}
                                        />
                                        Ngưng hoạt động
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="box-footer">
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                <i className="fa fa-save"></i> Tạo tài khoản mới
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    );
};

export default TaoTaiKhoan;
