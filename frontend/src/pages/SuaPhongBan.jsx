import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import api from '../services/api';
import { showSuccess, showError, showLoading } from '../utils/notification';
import { useAuth } from '../context/AuthContext';

const SuaPhongBan = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        ma_phong_ban: '',
        ten_phong_ban: '',
        ghi_chu: '',
        nguoi_tao: '',
        ngay_tao: '',
        nguoi_sua: '',
        ngay_sua: ''
    });

    useEffect(() => {
        fetchPhongBan();
    }, [id]);

    const fetchPhongBan = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/phongban/${id}`);

            if (response.data.success) {
                const data = response.data.data;
                setFormData({
                    ma_phong_ban: data.ma_phong_ban || '',
                    ten_phong_ban: data.ten_phong_ban || '',
                    ghi_chu: data.ghi_chu || '',
                    nguoi_tao: data.nguoi_tao || '',
                    ngay_tao: data.ngay_tao || '',
                    nguoi_sua: data.nguoi_sua || '',
                    ngay_sua: data.ngay_sua || ''
                });
            }
        } catch (error) {
            console.error('Error fetching phong ban:', error);
            showError('Lỗi khi tải thông tin phòng ban');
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

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setFormData(prev => ({
            ...prev,
            ghi_chu: data
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (user.quyen !== 1) {
            showError('Bạn không có quyền thực hiện chức năng này');
            return;
        }

        if (!formData.ten_phong_ban.trim()) {
            showError('Vui lòng nhập tên phòng ban');
            return;
        }

        try {
            setSubmitting(true);
            showLoading('Đang cập nhật phòng ban...');

            await api.put(`/phongban/${id}`, {
                ten_phong_ban: formData.ten_phong_ban,
                ghi_chu: formData.ghi_chu
            });

            showSuccess('Cập nhật phòng ban thành công!');

            setTimeout(() => {
                navigate('/phong-ban');
            }, 1500);

        } catch (error) {
            console.error('Error updating phong ban:', error);
            showError(error.response?.data?.message || 'Lỗi khi cập nhật phòng ban');
        } finally {
            setSubmitting(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('vi-VN');
    };

    if (loading) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="box">
                        <div className="box-body">
                            <div className="text-center">
                                <i className="fa fa-spinner fa-spin fa-3x"></i>
                                <p>Đang tải...</p>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>Phòng ban</h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/phong-ban">Phòng ban</Link></li>
                    <li className="active">Chỉnh sửa phòng ban</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box box-warning">
                            <div className="box-header with-border">
                                <h3 className="box-title">Chỉnh sửa phòng ban</h3>
                                <div className="box-tools pull-right">
                                    <button type="button" className="btn btn-box-tool" data-widget="collapse">
                                        <i className="fa fa-minus"></i>
                                    </button>
                                    <button type="button" className="btn btn-box-tool" data-widget="remove">
                                        <i className="fa fa-times"></i>
                                    </button>
                                </div>
                            </div>

                            <div className="box-body">
                                {user.quyen !== 1 && (
                                    <div className="alert alert-warning alert-dismissible">
                                        <h4><i className="icon fa fa-ban"></i> Thông báo!</h4>
                                        Bạn <b>không có quyền</b> thực hiện chức năng này.
                                    </div>
                                )}

                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-12">
                                            {/* Mã phòng ban */}
                                            <div className="form-group">
                                                <label>Mã phòng ban:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="ma_phong_ban"
                                                    value={formData.ma_phong_ban}
                                                    readOnly
                                                    style={{ backgroundColor: '#f4f4f4' }}
                                                />
                                            </div>

                                            {/* Tên phòng ban */}
                                            <div className="form-group">
                                                <label>Tên phòng ban:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Nhập tên phòng ban"
                                                    name="ten_phong_ban"
                                                    value={formData.ten_phong_ban}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            {/* Mô tả với CKEditor */}
                                            <div className="form-group">
                                                <label>Mô tả:</label>
                                                <CKEditor
                                                    editor={ClassicEditor}
                                                    data={formData.ghi_chu}
                                                    onChange={handleEditorChange}
                                                    config={{
                                                        toolbar: [
                                                            'heading', '|',
                                                            'bold', 'italic', 'underline', 'strikethrough', '|',
                                                            'bulletedList', 'numberedList', '|',
                                                            'outdent', 'indent', '|',
                                                            'link', 'blockQuote', 'insertTable', '|',
                                                            'undo', 'redo'
                                                        ],
                                                        language: 'vi'
                                                    }}
                                                />
                                            </div>

                                            {/* Người tạo */}
                                            <div className="form-group">
                                                <label>Người tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={formData.nguoi_tao}
                                                    readOnly
                                                    style={{ backgroundColor: '#f4f4f4' }}
                                                />
                                            </div>

                                            {/* Ngày tạo */}
                                            <div className="form-group">
                                                <label>Ngày tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={formatDate(formData.ngay_tao)}
                                                    readOnly
                                                    style={{ backgroundColor: '#f4f4f4' }}
                                                />
                                            </div>

                                            {/* Người sửa */}
                                            {formData.nguoi_sua && (
                                                <div className="form-group">
                                                    <label>Người sửa:</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={formData.nguoi_sua}
                                                        readOnly
                                                        style={{ backgroundColor: '#f4f4f4' }}
                                                    />
                                                </div>
                                            )}

                                            {/* Ngày sửa */}
                                            {formData.ngay_sua && (
                                                <div className="form-group">
                                                    <label>Ngày sửa:</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={formatDate(formData.ngay_sua)}
                                                        readOnly
                                                        style={{ backgroundColor: '#f4f4f4' }}
                                                    />
                                                </div>
                                            )}

                                            <div className="form-group">
                                                <Link to="/phong-ban" className="btn btn-default">
                                                    <i className="fa fa-arrow-left"></i> Quay lại
                                                </Link>
                                                {' '}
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
                                                                <i className="fa fa-floppy-o"></i> Lưu lại
                                                            </>
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default SuaPhongBan;
