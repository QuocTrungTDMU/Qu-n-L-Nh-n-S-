import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const SuaLoaiNhanVien = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const [formData, setFormData] = useState({
        ma_loai_nv: '',
        ten_loai_nv: '',
        ghi_chu: ''
    });

    useEffect(() => {
        checkAuth();
        fetchLoaiNhanVien();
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
                navigate('/loai-nhan-vien');
            });
        }
    };

    const fetchLoaiNhanVien = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `http://localhost:5000/api/loainhanvien/${id}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                const data = response.data.data;
                setFormData({
                    ma_loai_nv: data.ma_loai_nv || '',
                    ten_loai_nv: data.ten_loai_nv || '',
                    ghi_chu: data.ghi_chu || ''
                });
            }
        } catch (error) {
            console.error('Error fetching loainhanvien:', error);
            Swal.fire({
                icon: 'error',
                title: 'Lỗi!',
                text: 'Không thể tải thông tin loại nhân viên',
                confirmButtonColor: '#d33'
            }).then(() => {
                navigate('/loai-nhan-vien');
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

        if (!formData.ten_loai_nv.trim()) {
            showError('Vui lòng nhập tên loại nhân viên');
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
                `http://localhost:5000/api/loainhanvien/${id}`,
                formData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                showSuccess('Cập nhật loại nhân viên thành công');
                setTimeout(() => {
                    navigate('/loai-nhan-vien');
                }, 1500);
            }
        } catch (error) {
            console.error('Error updating loainhanvien:', error);
            showError(error.response?.data?.message || 'Có lỗi xảy ra khi cập nhật loại nhân viên');
        }
    };

    const handleCancel = () => {
        navigate('/loai-nhan-vien');
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>
                    Sửa loại nhân viên
                    <small>Cập nhật thông tin loại nhân viên</small>
                </h1>
            </section>

            <section className="content">
                <div className="box box-warning">
                    <div className="box-header with-border">
                        <h3 className="box-title">Thông tin loại nhân viên</h3>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="box-body">
                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Mã loại</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ma_loai_nv"
                                            value={formData.ma_loai_nv}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>
                                            Tên loại <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ten_loai_nv"
                                            value={formData.ten_loai_nv}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên loại nhân viên"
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

export default SuaLoaiNhanVien;
