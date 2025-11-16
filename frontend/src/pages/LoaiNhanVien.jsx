import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const LoaiNhanVien = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        ma_loai_nv: '',
        ten_loai_nv: '',
        ghi_chu: '',
        nguoi_tao: '',
        ngay_tao: ''
    });

    // Table state
    const [loainhanviens, setLoaiNhanViens] = useState([]);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [limit, setLimit] = useState(10);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkAuth();
        generateMaLoaiNV();
        fetchLoaiNhanViens();
    }, [currentPage, search, limit]);

    const checkAuth = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/dang-nhap');
            return;
        }

        const userData = JSON.parse(localStorage.getItem('user'));
        setUser(userData);
        setIsAdmin(userData?.quyen === 1);

        // Set nguoi_tao
        setFormData(prev => ({
            ...prev,
            nguoi_tao: `${userData.ho} ${userData.ten}`,
            ngay_tao: new Date().toLocaleString('vi-VN')
        }));
    };

    const generateMaLoaiNV = () => {
        const ma = 'LNV' + Date.now();
        setFormData(prev => ({ ...prev, ma_loai_nv: ma }));
    };

    const fetchLoaiNhanViens = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `http://localhost:5000/api/loainhanvien?search=${search}&page=${currentPage}&limit=${limit}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                setLoaiNhanViens(response.data.data);
                setTotalPages(response.data.totalPages);
            }
        } catch (error) {
            console.error('Error fetching loainhanviens:', error);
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
            const response = await axios.post(
                'http://localhost:5000/api/loainhanvien',
                formData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                showSuccess('Tạo loại nhân viên thành công');

                // Reset form
                setFormData({
                    ma_loai_nv: '',
                    ten_loai_nv: '',
                    ghi_chu: '',
                    nguoi_tao: `${user.ho} ${user.ten}`,
                    ngay_tao: new Date().toLocaleString('vi-VN')
                });

                generateMaLoaiNV();
                fetchLoaiNhanViens();
            }
        } catch (error) {
            console.error('Error creating loainhanvien:', error);
            showError(error.response?.data?.message || 'Có lỗi xảy ra khi tạo loại nhân viên');
        }
    };

    const handleEdit = (id) => {
        navigate(`/loai-nhan-vien/sua/${id}`);
    };

    const handleDelete = async (id) => {
        if (!isAdmin) {
            showError('Bạn không có quyền thực hiện thao tác này');
            return;
        }

        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc chắn muốn xóa loại nhân viên này?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy'
        });

        if (result.isConfirmed) {
            showLoading();

            try {
                const token = localStorage.getItem('token');
                const response = await axios.delete(
                    `http://localhost:5000/api/loainhanvien/${id}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (response.data.success) {
                    showSuccess('Xóa loại nhân viên thành công');
                    fetchLoaiNhanViens();
                }
            } catch (error) {
                console.error('Error deleting loainhanvien:', error);
                showError(error.response?.data?.message || 'Có lỗi xảy ra khi xóa loại nhân viên');
            }
        }
    };

    const handleSearchChange = (e) => {
        setSearch(e.target.value);
        setCurrentPage(1);
    };

    const handleLimitChange = (e) => {
        setLimit(parseInt(e.target.value));
        setCurrentPage(1);
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);

        if (endPage - startPage < maxVisible - 1) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <li key={i} className={`paginate_button ${currentPage === i ? 'active' : ''}`}>
                    <a href="#" onClick={(e) => { e.preventDefault(); setCurrentPage(i); }}>
                        {i}
                    </a>
                </li>
            );
        }

        return pages;
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>
                    Quản lý loại nhân viên
                    <small>Thêm mới và danh sách loại nhân viên</small>
                </h1>
            </section>

            <section className="content">
                {/* Form thêm mới */}
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Tạo loại nhân viên mới</h3>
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

                            <div className="row">
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Người tạo</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.nguoi_tao}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="col-md-6">
                                    <div className="form-group">
                                        <label>Ngày tạo</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.ngay_tao}
                                            readOnly
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="box-footer">
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={!isAdmin}
                            >
                                <i className="fa fa-save"></i> Tạo loại nhân viên
                            </button>
                            {!isAdmin && (
                                <span className="text-danger ml-2">
                                    * Chỉ admin mới có quyền thêm loại nhân viên
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                {/* Danh sách loại nhân viên */}
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Danh sách loại nhân viên</h3>
                    </div>
                    <div className="box-body">
                        <div className="row mb-3">
                            <div className="col-sm-6">
                                <label>
                                    Show{' '}
                                    <select
                                        value={limit}
                                        onChange={handleLimitChange}
                                        className="form-control input-sm"
                                        style={{ width: '80px', display: 'inline' }}
                                    >
                                        <option value="10">10</option>
                                        <option value="25">25</option>
                                        <option value="50">50</option>
                                        <option value="100">100</option>
                                    </select>
                                    {' '}entries
                                </label>
                            </div>
                            <div className="col-sm-6">
                                <div className="pull-right">
                                    <label>
                                        Search:{' '}
                                        <input
                                            type="search"
                                            className="form-control input-sm"
                                            placeholder="Tìm kiếm..."
                                            value={search}
                                            onChange={handleSearchChange}
                                            style={{ width: '200px', display: 'inline' }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="table-responsive">
                            <table className="table table-bordered table-striped">
                                <thead>
                                    <tr>
                                        <th style={{ width: '50px' }}>STT</th>
                                        <th>Mã loại</th>
                                        <th>Tên loại</th>
                                        <th>Mô tả</th>
                                        <th>Người tạo</th>
                                        <th>Ngày tạo</th>
                                        <th>Người sửa</th>
                                        <th>Ngày sửa</th>
                                        <th style={{ width: '80px' }}>Sửa</th>
                                        <th style={{ width: '80px' }}>Xóa</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loainhanviens.length > 0 ? (
                                        loainhanviens.map((item, index) => (
                                            <tr key={item._id}>
                                                <td>{(currentPage - 1) * limit + index + 1}</td>
                                                <td>{item.ma_loai_nv}</td>
                                                <td>{item.ten_loai_nv}</td>
                                                <td>
                                                    <div dangerouslySetInnerHTML={{ __html: item.ghi_chu }} />
                                                </td>
                                                <td>{item.nguoi_tao}</td>
                                                <td>{new Date(item.ngay_tao).toLocaleString('vi-VN')}</td>
                                                <td>{item.nguoi_sua}</td>
                                                <td>{new Date(item.ngay_sua).toLocaleString('vi-VN')}</td>
                                                <td>
                                                    <button
                                                        className="btn btn-warning btn-sm"
                                                        onClick={() => handleEdit(item._id)}
                                                        disabled={!isAdmin}
                                                        title={!isAdmin ? 'Chỉ admin mới có quyền sửa' : 'Sửa'}
                                                    >
                                                        <i className="fa fa-edit"></i>
                                                    </button>
                                                </td>
                                                <td>
                                                    <button
                                                        className="btn btn-danger btn-sm"
                                                        onClick={() => handleDelete(item._id)}
                                                        disabled={!isAdmin}
                                                        title={!isAdmin ? 'Chỉ admin mới có quyền xóa' : 'Xóa'}
                                                    >
                                                        <i className="fa fa-trash"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="10" className="text-center">
                                                Không có dữ liệu
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="row">
                            <div className="col-sm-5">
                                <div className="dataTables_info">
                                    Hiển thị {loainhanviens.length > 0 ? (currentPage - 1) * limit + 1 : 0} đến{' '}
                                    {Math.min(currentPage * limit, totalPages * limit)} trong số {totalPages * limit} bản ghi
                                </div>
                            </div>
                            <div className="col-sm-7">
                                <div className="dataTables_paginate paging_simple_numbers pull-right">
                                    <ul className="pagination">
                                        <li className={`paginate_button previous ${currentPage === 1 ? 'disabled' : ''}`}>
                                            <a
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (currentPage > 1) setCurrentPage(currentPage - 1);
                                                }}
                                            >
                                                Trước
                                            </a>
                                        </li>
                                        {renderPagination()}
                                        <li className={`paginate_button next ${currentPage === totalPages ? 'disabled' : ''}`}>
                                            <a
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                                                }}
                                            >
                                                Sau
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default LoaiNhanVien;
