import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const SuaBangCap = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const [formData, setFormData] = useState({
        ma_bang_cap: '',
        ten_bang_cap: '',
        ghi_chu: ''
    });

    useEffect(() => {
        checkAuth();
        fetchBangCap();
    }, [id]);

    const checkAuth = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/dang-nhap');
            return;
        }

        const userData = JSON.parse(localStorage.getItem('user'));
        setUser(userData);
        setIsAdmin(userData?.quyen === 1);

        if (userData?.quyen !== 1) {
            Swal.fire({
                icon: 'error',
                title: 'Không có quyền!',
                text: 'Bạn không có quyền truy cập trang này',
                confirmButtonColor: '#d33'
            }).then(() => {
                navigate('/bang-cap');
            });
        }
    };

    const fetchBangCap = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `http://localhost:5000/api/bangcap/${id}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                const data = response.data.data;
                setFormData({
                    ma_bang_cap: data.ma_bang_cap || '',
                    ten_bang_cap: data.ten_bang_cap || '',
                    ghi_chu: data.ghi_chu || ''
                });
            }
        } catch (error) {
            console.error('Error fetching bangcap:', error);
            Swal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể tải thông tin bằng cấp',
                confirmButtonColor: '#d33'
            }).then(() => {
                navigate('/bang-cap');
            });
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleEditorChange = (event, editor) => {
        const data = editor.getData();
        setFormData({ ...formData, ghi_chu: data });
    };

    const showLoading = () => {
        Swal.fire({
            title: 'Đang xử lý...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
    };

    const showSuccess = (message) => {
        Swal.fire({
            icon: 'success',
            title: 'Thành công!',
            text: message,
            confirmButtonColor: '#3085d6'
        });
    };

    const showError = (message) => {
        Swal.fire({
            icon: 'error',
            title: 'Lỗi!',
            text: message,
            confirmButtonColor: '#d33'
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.ten_bang_cap.trim()) {
            showError('Vui lòng nhập tên bằng cấp');
            return;
        }

        if (!isAdmin) {
            showError('Bạn không có quyền thực hiện thao tác này');
            return;
        }

        showLoading();

        try {
            const token = localStorage.getItem('token');
            const response = await axios.put(
                `http://localhost:5000/api/bangcap/${id}`,
                formData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                showSuccess('Cập nhật bằng cấp thành công');
                setTimeout(() => {
                    navigate('/bang-cap');
                }, 1500);
            }
        } catch (error) {
            console.error('Error updating bangcap:', error);
            showError(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật bằng cấp');
        }
    };

    const handleCancel = () => {
        navigate('/bang-cap');
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>
                    Sửa bằng cấp
                    <small>Cập nhật thông tin bằng cấp</small>
                </h1>
            </section>

            <section className="content">
                <div className="box box-warning">
                    <div className="box-header with-border">
                        <h3 className="box-title">Thông tin bằng cấp</h3>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="box-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Mã bằng cấp</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ma_bang_cap"
                                            value={formData.ma_bang_cap}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>
                                            Tên bằng cấp <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ten_bang_cap"
                                            value={formData.ten_bang_cap}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên bằng cấp"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Mô tả</label>
                                <CKEditor
                                    editor={ClassicEditor}
                                    data={formData.ghi_chu}
                                    onChange={handleEditorChange}
                                />
                            </div>
                        </div>

                        <div className="box-footer">
                            <button
                                type="submit"
                                className="btn btn-warning"
                                disabled={!isAdmin}
                            >
                                <i className="fa fa-save"></i> Cập nhật
                            </button>
                            <button
                                type="button"
                                className="btn btn-default"
                                onClick={handleCancel}
                                style={{ marginLeft: '10px' }}
                            >
                                <i className="fa fa-times"></i> Hủy
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    );
};

export default SuaBangCap;
