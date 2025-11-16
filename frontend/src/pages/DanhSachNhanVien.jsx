import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, handleImageError } from '../utils/imageHelper';
import { showSuccess, showError, showConfirm, showWarning } from '../utils/notification';

const DanhSachNhanVien = () => {
    const { user, isAdmin } = useAuth();
    const [nhanviens, setNhanviens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [limit, setLimit] = useState(10);
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState(null);
    const [deleteId, setDeleteId] = useState(null);

    useEffect(() => {
        fetchNhanViens();
    }, [page, limit]);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            if (page === 1) {
                fetchNhanViens();
            } else {
                setPage(1);
            }
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const fetchNhanViens = async () => {
        try {
            setLoading(true);
            console.log('Fetching employees with params:', { search, page, limit });
            const response = await api.get('/nhanvien', {
                params: { search, page, limit }
            });
            console.log('Employees response:', response.data);
            setNhanviens(response.data.data);
            setPagination(response.data.pagination);
        } catch (error) {
            console.error('Error fetching employees:', error);
            console.error('Error details:', error.response?.data);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!isAdmin) {
            showError('Bạn không có quyền thực hiện chức năng này');
            return;
        }

        const result = await showConfirm({
            title: 'Xác nhận xóa',
            text: 'Bạn có chắc chắn muốn xóa nhân viên này?',
            confirmText: 'Xóa',
            cancelText: 'Hủy'
        });

        if (!result.isConfirmed) {
            return;
        }

        try {
            await api.delete(`/nhanvien/${deleteId}`);
            // Close modal (using jQuery)
            window.$('#deleteModal').modal('hide');
            fetchNhanViens();
            showSuccess('Xóa nhân viên thành công!');
        } catch (error) {
            console.error('Error deleting employee:', error);
            showError(error.response?.data?.message || 'Lỗi khi xóa nhân viên');
        }
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    };

    const exportToExcel = () => {
        try {
            if (nhanviens.length === 0) {
                Swal.fire('Thông báo', 'Không có dữ liệu để xuất', 'warning');
                return;
            }

            // Chuẩn bị dữ liệu cho Excel
            const excelData = nhanviens.map((nv, index) => ({
                'STT': (page - 1) * limit + index + 1,
                'Mã nhân viên': nv.ma_nv || '',
                'Tên nhân viên': nv.ten_nv || '',
                'Giới tính': nv.gioi_tinh === 1 ? 'Nam' : 'Nữ',
                'Ngày sinh': formatDate(nv.ngay_sinh),
                'Nơi sinh': nv.noi_sinh || '',
                'Số CMND': nv.so_cmnd || '',
                'Tình trạng': nv.trang_thai === 1 ? 'Đang làm việc' : 'Đã nghỉ việc'
            }));

            // Tạo worksheet
            const ws = XLSX.utils.json_to_sheet(excelData);

            // Định dạng độ rộng cột
            const wscols = [
                { wch: 5 },  // STT
                { wch: 15 }, // Mã nhân viên
                { wch: 25 }, // Tên nhân viên
                { wch: 10 }, // Giới tính
                { wch: 12 }, // Ngày sinh
                { wch: 20 }, // Nơi sinh
                { wch: 15 }, // Số CMND
                { wch: 15 }  // Tình trạng
            ];
            ws['!cols'] = wscols;

            // Tạo workbook
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Danh sách nhân viên');

            // Xuất file
            const now = new Date();
            const fileName = `Danh_sach_nhan_vien_${now.getDate()}-${now.getMonth() + 1}-${now.getFullYear()}.xlsx`;
            XLSX.writeFile(wb, fileName);

            Swal.fire('Thành công!', `Đã xuất ${nhanviens.length} nhân viên ra file Excel`, 'success');
        } catch (error) {
            console.error('Export error:', error);
            Swal.fire('Lỗi!', 'Không thể xuất file Excel: ' + error.message, 'error');
        }
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Nhân viên
                    <small>Danh sách</small>
                </h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li className="active">Danh sách nhân viên</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {/* Action Boxes */}
                <div className="row">
                    {isAdmin && (
                        <div className="col-md-2 col-sm-6 col-xs-12">
                            <Link to="/nhan-vien/them">
                                <div className="small-box bg-aqua">
                                    <div className="inner">
                                        <h4>Thêm nhân viên</h4>
                                        <p>&nbsp;</p>
                                    </div>
                                    <div className="icon">
                                        <i className="fa fa-plus"></i>
                                    </div>
                                    <span className="small-box-footer">Thêm <i className="fa fa-arrow-circle-right"></i></span>
                                </div>
                            </Link>
                        </div>
                    )}

                    <div className="col-md-2 col-sm-6 col-xs-12">
                        <a href="#" onClick={(e) => { e.preventDefault(); exportToExcel(); }}>
                            <div className="small-box bg-green">
                                <div className="inner">
                                    <h4>Xuất Excel</h4>
                                    <p>&nbsp;</p>
                                </div>
                                <div className="icon">
                                    <i className="fa fa-file-excel-o"></i>
                                </div>
                                <span className="small-box-footer">Xuất <i className="fa fa-arrow-circle-right"></i></span>
                            </div>
                        </a>
                    </div>
                </div>

                {/* Employee Table */}
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box">
                            <div className="box-header">
                                <h3 className="box-title">Danh sách nhân viên</h3>
                            </div>

                            <div className="box-body">
                                {/* DataTable Controls */}
                                <div className="row">
                                    <div className="col-sm-6">
                                        <div className="dataTables_length">
                                            <label>
                                                Hiển thị{' '}
                                                <select
                                                    className="form-control input-sm"
                                                    style={{ width: '60px', display: 'inline-block' }}
                                                    value={limit}
                                                    onChange={(e) => { setLimit(Number(e.target.value)); setPage(1); }}
                                                >
                                                    <option value="10">10</option>
                                                    <option value="25">25</option>
                                                    <option value="50">50</option>
                                                    <option value="100">100</option>
                                                </select>
                                                {' '}mục
                                            </label>
                                        </div>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="dataTables_filter" style={{ textAlign: 'right' }}>
                                            <label>
                                                Tìm kiếm:{' '}
                                                <input
                                                    type="search"
                                                    className="form-control input-sm"
                                                    style={{ width: '200px', display: 'inline-block' }}
                                                    placeholder="Nhập từ khóa..."
                                                    value={search}
                                                    onChange={(e) => setSearch(e.target.value)}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                {/* Table */}
                                <div className="table-responsive" style={{ marginTop: '10px' }}>
                                    {loading ? (
                                        <div className="text-center" style={{ padding: '50px' }}>
                                            <i className="fa fa-spinner fa-spin fa-3x"></i>
                                            <p>Đang tải dữ liệu...</p>
                                        </div>
                                    ) : (
                                        <table className="table table-bordered table-hover">
                                            <thead>
                                                <tr style={{ backgroundColor: '#f4f4f4' }}>
                                                    <th style={{ width: '50px', textAlign: 'center' }}>STT</th>
                                                    <th style={{ width: '100px' }}>Mã nhân viên</th>
                                                    <th style={{ width: '100px', textAlign: 'center' }}>Ảnh</th>
                                                    <th>Tên nhân viên</th>
                                                    <th style={{ width: '80px', textAlign: 'center' }}>Giới tính</th>
                                                    <th style={{ width: '120px' }}>Ngày sinh</th>
                                                    <th style={{ width: '200px' }}>Nơi sinh</th>
                                                    <th style={{ width: '120px' }}>Số CMND</th>
                                                    <th style={{ width: '120px', textAlign: 'center' }}>Tình trạng</th>
                                                    {isAdmin && (
                                                        <>
                                                            <th style={{ width: '60px', textAlign: 'center' }}>Xem</th>
                                                            <th style={{ width: '60px', textAlign: 'center' }}>Sửa</th>
                                                            <th style={{ width: '60px', textAlign: 'center' }}>Xóa</th>
                                                        </>
                                                    )}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {nhanviens.length === 0 ? (
                                                    <tr>
                                                        <td colSpan={isAdmin ? 12 : 9} className="text-center">
                                                            Không có dữ liệu
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    nhanviens.map((nv, index) => (
                                                        <tr key={nv._id}>
                                                            <td style={{ textAlign: 'center' }}>
                                                                {(page - 1) * limit + index + 1}
                                                            </td>
                                                            <td>{nv.ma_nv}</td>
                                                            <td style={{ textAlign: 'center' }}>
                                                                <img
                                                                    src={getImageUrl(nv.hinh_anh, 'staffs')}
                                                                    alt={nv.ten_nv}
                                                                    style={{ width: '80px', height: 'auto' }}
                                                                    onError={handleImageError}
                                                                />
                                                            </td>
                                                            <td><b>{nv.ten_nv}</b></td>
                                                            <td style={{ textAlign: 'center' }}>
                                                                {nv.gioi_tinh === 1 ? 'Nam' : 'Nữ'}
                                                            </td>
                                                            <td>{formatDate(nv.ngay_sinh)}</td>
                                                            <td>{nv.noi_sinh || ''}</td>
                                                            <td>{nv.so_cmnd || ''}</td>
                                                            <td style={{ textAlign: 'center' }}>
                                                                {nv.trang_thai === 1 ? (
                                                                    <span className="badge bg-blue">Đang làm việc</span>
                                                                ) : (
                                                                    <span className="badge bg-red">Đã nghỉ việc</span>
                                                                )}
                                                            </td>
                                                            {isAdmin && (
                                                                <>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <Link
                                                                            to={`/nhan-vien/${nv._id}`}
                                                                            className="btn btn-primary btn-xs"
                                                                        >
                                                                            <i className="fa fa-eye"></i>
                                                                        </Link>
                                                                    </td>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <Link
                                                                            to={`/nhan-vien/sua/${nv._id}`}
                                                                            className="btn btn-warning btn-xs"
                                                                        >
                                                                            <i className="fa fa-edit"></i>
                                                                        </Link>
                                                                    </td>
                                                                    <td style={{ textAlign: 'center' }}>
                                                                        <button
                                                                            onClick={() => setDeleteId(nv._id)}
                                                                            className="btn btn-danger btn-xs"
                                                                            data-toggle="modal"
                                                                            data-target="#deleteModal"
                                                                        >
                                                                            <i className="fa fa-trash"></i>
                                                                        </button>
                                                                    </td>
                                                                </>
                                                            )}
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    )}
                                </div>

                                {/* Pagination Info & Controls */}
                                {pagination && (
                                    <div className="row">
                                        <div className="col-sm-5">
                                            <div className="dataTables_info">
                                                Hiển thị {(page - 1) * limit + 1} đến {Math.min(page * limit, pagination.total)} trong tổng số {pagination.total} mục
                                            </div>
                                        </div>
                                        <div className="col-sm-7">
                                            <div className="dataTables_paginate paging_simple_numbers" style={{ float: 'right' }}>
                                                <ul className="pagination">
                                                    <li className={`paginate_button previous ${page === 1 ? 'disabled' : ''}`}>
                                                        <a
                                                            href="#"
                                                            onClick={(e) => { e.preventDefault(); if (page > 1) setPage(page - 1); }}
                                                        >
                                                            Trước
                                                        </a>
                                                    </li>

                                                    {[...Array(pagination.pages)].map((_, i) => (
                                                        <li key={i + 1} className={`paginate_button ${page === i + 1 ? 'active' : ''}`}>
                                                            <a
                                                                href="#"
                                                                onClick={(e) => { e.preventDefault(); setPage(i + 1); }}
                                                            >
                                                                {i + 1}
                                                            </a>
                                                        </li>
                                                    ))}

                                                    <li className={`paginate_button next ${page === pagination.pages ? 'disabled' : ''}`}>
                                                        <a
                                                            href="#"
                                                            onClick={(e) => { e.preventDefault(); if (page < pagination.pages) setPage(page + 1); }}
                                                        >
                                                            Sau
                                                        </a>
                                                    </li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Delete Modal */}
            <div className="modal fade" id="deleteModal" tabIndex="-1" role="dialog">
                <div className="modal-dialog" role="document">
                    <div className="modal-content">
                        <div className="modal-header">
                            <button type="button" className="close" data-dismiss="modal" aria-label="Close">
                                <span aria-hidden="true">&times;</span>
                            </button>
                            <h4 className="modal-title">Thông báo</h4>
                        </div>
                        <div className="modal-body">
                            <p>Bạn có thực sự muốn xóa nhân viên này?</p>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-default" data-dismiss="modal">Hủy bỏ</button>
                            <button type="button" className="btn btn-danger" onClick={handleDelete}>Xóa</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DanhSachNhanVien;
