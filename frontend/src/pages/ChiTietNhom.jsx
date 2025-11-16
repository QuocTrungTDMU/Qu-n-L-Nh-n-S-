import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

function ChiTietNhom() {
    const { id } = useParams();
    const [nhom, setNhom] = useState(null);
    const [employees, setEmployees] = useState([]);
    const [allEmployees, setAllEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 1,
    });
    const [search, setSearch] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [editData, setEditData] = useState({ ten_nhom: '', mo_ta: '' });
    const [selectedEmployee, setSelectedEmployee] = useState('');

    useEffect(() => {
        fetchNhom();
        fetchAllEmployees();
        fetchEmployees();
    }, [id, pagination.page, pagination.limit, search]);

    const fetchNhom = async () => {
        try {
            const { data } = await api.get(`/nhom/${id}`);
            setNhom(data.data);
            setEditData({
                ten_nhom: data.data.ten_nhom,
                mo_ta: data.data.mo_ta || '',
            });
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', 'Không thể tải thông tin nhóm', 'error');
        }
    };

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const { data } = await api.get(`/nhom/${id}/nhanvien`, {
                params: {
                    page: pagination.page,
                    limit: pagination.limit,
                    search: search,
                },
            });

            setEmployees(data.data);
            setPagination(data.pagination);
        } catch (error) {
            console.error('Lỗi:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchAllEmployees = async () => {
        try {
            const { data } = await api.get('/nhanvien?limit=1000');
            const activeEmployees = (data.data || []).filter((emp) => emp.trang_thai === 1);
            setAllEmployees(activeEmployees);
        } catch (error) {
            console.error('Lỗi:', error);
        }
    };

    const handleUpdateNhom = async (e) => {
        e.preventDefault();

        if (!editData.ten_nhom.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập tên nhóm', 'error');
            return;
        }

        try {
            await api.put(`/nhom/${id}`, editData);
            Swal.fire('Thành công!', 'Cập nhật nhóm thành công', 'success');
            setShowEditModal(false);
            fetchNhom();
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        }
    };

    const handleAddEmployee = async (e) => {
        e.preventDefault();

        if (!selectedEmployee) {
            Swal.fire('Lỗi!', 'Vui lòng chọn nhân viên', 'error');
            return;
        }

        try {
            await api.post(`/nhom/${id}/nhanvien`, {
                nhan_vien_id: selectedEmployee,
            });
            Swal.fire('Thành công!', 'Thêm nhân viên vào nhóm thành công', 'success');
            setShowAddModal(false);
            setSelectedEmployee('');
            fetchEmployees();
            fetchNhom();
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        }
    };

    const handleRemoveEmployee = async (employeeId, tenNV) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa',
            text: `Bạn có chắc muốn xóa nhân viên "${tenNV}" khỏi nhóm?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/nhom/${id}/nhanvien/${employeeId}`);
                Swal.fire('Đã xóa!', 'Xóa nhân viên khỏi nhóm thành công', 'success');
                fetchEmployees();
                fetchNhom();
            } catch (error) {
                console.error('Lỗi:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
            }
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('vi-VN');
    };

    const getTrangThaiLabel = (trangThai) => {
        return trangThai === 1 ? (
            <span className="label label-success">Đang làm việc</span>
        ) : (
            <span className="label label-danger">Đã nghỉ việc</span>
        );
    };

    if (!nhom) {
        return (
            <div className="content-wrapper">
                <div className="text-center" style={{ padding: '50px' }}>
                    <i className="fa fa-spinner fa-spin fa-3x"></i>
                </div>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>Quản lý nhóm</h1>
                <ol className="breadcrumb">
                    <li>
                        <Link to="/">
                            <i className="fa fa-dashboard"></i> Tổng quan
                        </Link>
                    </li>
                    <li>
                        <Link to="/danh-sach-nhom">Danh sách nhóm</Link>
                    </li>
                    <li className="active">Quản lý nhóm</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {/* Action buttons */}
                <div className="row" style={{ marginBottom: '20px' }}>
                    <div className="col-md-12">
                        <h4>Thao tác nhóm</h4>
                        <button
                            className="btn btn-default"
                            style={{ marginRight: '10px' }}
                            onClick={() => setShowEditModal(true)}
                        >
                            <i className="fa fa-edit"></i> Chỉnh sửa nhóm
                        </button>
                        <button
                            className="btn btn-default"
                            style={{ marginRight: '10px' }}
                            onClick={() => setShowAddModal(true)}
                        >
                            <i className="fa fa-plus"></i> Thêm nhân viên
                        </button>
                        <Link to="/danh-sach-nhom" className="btn btn-default">
                            <i className="fa fa-times"></i> Hủy bỏ
                        </Link>
                    </div>
                </div>

                {/* Employee table */}
                <div className="box">
                    <div className="box-header">
                        <h3 className="box-title">Nhân viên trong nhóm</h3>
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
                                                <th style={{ width: '80px' }}>Ảnh</th>
                                                <th>Tên nhân viên</th>
                                                <th>Giới tính</th>
                                                <th>Năm sinh</th>
                                                <th>Chức vụ</th>
                                                <th>Phòng ban</th>
                                                <th>Ngày thêm</th>
                                                <th>Trạng thái</th>
                                                <th style={{ width: '80px' }}>Xóa</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {employees.length > 0 ? (
                                                employees.map((emp, index) => (
                                                    <tr key={emp._id}>
                                                        <td>{(pagination.page - 1) * pagination.limit + index + 1}</td>
                                                        <td>{emp.ma_nv}</td>
                                                        <td>
                                                            <div
                                                                style={{
                                                                    width: '50px',
                                                                    height: '50px',
                                                                    display: 'inline-block',
                                                                    backgroundColor: '#f4f4f4',
                                                                    borderRadius: '4px',
                                                                    overflow: 'hidden',
                                                                }}
                                                            >
                                                                <img
                                                                    src={
                                                                        emp.hinh_anh
                                                                            ? `http://localhost:5000/uploads/${emp.hinh_anh}`
                                                                            : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect fill="%23ddd" width="50" height="50"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E?%3C/text%3E%3C/svg%3E'
                                                                    }
                                                                    alt={emp.ten_nv}
                                                                    style={{
                                                                        width: '50px',
                                                                        height: '50px',
                                                                        objectFit: 'cover',
                                                                        display: 'block',
                                                                    }}
                                                                    onError={(e) => {
                                                                        e.target.src =
                                                                            'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50"%3E%3Crect fill="%23ddd" width="50" height="50"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="20" x="50%25" y="50%25" text-anchor="middle" dy=".3em"%3E?%3C/text%3E%3C/svg%3E';
                                                                    }}
                                                                />
                                                            </div>
                                                        </td>
                                                        <td>
                                                            <Link to={`/nhan-vien/${emp._id}`} style={{ color: '#3c8dbc' }}>
                                                                {emp.ten_nv}
                                                            </Link>
                                                        </td>
                                                        <td>{emp.gioi_tinh === 0 ? 'Nam' : 'Nữ'}</td>
                                                        <td>
                                                            {emp.ngay_sinh ? new Date(emp.ngay_sinh).getFullYear() : 'N/A'}
                                                        </td>
                                                        <td>
                                                            <span style={{ color: '#d9534f' }}>
                                                                {emp.chuc_vu_id?.ten_chuc_vu || 'Chưa gán'}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span style={{ color: emp.phong_ban_id ? '#333' : '#999', fontStyle: emp.phong_ban_id ? 'normal' : 'italic' }}>
                                                                {emp.phong_ban_id?.ten_phong_ban || 'Chưa phân công'}
                                                            </span>
                                                        </td>
                                                        <td>{formatDate(emp.ngay_them)}</td>
                                                        <td>{getTrangThaiLabel(emp.trang_thai)}</td>
                                                        <td>
                                                            <button
                                                                className="btn btn-danger btn-sm"
                                                                onClick={() => handleRemoveEmployee(emp._id, emp.ten_nv)}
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
                                                        Chưa có nhân viên nào trong nhóm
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
            {showEditModal && (
                <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button
                                    type="button"
                                    className="close"
                                    onClick={() => setShowEditModal(false)}
                                >
                                    <span>&times;</span>
                                </button>
                                <h4 className="modal-title">Chỉnh sửa thông tin nhóm</h4>
                            </div>
                            <form onSubmit={handleUpdateNhom}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label>Mã nhóm:</label>
                                        <input type="text" className="form-control" value={nhom.ma_nhom} readOnly />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Tên nhóm <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={editData.ten_nhom}
                                            onChange={(e) => setEditData({ ...editData, ten_nhom: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Mô tả:</label>
                                        <textarea
                                            className="form-control"
                                            rows="4"
                                            value={editData.mo_ta}
                                            onChange={(e) => setEditData({ ...editData, mo_ta: e.target.value })}
                                        ></textarea>
                                    </div>

                                    <div className="form-group">
                                        <label>Người tạo:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={
                                                nhom.nguoi_tao_id
                                                    ? `${nhom.nguoi_tao_id.ho} ${nhom.nguoi_tao_id.ten}`
                                                    : 'Account Admin'
                                            }
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Ngày tạo:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={new Date(nhom.createdAt).toLocaleString('vi-VN')}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-default" onClick={() => setShowEditModal(false)}>
                                        Hủy
                                    </button>
                                    <button type="submit" className="btn btn-warning">
                                        <i className="fa fa-save"></i> Lưu sửa thông tin
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Employee Modal */}
            {showAddModal && (
                <div className="modal" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <button type="button" className="close" onClick={() => setShowAddModal(false)}>
                                    <span>&times;</span>
                                </button>
                                <h4 className="modal-title">Thêm nhân viên vào nhóm</h4>
                            </div>
                            <form onSubmit={handleAddEmployee}>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label>
                                            Chọn nhân viên <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            value={selectedEmployee}
                                            onChange={(e) => setSelectedEmployee(e.target.value)}
                                        >
                                            <option value="">--- Chọn nhân viên ---</option>
                                            {allEmployees.map((emp) => (
                                                <option key={emp._id} value={emp._id}>
                                                    {emp.ma_nv} - {emp.ten_nv}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-default" onClick={() => setShowAddModal(false)}>
                                        Hủy
                                    </button>
                                    <button type="submit" className="btn btn-primary">
                                        <i className="fa fa-plus"></i> Thêm nhân viên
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

export default ChiTietNhom;
