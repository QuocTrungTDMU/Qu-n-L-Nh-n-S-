import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

function DanhSachNhom() {
    const [nhoms, setNhoms] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNhoms();
    }, []);

    const fetchNhoms = async () => {
        try {
            setLoading(true);
            const { data } = await api.get('/nhom');
            setNhoms(data.data || []);
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', 'Không thể tải danh sách nhóm', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id, tenNhom) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa',
            text: `Bạn có chắc muốn xóa nhóm "${tenNhom}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
        });

        if (result.isConfirmed) {
            try {
                await api.delete(`/nhom/${id}`);
                Swal.fire('Đã xóa!', 'Xóa nhóm thành công', 'success');
                fetchNhoms();
            } catch (error) {
                console.error('Lỗi:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
            }
        }
    };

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
                    <li className="active">Quản lý nhóm</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {loading ? (
                    <div className="text-center">
                        <i className="fa fa-spinner fa-spin fa-3x"></i>
                    </div>
                ) : (
                    <div className="row">
                        {nhoms.map((nhom) => (
                            <div key={nhom._id} className="col-md-3 col-sm-6 col-xs-12">
                                <div
                                    style={{
                                        background: 'linear-gradient(135deg, #17a2b8 0%, #138496 100%)',
                                        padding: '30px',
                                        borderRadius: '10px',
                                        color: 'white',
                                        marginBottom: '20px',
                                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        minHeight: '220px',
                                    }}
                                >
                                    {/* Background icon */}
                                    <i
                                        className="fa fa-users"
                                        style={{
                                            position: 'absolute',
                                            right: '20px',
                                            top: '50%',
                                            transform: 'translateY(-50%)',
                                            fontSize: '100px',
                                            opacity: '0.15',
                                        }}
                                    ></i>

                                    {/* Content */}
                                    <div style={{ position: 'relative', zIndex: 1 }}>
                                        <h2
                                            style={{
                                                margin: '0 0 15px 0',
                                                fontSize: '48px',
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {nhom.so_luong_nhan_vien || 0}
                                        </h2>
                                        <p
                                            style={{
                                                margin: '0 0 20px 0',
                                                fontSize: '16px',
                                                fontWeight: 'bold',
                                            }}
                                        >
                                            {nhom.ten_nhom}
                                        </p>

                                        <div style={{ marginTop: '15px' }}>
                                            <Link
                                                to={`/chi-tiet-nhom/${nhom._id}`}
                                                style={{
                                                    color: 'white',
                                                    textDecoration: 'none',
                                                    marginRight: '15px',
                                                    fontSize: '14px',
                                                }}
                                            >
                                                <i className="fa fa-arrow-circle-right"></i> Chi tiết nhóm
                                            </Link>
                                            <a
                                                href="#"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    handleDelete(nhom._id, nhom.ten_nhom);
                                                }}
                                                style={{
                                                    color: 'white',
                                                    textDecoration: 'none',
                                                    fontSize: '14px',
                                                }}
                                            >
                                                <i className="fa fa-trash"></i> Xóa nhóm
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}

                        {nhoms.length === 0 && (
                            <div className="col-md-12">
                                <div className="callout callout-info">
                                    <h4>
                                        <i className="icon fa fa-info"></i> Thông báo
                                    </h4>
                                    <p>Chưa có nhóm nào. Hãy tạo nhóm mới!</p>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

export default DanhSachNhom;
