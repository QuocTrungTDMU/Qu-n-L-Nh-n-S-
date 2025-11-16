import { useState, useEffect } from 'react';
import axios from 'axios';
import { getImageUrl, handleImageError } from '../utils/imageHelper';

const DanhSachTaiKhoanReadOnly = () => {
    const [taiKhoans, setTaiKhoans] = useState([]);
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
        fetchTaiKhoans();
    }, []);

    const fetchTaiKhoans = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/taikhoan', axiosConfig);
            if (response.data.success) {
                setTaiKhoans(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
        } finally {
            setLoading(false);
        }
    };

    // Filter data based on search term
    const filteredData = taiKhoans.filter((tk) =>
        tk.ho?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tk.ten?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tk.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tk.so_dt?.includes(searchTerm)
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
                    Tài khoản
                    <small>Danh sách tài khoản</small>
                </h1>
                <ol className="breadcrumb">
                    <li><a href="/"><i className="fa fa-dashboard"></i> Tổng quan</a></li>
                    <li><a href="#">Tài khoản</a></li>
                    <li className="active">Danh sách tài khoản</li>
                </ol>
            </section>

            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box">
                            <div className="box-header">
                                <h3 className="box-title">Danh sách tài khoản</h3>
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
                                                <th>Ảnh</th>
                                                <th>Họ</th>
                                                <th>Tên</th>
                                                <th>Email</th>
                                                <th>Truy cập</th>
                                                <th>Điện thoại</th>
                                                <th>Quyền hạn</th>
                                                <th>Trạng thái</th>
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
                                                currentItems.map((tk, index) => (
                                                    <tr key={tk._id}>
                                                        <td>{indexOfFirstItem + index + 1}</td>
                                                        <td>
                                                            <img
                                                                src={getImageUrl(tk.hinh_anh)}
                                                                alt={`${tk.ho} ${tk.ten}`}
                                                                width="60"
                                                                onError={handleImageError}
                                                            />
                                                        </td>
                                                        <td>{tk.ho}</td>
                                                        <td>{tk.ten}</td>
                                                        <td>{tk.email}</td>
                                                        <td>{tk.truy_cap || 0}</td>
                                                        <td>{tk.so_dt}</td>
                                                        <td>
                                                            {tk.quyen === 1 ? (
                                                                <span className="label label-info">Quản trị viên</span>
                                                            ) : (
                                                                <span className="label label-primary">Nhân viên</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            {tk.trang_thai === 1 ? (
                                                                <span className="label label-success">Đang hoạt động</span>
                                                            ) : (
                                                                <span className="label label-danger">Ngưng hoạt động</span>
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

export default DanhSachTaiKhoanReadOnly;
