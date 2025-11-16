import { useState, useEffect } from 'react';
import axios from 'axios';
import * as XLSX from 'xlsx';
import Swal from 'sweetalert2';
import { getImageUrl, handleImageError } from '../utils/imageHelper';

const DanhSachNhanVienReadOnly = () => {
    const [nhanViens, setNhanViens] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    const token = localStorage.getItem('token');
    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    useEffect(() => {
        fetchNhanViens();
    }, []);

    const fetchNhanViens = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/nhanvien', axiosConfig);
            if (response.data.success) {
                setNhanViens(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching employees:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return '';
        return new Date(date).toLocaleDateString('vi-VN');
    };

    const exportToExcel = () => {
        try {
            if (filteredData.length === 0) {
                Swal.fire('Thông báo', 'Không có dữ liệu để xuất', 'warning');
                return;
            }

            // Chuẩn bị dữ liệu cho Excel
            const excelData = filteredData.map((nv, index) => ({
                'STT': index + 1,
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

            Swal.fire('Thành công!', `Đã xuất ${filteredData.length} nhân viên ra file Excel`, 'success');
        } catch (error) {
            console.error('Export error:', error);
            Swal.fire('Lỗi!', 'Không thể xuất file Excel: ' + error.message, 'error');
        }
    };

    // Filter data based on search term
    const filteredData = nhanViens.filter((nv) =>
        nv.ten_nv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        nv.ma_nv?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        nv.noi_sinh?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredData.length / itemsPerPage);

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>
                    Nhân viên
                    <small>Danh sách nhân viên</small>
                </h1>
                <ol className="breadcrumb">
                    <li><a href="/"><i className="fa fa-dashboard"></i> Tổng quan</a></li>
                    <li><a href="#">Nhân viên</a></li>
                    <li className="active">Danh sách nhân viên</li>
                </ol>
            </section>

            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box">
                            <div className="box-header">
                                <h3 className="box-title">Danh sách nhân viên</h3>
                                <div className="box-tools pull-right">
                                    <button
                                        type="button"
                                        className="btn btn-success btn-sm"
                                        onClick={exportToExcel}
                                        title="Xuất Excel"
                                    >
                                        <i className="fa fa-file-excel-o"></i> Xuất Excel
                                    </button>
                                </div>
                            </div>
                            <div className="box-body">
                                <div className="row" style={{ marginBottom: '10px' }}>
                                    <div className="col-sm-6">
                                        <label>
                                            Show{' '}
                                            <select
                                                value={itemsPerPage}
                                                onChange={(e) => {
                                                    setItemsPerPage(Number(e.target.value));
                                                    setCurrentPage(1);
                                                }}
                                                className="form-control input-sm"
                                                style={{ width: '70px', display: 'inline-block' }}
                                            >
                                                <option value={10}>10</option>
                                                <option value={25}>25</option>
                                                <option value={50}>50</option>
                                                <option value={100}>100</option>
                                            </select>{' '}
                                            entries
                                        </label>
                                    </div>
                                    <div className="col-sm-6">
                                        <div className="pull-right">
                                            <label>
                                                Search:{' '}
                                                <input
                                                    type="text"
                                                    className="form-control input-sm"
                                                    placeholder="Tìm kiếm..."
                                                    value={searchTerm}
                                                    onChange={(e) => {
                                                        setSearchTerm(e.target.value);
                                                        setCurrentPage(1);
                                                    }}
                                                    style={{ width: '200px', display: 'inline-block' }}
                                                />
                                            </label>
                                        </div>
                                    </div>
                                </div>

                                <div className="table-responsive">
                                    <table className="table table-bordered table-striped">
                                        <thead>
                                            <tr>
                                                <th>STT</th>
                                                <th>Mã nhân viên</th>
                                                <th>Ảnh</th>
                                                <th>Tên nhân viên</th>
                                                <th>Giới tính</th>
                                                <th>Ngày sinh</th>
                                                <th>Nơi sinh</th>
                                                <th>Số CMND</th>
                                                <th>Tình trạng</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {loading ? (
                                                <tr>
                                                    <td colSpan="9" className="text-center">
                                                        Đang tải dữ liệu...
                                                    </td>
                                                </tr>
                                            ) : currentItems.length === 0 ? (
                                                <tr>
                                                    <td colSpan="9" className="text-center">
                                                        Không có dữ liệu
                                                    </td>
                                                </tr>
                                            ) : (
                                                currentItems.map((nv, index) => (
                                                    <tr key={nv._id}>
                                                        <td>{indexOfFirstItem + index + 1}</td>
                                                        <td>{nv.ma_nv}</td>
                                                        <td>
                                                            <img
                                                                src={getImageUrl(nv.hinh_anh)}
                                                                alt={nv.ten_nv}
                                                                width="80"
                                                                onError={handleImageError}
                                                            />
                                                        </td>
                                                        <td>{nv.ten_nv}</td>
                                                        <td>{nv.gioi_tinh === 1 ? 'Nam' : 'Nữ'}</td>
                                                        <td>{formatDate(nv.ngay_sinh)}</td>
                                                        <td>{nv.noi_sinh}</td>
                                                        <td>{nv.so_cmnd}</td>
                                                        <td>
                                                            {nv.trang_thai === 1 ? (
                                                                <span className="label label-primary">Đang làm việc</span>
                                                            ) : (
                                                                <span className="label label-danger">Đã nghỉ việc</span>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="row">
                                    <div className="col-sm-5">
                                        <div className="dataTables_info">
                                            Showing {indexOfFirstItem + 1} to{' '}
                                            {Math.min(indexOfLastItem, filteredData.length)} of {filteredData.length}{' '}
                                            entries
                                        </div>
                                    </div>
                                    <div className="col-sm-7">
                                        <div className="dataTables_paginate paging_simple_numbers pull-right">
                                            <ul className="pagination">
                                                <li className={`paginate_button previous ${currentPage === 1 ? 'disabled' : ''}`}>
                                                    <a href="#" onClick={(e) => {
                                                        e.preventDefault();
                                                        if (currentPage > 1) setCurrentPage(currentPage - 1);
                                                    }}>
                                                        Previous
                                                    </a>
                                                </li>
                                                {[...Array(totalPages)].map((_, i) => (
                                                    <li key={i + 1} className={`paginate_button ${currentPage === i + 1 ? 'active' : ''}`}>
                                                        <a href="#" onClick={(e) => {
                                                            e.preventDefault();
                                                            setCurrentPage(i + 1);
                                                        }}>
                                                            {i + 1}
                                                        </a>
                                                    </li>
                                                ))}
                                                <li className={`paginate_button next ${currentPage === totalPages ? 'disabled' : ''}`}>
                                                    <a href="#" onClick={(e) => {
                                                        e.preventDefault();
                                                        if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                                                    }}>
                                                        Next
                                                    </a>
                                                </li>
                                            </ul>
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

export default DanhSachNhanVienReadOnly;
