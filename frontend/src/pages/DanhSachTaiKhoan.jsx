import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl, handleImageError } from '../utils/imageHelper';
import { showSuccess, showError, showConfirm } from '../utils/notification';
import { useAuth } from '../context/AuthContext';

const DanhSachTaiKhoan = () => {
    const { user } = useAuth();
    const [accounts, setAccounts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [limit, setLimit] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalAccounts, setTotalAccounts] = useState(0);

    useEffect(() => {
        fetchAccounts();
    }, [searchTerm, limit, currentPage]);

    const fetchAccounts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/taikhoan', {
                params: {
                    search: searchTerm,
                    limit: limit,
                    page: currentPage
                }
            });

            console.log('API Response:', response.data);

            if (response.data.success) {
                setAccounts(response.data.data || []);
                setTotalPages(response.data.totalPages || 1);
                setTotalAccounts(response.data.total || 0);
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
            showError('Lỗi khi tải danh sách tài khoản');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchChange = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        setCurrentPage(1);
    };

    const handleLimitChange = (e) => {
        setLimit(Number(e.target.value));
        setCurrentPage(1);
    };

    const handleDelete = async (id) => {
        // Check if trying to delete current account
        if (user && user.id === id) {
            showError('Không thể xóa tài khoản đang sử dụng!');
            return;
        }

        // Check admin permission
        if (user.quyen !== 1) {
            showError('Bạn không có quyền xóa tài khoản!');
            return;
        }

        const result = await showConfirm({
            title: 'Xác nhận xóa',
            text: 'Bạn có thực sự muốn xóa tài khoản này?',
            confirmText: 'Xóa',
            cancelText: 'Hủy bỏ'
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/taikhoan/${id}`);
                showSuccess('Xóa tài khoản thành công!');
                fetchAccounts();
            } catch (error) {
                console.error('Error deleting account:', error);
                showError(error.response?.data?.message || 'Lỗi khi xóa tài khoản');
            }
        }
    };

    const handlePageChange = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
        }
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
                    <li className="active">Danh sách tài khoản</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box">
                            <div className="box-header">
                                <h3 className="box-title">Danh sách tài khoản</h3>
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
                                                <th>Ảnh</th>
                                                <th>Họ</th>
                                                <th>Tên</th>
                                                <th>Email</th>
                                                <th>Truy cập</th>
                                                <th>Điện thoại</th>
                                                <th>Quyền hạn</th>
                                                <th>Trạng thái</th>
                                                <th>Xem</th>
                                                <th>Sửa</th>
                                                <th>Xóa</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {accounts.length === 0 ? (
                                                <tr>
                                                    <td colSpan="12" className="text-center">
                                                        Không có dữ liệu
                                                    </td>
                                                </tr>
                                            ) : (
                                                accounts.map((account, index) => (
                                                    <tr key={account._id}>
                                                        <td>{(currentPage - 1) * limit + index + 1}</td>
                                                        <td>
                                                            <img
                                                                src={getImageUrl(account.hinh_anh, 'images')}
                                                                alt={account.ten}
                                                                style={{ width: '80px', height: 'auto' }}
                                                                onError={handleImageError}
                                                            />
                                                        </td>
                                                        <td>{account.ho}</td>
                                                        <td>{account.ten}</td>
                                                        <td>{account.email}</td>
                                                        <td>{account.truy_cap?.toLocaleString()}</td>
                                                        <td>{account.so_dt}</td>
                                                        <td>
                                                            {account.quyen === 1 ? (
                                                                <span className="label label-primary">Quản trị viên</span>
                                                            ) : (
                                                                <span className="label label-info">Nhân viên</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {account.trang_thai === 1 ? (
                                                                <span className="label label-success">Đang hoạt động</span>
                                                            ) : (
                                                                <span className="label label-danger">Ngưng hoạt động</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <Link
                                                                to={`/tai-khoan/${account._id}`}
                                                                className="btn btn-info btn-flat"
                                                            >
                                                                <i className="fa fa-eye"></i>
                                                            </Link>
                                                        </td>
                                                        <td>
                                                            {user && user.quyen === 1 ? (
                                                                <Link
                                                                    to={`/tai-khoan/sua/${account._id}`}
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
                                                                    onClick={() => handleDelete(account._id)}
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
                                            Showing {accounts.length === 0 ? 0 : (currentPage - 1) * limit + 1} to{' '}
                                            {Math.min(currentPage * limit, totalAccounts)} of {totalAccounts} entries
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

export default DanhSachTaiKhoan;
