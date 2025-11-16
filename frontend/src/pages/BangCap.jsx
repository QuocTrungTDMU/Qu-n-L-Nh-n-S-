import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';

const BangCap = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    // Form state
    const [formData, setFormData] = useState({
        ma_bang_cap: '',
        ten_bang_cap: '',
        ghi_chu: '',
        nguoi_tao: '',
        ngay_tao: ''
    });

    // Table state
    const [bangcaps, setBangcaps] = useState([]);
    const [search, setSearch] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [limit, setLimit] = useState(10);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        checkAuth();
        generateMaBangCap();
        fetchBangCaps();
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

    const generateMaBangCap = () => {
        const ma = 'MBC' + Date.now();
        setFormData(prev => ({ ...prev, ma_bang_cap: ma }));
    };

    const fetchBangCaps = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
                `http://localhost:5000/api/bangcap?search=${search}&page=${currentPage}&limit=${limit}`,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                setBangcaps(response.data.data);
                setTotalPages(response.data.totalPages);
            }
        } catch (error) {
            console.error('Error fetching bangcaps:', error);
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
            const response = await axios.post(
                'http://localhost:5000/api/bangcap',
                formData,
                {
                    headers: { Authorization: `Bearer ${token}` }
                }
            );

            if (response.data.success) {
                showSuccess('Tạo bằng cấp thành công');

                // Reset form
                setFormData({
                    ma_bang_cap: '',
                    ten_bang_cap: '',
                    ghi_chu: '',
                    nguoi_tao: `${user.ho} ${user.ten}`,
                    ngay_tao: new Date().toLocaleString('vi-VN')
                });

                generateMaBangCap();
                fetchBangCaps();
            }
        } catch (error) {
            console.error('Error creating bangcap:', error);
            showError(error.response?.data?.message || 'Có lỗi xảy ra khi tạo bằng cấp');
        }
    };

    const handleEdit = (id) => {
        navigate(`/bang-cap/sua/${id}`);
    };

    const handleDelete = async (id) => {
        if (!isAdmin) {
            showError('Bạn không có quyền thực hiện thao tác này');
            return;
        }

        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc chắn muốn xóa bằng cấp này?',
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
                    `http://localhost:5000/api/bangcap/${id}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (response.data.success) {
                    showSuccess('Xóa bằng cấp thành công');
                    fetchBangCaps();
                }
            } catch (error) {
                console.error('Error deleting bangcap:', error);
                showError(error.response?.data?.message || 'Có lỗi xảy ra khi xóa bằng cấp');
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
                    Quản lý bằng cấp
                    <small>Thêm mới và danh sách bằng cấp</small>
                </h1>
            </section>

            <section className="content">
                {/* Form thêm mới */}
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Thêm bằng cấp mới</h3>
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
                                <i className="fa fa-save"></i> Lưu bằng cấp
                            </button>
                            {!isAdmin && (
                                <span className="text-danger ml-2">
                                    * Chỉ admin mới có quyền thêm bằng cấp
                                </span>
                            )}
                        </div>
                    </form>
                </div>

                {/* Danh sách bằng cấp */}
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Danh sách bằng cấp</h3>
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
                                        <th>Mã bằng cấp</th>
                                        <th>Tên bằng cấp</th>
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
                                    {bangcaps.length > 0 ? (
                                        bangcaps.map((item, index) => (
                                            <tr key={item._id}>
                                                <td>{(currentPage - 1) * limit + index + 1}</td>
                                                <td>{item.ma_bang_cap}</td>
                                                <td>{item.ten_bang_cap}</td>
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
                                    Hiển thị {bangcaps.length > 0 ? (currentPage - 1) * limit + 1 : 0} đến{' '}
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

export default BangCap;
