import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import api from '../services/api';
import { showSuccess, showError, showConfirm } from '../utils/notification';
import { useAuth } from '../context/AuthContext';

const TrinhDo = () => {
    const { user } = useAuth();
    const [trinhdos, setTrinhDos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        ma_trinh_do: '',
        ten_trinh_do: '',
        ghi_chu: ''
    });

    useEffect(() => {
        generateCode();
    }, []);

    useEffect(() => {
        fetchTrinhDos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm, limit, currentPage]);

    const generateCode = () => {
        const code = 'MTD' + Date.now();
        setFormData(prev => ({ ...prev, ma_trinh_do: code }));
    };

    const fetchTrinhDos = async () => {
        try {
            setLoading(true);
            const response = await api.get('/trinhdo', {
                params: {
                    search: searchTerm,
                    limit: limit,
                    page: currentPage
                }
            });

            if (response.data.success) {
                setTrinhDos(response.data.data || []);
                setTotalPages(response.data.totalPages || 1);
                setTotalRecords(response.data.total || 0);
            }
        } catch (error) {
            console.error('Error fetching trinh dos:', error);
            showError('Lỗi khi tải danh sách trình độ');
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

        if (!formData.ten_trinh_do.trim()) {
            showError('Vui lòng nhập tên trình độ');
            return;
        }

        try {
            setSubmitting(true);

            await api.post('/trinhdo', {
                ten_trinh_do: formData.ten_trinh_do,
                ghi_chu: formData.ghi_chu
            });

            showSuccess('Tạo trình độ thành công!');

            // Reset form
            setFormData({
                ma_trinh_do: 'MTD' + Date.now(),
                ten_trinh_do: '',
                ghi_chu: ''
            });

            // Refresh list
            fetchTrinhDos();

        } catch (error) {
            console.error('Error creating trinh do:', error);
            showError(error.response?.data?.message || 'Lỗi khi tạo trình độ');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (user.quyen !== 1) {
            showError('Bạn không có quyền xóa trình độ!');
            return;
        }

        const result = await showConfirm({
            title: 'Xác nhận xóa',
            text: 'Bạn có thực sự muốn xóa trình độ này?',
            confirmText: 'Xóa',
            cancelText: 'Hủy bỏ'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/trinhdo/${id}`);
                showSuccess('Xóa trình độ thành công!');
                fetchTrinhDos();
            } catch (error) {
                console.error('Error deleting trinh do:', error);
                showError(error.response?.data?.message || 'Lỗi khi xóa trình độ');
            }
        }
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    const handleLimitChange = (e) => {
        setLimit(Number(e.target.value));
        setCurrentPage(1);
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleString('vi-VN');
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisiblePages = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(1, endPage - maxVisiblePages + 1);
        }

        for (let i = startPage; i <= endPage; i++) {
            pages.push(
                <button
                    key={i}
                    onClick={() => handlePageChange(i)}
                    className={`btn btn-sm ${currentPage === i ? 'btn-primary' : 'btn-default'}`}
                    style={{ margin: '0 2px' }}
                >
                    {i}
                </button>
            );
        }

        return pages;
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>Trình độ</h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/trinh-do">Trình độ</Link></li>
                    <li className="active">Thêm trình độ</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        {/* Create Form */}
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Thêm trình độ</h3>
                                <div className="box-tools pull-right">
                                    <button type="button" className="btn btn-box-tool" data-widget="collapse">
                                        <i className="fa fa-minus"></i>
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
                                            {/* Mã trình độ */}
                                            <div className="form-group">
                                                <label>Mã trình độ:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="ma_trinh_do"
                                                    value={formData.ma_trinh_do}
                                                    readOnly
                                                    style={{ backgroundColor: '#f4f4f4' }}
                                                />
                                            </div>

                                            {/* Tên trình độ */}
                                            <div className="form-group">
                                                <label>Tên trình độ:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Nhập tên trình độ"
                                                    name="ten_trinh_do"
                                                    value={formData.ten_trinh_do}
                                                    onChange={handleChange}
                                                    required
                                                />
                                            </div>

                                            {/* Mô tả */}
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
                                                    value={`${user.ho} ${user.ten}`}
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
                                                    value={new Date().toLocaleString('vi-VN')}
                                                    readOnly
                                                    style={{ backgroundColor: '#f4f4f4' }}
                                                />
                                            </div>

                                            {user && user.quyen === 1 && (
                                                <button
                                                    type="submit"
                                                    className="btn btn-primary"
                                                    disabled={submitting}
                                                >
                                                    {submitting ? (
                                                        <>
                                                            <i className="fa fa-spinner fa-spin"></i> Đang tạo...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <i className="fa fa-plus"></i> Thêm trình độ
                                                        </>
                                                    )}
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* List Table */}
                        <div className="box">
                            <div className="box-header">
                                <h3 className="box-title">Danh sách trình độ</h3>
                            </div>

                            <div className="box-body">
                                {/* DataTable Controls */}
                                <div className="row" style={{ marginBottom: '10px' }}>
                                    <div className="col-sm-6">
                                        <div className="dataTables_length">
                                            <label>
                                                Show{' '}
                                                <select
                                                    value={limit}
                                                    onChange={handleLimitChange}
                                                    className="form-control input-sm"
                                                    style={{ width: '60px', display: 'inline-block' }}
                                                >
                                                    <option value="10">10</option>
                                                    <option value="25">25</option>
                                                    <option value="50">50</option>
                                                    <option value="100">100</option>
                                                </select>
                                                {' '}entries
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="dataTables_filter" style={{ textAlign: 'right' }}>
                                            <label>
                                                Search:
                                                <input
                                                    type="search"
                                                    className="form-control input-sm"
                                                    placeholder=""
                                                    value={searchTerm}
                                                    onChange={handleSearchChange}
                                                    style={{ width: '200px', display: 'inline-block', marginLeft: '5px' }}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Table */}
                                <div className="table-responsive">
                                    <table className="table table-bordered table-striped">
                                        <thead>
                                            <tr>
                                                <th>STT</th>
                                                <th>Mã trình độ</th>
                                                <th>Tên trình độ</th>
                                                <th>Mô tả</th>
                                                <th>Người tạo</th>
                                                <th>Ngày tạo</th>
                                                <th>Người sửa</th>
                                                <th>Ngày sửa</th>
                                                <th>Sửa</th>
                                                <th>Xóa</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan="10" className="text-center">
                                                        <i className="fa fa-spinner fa-spin"></i> Đang tải...
                                                    </td>
                                                </tr>
                                            ) : trinhdos.length === 0 ? (
                                                <tr>
                                                    <td colSpan="10" className="text-center">
                                                        Không có dữ liệu
                                                    </td>
                                                </tr>
                                            ) : (
                                                trinhdos.map((td, index) => (
                                                    <tr key={td._id}>
                                                        <td>{(currentPage - 1) * limit + index + 1}</td>
                                                        <td>{td.ma_trinh_do}</td>
                                                        <td>{td.ten_trinh_do}</td>
                                                        <td dangerouslySetInnerHTML={{ __html: td.ghi_chu }}></td>
                                                        <td>{td.nguoi_tao}</td>
                                                        <td>{formatDate(td.ngay_tao)}</td>
                                                        <td>{td.nguoi_sua}</td>
                                                        <td>{formatDate(td.ngay_sua)}</td>
                                                        <td>
                                                            {user && user.quyen === 1 ? (
                                                                <Link
                                                                    to={`/trinh-do/sua/${td._id}`}
                                                                    className="btn bg-orange btn-flat"
                                                                >
                                                                    <i className="fa fa-edit"></i>
                                                                </Link>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    className="btn bg-orange btn-flat"
                                                                    disabled
                                                                >
                                                                    <i className="fa fa-edit"></i>
                                                                </button>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {user && user.quyen === 1 ? (
                                                                <button
                                                                    type="button"
                                                                    className="btn bg-maroon btn-flat"
                                                                    onClick={() => handleDelete(td._id)}
                                                                >
                                                                    <i className="fa fa-trash"></i>
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    type="button"
                                                                    className="btn bg-maroon btn-flat"
                                                                    disabled
                                                                >
                                                                    <i className="fa fa-trash"></i>
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Pagination */}
                                <div className="row">
                                    <div className="col-sm-5">
                                        <div className="dataTables_info">
                                            Showing {trinhdos.length === 0 ? 0 : (currentPage - 1) * limit + 1} to{' '}
                                            {Math.min(currentPage * limit, totalRecords)} of {totalRecords} entries
                                        </div>
                                    </div>
                                    <div className="col-sm-7">
                                        <div className="dataTables_paginate paging_simple_numbers" style={{ textAlign: 'right' }}>
                                            <button
                                                onClick={() => handlePageChange(currentPage - 1)}
                                                disabled={currentPage === 1}
                                                className="btn btn-sm btn-default"
                                                style={{ marginRight: '5px' }}
                                            >
                                                Trước
                                            </button>
                                            {renderPagination()}
                                            <button
                                                onClick={() => handlePageChange(currentPage + 1)}
                                                disabled={currentPage === totalPages}
                                                className="btn btn-sm btn-default"
                                                style={{ marginLeft: '5px' }}
                                            >
                                                Sau
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TrinhDo;
