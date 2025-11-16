import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CKEditor } from '@ckeditor/ckeditor5-react';
import ClassicEditor from '@ckeditor/ckeditor5-build-classic';
import api from '../services/api';
import { showSuccess, showError, showConfirm } from '../utils/notification';
import { useAuth } from '../context/AuthContext';

const PhongBan = () => {
    const { user } = useAuth();
    const [phongbans, setPhongBans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const [submitting, setSubmitting] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        ma_phong_ban: '',
        ten_phong_ban: '',
        ghi_chu: ''
    });

    useEffect(() => {
        generateCode();
    }, []);

    useEffect(() => {
        fetchPhongBans();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm, limit, currentPage]);

    const generateCode = () => {
        const code = 'MBP' + Date.now();
        setFormData(prev => ({ ...prev, ma_phong_ban: code }));
    };

    const fetchPhongBans = async () => {
        try {
            setLoading(true);
            const response = await api.get('/phongban', {
                params: {
                    search: searchTerm,
                    limit: limit,
                    page: currentPage
                }
            });

            if (response.data.success) {
                setPhongBans(response.data.data || []);
                setTotalPages(response.data.totalPages || 1);
                setTotalRecords(response.data.total || 0);
            }
        } catch (error) {
            console.error('Error fetching phong bans:', error);
            showError('Lỗi khi tải danh sách phòng ban');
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

            await api.post('/phongban', {
                ten_phong_ban: formData.ten_phong_ban,
                ghi_chu: formData.ghi_chu
            });

            showSuccess('Tạo phòng ban thành công!');

            // Reset form
            setFormData({
                ma_phong_ban: 'MBP' + Date.now(),
                ten_phong_ban: '',
                ghi_chu: ''
            });

            // Refresh list
            fetchPhongBans();

        } catch (error) {
            console.error('Error creating phong ban:', error);
            showError(error.response?.data?.message || 'Lỗi khi tạo phòng ban');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (user.quyen !== 1) {
            showError('Bạn không có quyền xóa phòng ban!');
            return;
        }

        const result = await showConfirm({
            title: 'Xác nhận xóa',
            text: 'Bạn có thực sự muốn xóa phòng ban này?',
            confirmText: 'Xóa',
            cancelText: 'Hủy bỏ'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/phongban/${id}`);
                showSuccess('Xóa phòng ban thành công!');
                fetchPhongBans();
            } catch (error) {
                console.error('Error deleting phong ban:', error);
                showError(error.response?.data?.message || 'Lỗi khi xóa phòng ban');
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
                <h1>Phòng ban</h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/phong-ban">Phòng ban</Link></li>
                    <li className="active">Tạo phòng ban</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        {/* Create Form */}
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Tạo phòng ban</h3>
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
                                                            <i className="fa fa-plus"></i> Tạo phòng ban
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
                                <h3 className="box-title">Danh sách phòng ban</h3>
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
                                                <th>Mã Phòng</th>
                                                <th>Tên phòng</th>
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
                                            ) : phongbans.length === 0 ? (
                                                <tr>
                                                    <td colSpan="10" className="text-center">
                                                        Không có dữ liệu
                                                    </td>
                                                </tr>
                                            ) : (
                                                phongbans.map((pb, index) => (
                                                    <tr key={pb._id}>
                                                        <td>{(currentPage - 1) * limit + index + 1}</td>
                                                        <td>{pb.ma_phong_ban}</td>
                                                        <td>{pb.ten_phong_ban}</td>
                                                        <td dangerouslySetInnerHTML={{ __html: pb.ghi_chu }}></td>
                                                        <td>{pb.nguoi_tao}</td>
                                                        <td>{formatDate(pb.ngay_tao)}</td>
                                                        <td>{pb.nguoi_sua}</td>
                                                        <td>{formatDate(pb.ngay_sua)}</td>
                                                        <td>
                                                            {user && user.quyen === 1 ? (
                                                                <Link
                                                                    to={`/phong-ban/sua/${pb._id}`}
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
                                                                    onClick={() => handleDelete(pb._id)}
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
                                            Showing {phongbans.length === 0 ? 0 : (currentPage - 1) * limit + 1} to{' '}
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

export default PhongBan;
