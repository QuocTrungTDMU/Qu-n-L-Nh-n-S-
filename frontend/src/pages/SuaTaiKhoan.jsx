import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import { showSuccess, showError, showLoading, closeLoading } from '../utils/notification';
import { useAuth } from '../context/AuthContext';

const SuaTaiKhoan = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        ho: '',
        ten: '',
        email: '',
        so_dt: '',
        quyen: 1,
        trang_thai: 1,
        hinh_anh: ''
    });

    const [imagePreview, setImagePreview] = useState('');
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch account data
            const response = await api.get(`/taikhoan/${id}`);
            const account = response.data.data;

            setFormData({
                ho: account.ho || '',
                ten: account.ten || '',
                email: account.email || '',
                so_dt: account.so_dt || '',
                quyen: account.quyen || 1,
                trang_thai: account.trang_thai || 1,
                hinh_anh: account.hinh_anh || ''
            });

            setImagePreview(getImageUrl(account.hinh_anh, 'images'));

        } catch (error) {
            console.error('Error fetching data:', error);
            showError('Lỗi khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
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

        // Check if user has permission
        if (user.quyen !== 1) {
            showError('Bạn không có quyền thực hiện chức năng này');
            return;
        }

        // Check if editing current account
        if (user.email === formData.email) {
            showError('Không thể chỉnh sửa tài khoản đang sử dụng');
            return;
        }

        try {
            setSubmitting(true);
            showLoading('Đang cập nhật...');

            const submitData = new FormData();

            // Append all form fields
            Object.keys(formData).forEach(key => {
                if (formData[key] !== '' && key !== 'hinh_anh') {
                    submitData.append(key, formData[key]);
                }
            });

            // Append image if changed
            if (imageFile) {
                submitData.append('hinh_anh', imageFile);
            }

            await api.put(`/taikhoan/${id}`, submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            closeLoading();
            showSuccess('Cập nhật tài khoản thành công!');
            navigate('/tai-khoan');

        } catch (error) {
            console.error('Error updating account:', error);
            closeLoading();
            showError(error.response?.data?.message || 'Lỗi khi cập nhật tài khoản');
        } finally {
            setSubmitting(false);
        }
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

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Tài khoản
                </h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/tai-khoan">Tài khoản</Link></li>
                    <li className="active">Chỉnh sửa tài khoản</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-md-12">
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Chi tiết tài khoản</h3>
                            </div>

                            <form onSubmit={handleSubmit} encType="multipart/form-data">
                                <div className="box-body">
                                    {user.quyen !== 1 && (
                                        <div className="alert alert-warning alert-dismissible">
                                            <h4><i className="icon fa fa-ban"></i> Thông báo!</h4>
                                            Bạn <b>không có quyền</b> thực hiện chức năng này.
                                        </div>
                                    )}

                                    {/* Chọn ảnh */}
                                    <div className="form-group">
                                        <label>Chọn ảnh:</label>
                                        <div className="text-center" style={{ marginBottom: '10px' }}>
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                style={{ width: '150px', height: 'auto', border: '1px solid #ddd', padding: '5px' }}
                                            />
                                        </div>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        <p className="help-block">Vui lòng chọn file đúng định dạng: jpg, jpeg, png, gif.</p>
                                    </div>

                                    {/* Họ */}
                                    <div className="form-group">
                                        <label>Họ: <b style={{ color: 'red' }}>*</b></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập họ"
                                            name="ho"
                                            value={formData.ho}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* Tên */}
                                    <div className="form-group">
                                        <label>Tên: <b style={{ color: 'red' }}>*</b></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập tên"
                                            name="ten"
                                            value={formData.ten}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="form-group">
                                        <label>Email: <b style={{ color: 'red' }}>*</b></label>
                                        <input
                                            type="email"
                                            className="form-control"
                                            placeholder="Nhập email"
                                            name="email"
                                            value={formData.email}
                                            readOnly
                                            style={{ backgroundColor: '#f4f4f4', cursor: 'not-allowed' }}
                                        />
                                    </div>

                                    {/* Số điện thoại */}
                                    <div className="form-group">
                                        <label>Số điện thoại:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập số điện thoại"
                                            name="so_dt"
                                            value={formData.so_dt}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* Quyền hạn */}
                                    <div className="form-group">
                                        <label>Quyền hạn:</label>
                                        <div className="col-md-12">
                                            <label style={{ marginRight: '20px' }}>
                                                <input
                                                    type="radio"
                                                    name="quyen"
                                                    value="1"
                                                    checked={formData.quyen === 1}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, quyen: 1 }))}
                                                />
                                                {' '}Quản trị viên
                                            </label>
                                            <label>
                                                <input
                                                    type="radio"
                                                    name="quyen"
                                                    value="2"
                                                    checked={formData.quyen === 2}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, quyen: 2 }))}
                                                />
                                                {' '}Nhân viên
                                            </label>
                                        </div>
                                    </div>

                                    {/* Trạng thái */}
                                    <div className="form-group">
                                        <label>Trạng thái:</label>
                                        <div className="col-md-12">
                                            <label style={{ marginRight: '20px' }}>
                                                <input
                                                    type="radio"
                                                    name="trang_thai"
                                                    value="1"
                                                    checked={formData.trang_thai === 1}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, trang_thai: 1 }))}
                                                />
                                                {' '}Đang hoạt động
                                            </label>
                                            <label>
                                                <input
                                                    type="radio"
                                                    name="trang_thai"
                                                    value="0"
                                                    checked={formData.trang_thai === 0}
                                                    onChange={(e) => setFormData(prev => ({ ...prev, trang_thai: 0 }))}
                                                />
                                                {' '}Ngưng hoạt động
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="box-footer">
                                    {user && user.quyen === 1 && (
                                        <button
                                            type="submit"
                                            className="btn btn-warning"
                                            disabled={submitting}
                                        >
                                            {submitting ? (
                                                <>
                                                    <i className="fa fa-spinner fa-spin"></i> Đang lưu...
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fa fa-save"></i> Lưu lại
                                                </>
                                            )}
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SuaTaiKhoan;
