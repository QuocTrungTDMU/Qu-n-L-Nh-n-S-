import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

function DanhSachCongTac() {
    const [congTacs, setCongTacs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 1,
    });
    const [editingCongTac, setEditingCongTac] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);

    useEffect(() => {
        fetchCongTacs();
    }, [pagination.page, pagination.limit, search]);

    const fetchCongTacs = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/congtac', {
                params: {
                    page: pagination.page,
                    limit: pagination.limit,
                    search: search,
                },
            });

            setCongTacs(data.data);
            setPagination(data.pagination);
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', 'Không thể tải danh sách công tác', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, tenNV) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa',
            text: `Bạn có chắc muốn xóa công tác của nhân viên "${tenNV}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/congtac/${id}`);
                Swal.fire('Đã xóa!', 'Xóa công tác thành công', 'success');
                fetchCongTacs();
            } catch (error) {
                console.error('Lỗi:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
            }
        }
    };

    const handleEdit = (congTac) => {
        setEditingCongTac({
            ...congTac,
            ngay_bat_dau: new Date(congTac.ngay_bat_dau).toISOString().split('T')[0],
            ngay_ket_thuc: new Date(congTac.ngay_ket_thuc).toISOString().split('T')[0],
        });
        setShowEditModal(true);
    };

    const handleUpdateSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!editingCongTac.ngay_bat_dau || !editingCongTac.ngay_ket_thuc) {
            Swal.fire('Lỗi!', 'Vui lòng nhập đầy đủ ngày bắt đầu và kết thúc', 'error');
            return;
        }

        if (new Date(editingCongTac.ngay_ket_thuc) < new Date(editingCongTac.ngay_bat_dau)) {
            Swal.fire('Lỗi!', 'Ngày kết thúc phải sau ngày bắt đầu', 'error');
            return;
        }

        if (!editingCongTac.dia_diem.trim() || !editingCongTac.muc_dich.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập đầy đủ thông tin bắt buộc', 'error');
            return;
        }

        try {
            await api.put(`/congtac/${editingCongTac._id}`, {
                ngay_bat_dau: editingCongTac.ngay_bat_dau,
                ngay_ket_thuc: editingCongTac.ngay_ket_thuc,
                dia_diem: editingCongTac.dia_diem,
                muc_dich: editingCongTac.muc_dich,
                ghi_chu: editingCongTac.ghi_chu,
            });

            Swal.fire('Thành công!', 'Cập nhật công tác thành công', 'success');
            setShowEditModal(false);
            setEditingCongTac(null);
            fetchCongTacs();
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('vi-VN');
    };

    const getTrangThaiLabel = (congTac) => {
        const now = new Date();
        const endDate = new Date(congTac.ngay_ket_thuc);

        if (now > endDate) {
            return <span className="label label-danger">Đã kết thúc</span>;
        }
        return <span className="label label-success">Đang công tác</span>;
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Công tác
                    <small>Danh sách công tác</small>
                </h1>
                <ol className="breadcrumb">
                    <li>
                        <a href="/">
                            <i className="fa fa-dashboard"></i> Tổng quan
                        </a>
                    </li>
                    <li>
                        <Link to="/cong-tac">Công tác</Link>
                    </li>
                    <li className="active">Danh sách công tác</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="box">
                    <div className="box-header">
                        <h3 className="box-title">Danh sách công tác</h3>
                    </div>
                    <div className="box-body">
                        <div className="row" style={{ marginBottom: '15px' }}>
                            <div className="col-sm-6">
                                <label>
                                    Show{' '}
                                    <select
                                        className="form-control input-sm"
                                        style={{ width: '60px', display: 'inline-block' }}
                                        value={pagination.limit}
                                        onChange={(e) =>
                                            setPagination({ ...pagination, limit: parseInt(e.target.value), page: 1 })
                                        }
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
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setPagination({ ...pagination, page: 1 });
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="text-center">
                                <i className="fa fa-spinner fa-spin fa-3x"></i>
                            </div>
                        ) : (
                            <>
                                <div className="table-responsive">
                                    <table className="table table-bordered table-striped">
                                        <thead>
                                            <tr>
                                                <th style={{ width: '50px' }}>STT</th>
                                                <th>Mã nhân viên</th>
                                                <th>Tên nhân viên</th>
                                                <th>Chức vụ</th>
                                                <th>Ngày bắt đầu</th>
                                                <th>Ngày kết thúc</th>
                                                <th>Địa điểm</th>
                                                <th>Mục đích</th>
                                                <th>Trạng thái</th>
                                                <th style={{ width: '100px' }}>Sửa</th>
                                                <th style={{ width: '100px' }}>Xóa</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {congTacs.length > 0 ? (
                                                congTacs.map((ct, index) => (
                                                    <tr key={ct._id}>
                                                        <td>{(pagination.page - 1) * pagination.limit + index + 1}</td>
                                                        <td>{ct.nhan_vien_id?.ma_nv || 'N/A'}</td>
                                                        <td>
                                                            <Link
                                                                to={`/nhan-vien/${ct.nhan_vien_id?._id}`}
                                                                style={{ color: '#3c8dbc' }}
                                                            >
                                                                {ct.nhan_vien_id?.ten_nv || 'N/A'}
                                                            </Link>
                                                        </td>
                                                        <td>{ct.nhan_vien_id?.chuc_vu_id?.ten_chuc_vu || 'N/A'}</td>
                                                        <td>{formatDate(ct.ngay_bat_dau)}</td>
                                                        <td>{formatDate(ct.ngay_ket_thuc)}</td>
                                                        <td>{ct.dia_diem}</td>
                                                        <td>
                                                            <div
                                                                style={{
                                                                    maxWidth: '200px',
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                }}
                                                                title={ct.muc_dich}
                                                            >
                                                                {ct.muc_dich}
                                                            </div>
                                                        </td>
                                                        <td>{getTrangThaiLabel(ct)}</td>
                                                        <td>
                                                            <button
                                                                className="btn btn-warning btn-sm"
                                                                onClick={() => handleEdit(ct)}
                                                                title="Sửa"
                                                            >
                                                                <i className="fa fa-edit"></i>
                                                            </button>
                                                        </td>
                                                        <td>
                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() =>
                                                                    handleDelete(ct._id, ct.nhan_vien_id?.ten_nv)
                                                                }
                                                                title="Xóa"
                                                            >
                                                                <i className="fa fa-trash"></i>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="11" className="text-center">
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
                                            Showing {(pagination.page - 1) * pagination.limit + 1} to{' '}
                                            {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                                            {pagination.total} entries
                                        </div>
                                    </div>
                                    <div className="col-sm-7">
                                        <div className="dataTables_paginate paging_simple_numbers pull-right">
                                            <ul className="pagination">
                                                <li
                                                    className={`paginate_button previous ${pagination.page === 1 ? 'disabled' : ''
                                                        }`}
                                                >
                                                    <a
                                                        href="#"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            if (pagination.page > 1) {
                                                                setPagination({ ...pagination, page: pagination.page - 1 });
                                                            }
                                                        }}
                                                    >
                                                        Previous
                                                    </a>
                                                </li>
                                                {[...Array(pagination.pages)].map((_, i) => (
                                                    <li
                                                        key={i + 1}
                                                        className={`paginate_button ${pagination.page === i + 1 ? 'active' : ''
                                                            }`}
                                                    >
                                                        <a
                                                            href="#"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                setPagination({ ...pagination, page: i + 1 });
                                                            }}
                                                        >
                                                            {i + 1}
                                                        </a>
                                                    </li>
                                                ))}
                                                <li
                                                    className={`paginate_button next ${pagination.page === pagination.pages ? 'disabled' : ''
                                                        }`}
                                                >
                                                    <a
                                                        href="#"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            if (pagination.page < pagination.pages) {
                                                                setPagination({ ...pagination, page: pagination.page + 1 });
                                                            }
                                                        }}
                                                    >
                                                        Next
                                                    </a>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Edit Modal */}
            {showEditModal && editingCongTac && (
                <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => {
                                        setShowEditModal(false);
                                        setEditingCongTac(null);
                                    }}
                                >
                                    <span>&times;</span>
                                </button>
                                <h4 className="modal-title">Sửa công tác</h4>
                            </div>
                            <form onSubmit={handleUpdateSubmit}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label>Mã công tác:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editingCongTac.ma_cong_tac}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Nhân viên:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={`${editingCongTac.nhan_vien_id?.ma_nv} - ${editingCongTac.nhan_vien_id?.ten_nv}`}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Ngày bắt đầu <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={editingCongTac.ngay_bat_dau}
                                            onChange={(e) =>
                                                setEditingCongTac({ ...editingCongTac, ngay_bat_dau: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Ngày kết thúc <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            value={editingCongTac.ngay_ket_thuc}
                                            onChange={(e) =>
                                                setEditingCongTac({ ...editingCongTac, ngay_ket_thuc: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Địa điểm công tác <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editingCongTac.dia_diem}
                                            onChange={(e) =>
                                                setEditingCongTac({ ...editingCongTac, dia_diem: e.target.value })
                                            }
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Mục đích công tác <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={editingCongTac.muc_dich}
                                            onChange={(e) =>
                                                setEditingCongTac({ ...editingCongTac, muc_dich: e.target.value })
                                            }
                                        ></textarea>
                                    </div>

                                    <div className="form-group">
                                        <label>Ghi chú:</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={editingCongTac.ghi_chu}
                                            onChange={(e) =>
                                                setEditingCongTac({ ...editingCongTac, ghi_chu: e.target.value })
                                            }
                                        ></textarea>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button
                                        type="button"
                                        className="btn btn-default"
                                        onClick={() => {
                                            setShowEditModal(false);
                                            setEditingCongTac(null);
                                        }}
                                    >
                                        Hủy
                                    </button>
                                    <button type="submit" className="btn btn-warning">
                                        <i className="fa fa-save"></i> Lưu lại
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default DanhSachCongTac;
