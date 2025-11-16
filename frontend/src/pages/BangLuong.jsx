import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Swal from 'sweetalert2'

function BangLuong() {
    const [luongs, setLuongs] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchLuongs()
    }, [])

    const fetchLuongs = async () => {
        try {
            setLoading(true)
            console.log('🔍 Đang gọi API /luong...')
            const { data } = await api.get('/luong?limit=100')
            console.log('✅ Response data:', data)
            console.log('📊 Số lượng luongs:', data.data?.length)
            setLuongs(data.data || [])
        } catch (error) {
            console.error('❌ Lỗi chi tiết:', error)
            console.error('Response:', error.response?.data)
            Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể tải dữ liệu', 'error')
        } finally {
            setLoading(false)
        }
    }

    const handleExportExcel = async () => {
        try {
            Swal.fire({
                title: 'Đang xuất file...',
                text: 'Vui lòng đợi',
                allowOutsideClick: false,
                didOpen: () => {
                    Swal.showLoading()
                }
            })

            const response = await api.get('/luong/export', {
                responseType: 'blob'
            })

            // Create download link
            const url = window.URL.createObjectURL(new Blob([response.data]))
            const link = document.createElement('a')
            link.href = url
            link.setAttribute('download', `Bang_Luong_${new Date().toLocaleDateString('vi-VN')}.xlsx`)
            document.body.appendChild(link)
            link.click()
            link.remove()

            Swal.fire('Thành công!', 'Đã xuất file Excel', 'success')
        } catch (error) {
            console.error('Lỗi xuất Excel:', error)
            Swal.fire('Lỗi!', 'Không thể xuất file Excel', 'error')
        }
    }

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Xác nhận xóa?',
            text: 'Bạn có chắc muốn xóa?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Xóa',
            cancelButtonText: 'Hủy',
        })

        if (result.isConfirmed) {
            try {
                await api.delete(`/luong/${id}`)
                Swal.fire('Thành công!', 'Đã xóa', 'success')
                fetchLuongs()
            } catch (error) {
                Swal.fire('Lỗi!', 'Không thể xóa', 'error')
            }
        }
    }

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Tính lương nhân viên</h1>
                <div className="pull-right" style={{ marginTop: '-35px' }}>
                    <Link to="/" className="btn btn-default">
                        <i className="fa fa-home"></i> Tổng quan
                    </Link>
                    {' '}
                    <Link to="/nhan-vien" className="btn btn-primary">
                        <i className="fa fa-list"></i> Danh sách nhân viên
                    </Link>
                    {' '}
                    <Link to="/tinh-luong" className="btn btn-success">
                        <i className="fa fa-calculator"></i> Tính lương nhân viên
                    </Link>
                </div>
            </section>

            <section className="content">
                {/* 2 box SAL và EXCEL */}
                <div className="row">
                    <div className="col-md-6">
                        <div style={{
                            background: 'linear-gradient(135deg, #f39c12 0%, #e67e22 100%)',
                            padding: '40px',
                            borderRadius: '10px',
                            color: 'white',
                            marginBottom: '20px',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                            transition: 'transform 0.3s ease'
                        }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                                <i className="fa fa-money" style={{ fontSize: '52px', marginRight: '20px' }}></i>
                                <h2 style={{ margin: 0, fontSize: '52px', fontWeight: 'bold' }}>SAL</h2>
                            </div>
                            <p style={{ margin: '15px 0', fontSize: '18px', opacity: 0.95 }}>Tính lương nhân viên</p>
                            <Link
                                to="/tinh-luong"
                                className="btn btn-light btn-lg"
                                style={{
                                    marginTop: '10px',
                                    fontWeight: 'bold',
                                    padding: '12px 30px',
                                    fontSize: '16px',
                                    borderRadius: '5px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                                    color: '#e67e22',
                                    border: '2px solid #fff',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#e67e22';
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#fff';
                                    e.currentTarget.style.color = '#e67e22';
                                }}
                            >
                                <i className="fa fa-calculator"></i> Nhấn vào để tính lương
                            </Link>
                        </div>
                    </div>

                    <div className="col-md-6">
                        <div style={{
                            background: 'linear-gradient(135deg, #27ae60 0%, #229954 100%)',
                            padding: '40px',
                            borderRadius: '10px',
                            color: 'white',
                            marginBottom: '20px',
                            boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                            transition: 'transform 0.3s ease'
                        }}
                            onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
                            onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                                <i className="fa fa-file-excel-o" style={{ fontSize: '52px', marginRight: '20px' }}></i>
                                <h2 style={{ margin: 0, fontSize: '52px', fontWeight: 'bold' }}>EXCEL</h2>
                            </div>
                            <p style={{ margin: '15px 0', fontSize: '18px', opacity: 0.95 }}>Xuất báo cáo Excel</p>
                            <button
                                className="btn btn-light btn-lg"
                                onClick={handleExportExcel}
                                style={{
                                    marginTop: '10px',
                                    fontWeight: 'bold',
                                    padding: '12px 30px',
                                    fontSize: '16px',
                                    borderRadius: '5px',
                                    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
                                    color: '#27ae60',
                                    border: '2px solid #fff',
                                    transition: 'all 0.3s ease'
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = '#27ae60';
                                    e.currentTarget.style.color = '#fff';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = '#fff';
                                    e.currentTarget.style.color = '#27ae60';
                                }}
                            >
                                <i className="fa fa-download"></i> Xuất file Excel
                            </button>
                        </div>
                    </div>
                </div>

                {/* Bảng lương */}
                <div className="box">
                    <div className="box-header">
                        <h3 className="box-title">Bảng lương</h3>
                    </div>
                    <div className="box-body">
                        <div className="row" style={{ marginBottom: '15px' }}>
                            <div className="col-sm-6">
                                <label>
                                    Show{' '}
                                    <select className="form-control input-sm" style={{ width: '60px', display: 'inline-block' }}>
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
                                        <input type="search" className="form-control input-sm" style={{ width: '150px', display: 'inline-block' }} />
                                    </label>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="text-center">
                                <i className="fa fa-spinner fa-spin fa-2x"></i>
                                <p>Đang tải dữ liệu...</p>
                            </div>
                        ) : luongs.length === 0 ? (
                            <div className="text-center">
                                <p>Không có dữ liệu</p>
                            </div>
                        ) : (
                            <table className="table table-bordered table-striped">
                                <thead>
                                    <tr>
                                        <th style={{ width: '40px' }}>STT</th>
                                        <th>Mã lương</th>
                                        <th>Tên nhân viên</th>
                                        <th>Chức vụ</th>
                                        <th>Lương tháng</th>
                                        <th>Ngày công</th>
                                        <th>Thực lãnh</th>
                                        <th>Ngày chấm</th>
                                        <th>Chi tiết</th>
                                        <th>Xóa</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {luongs.map((luong, index) => (
                                        <tr key={luong._id}>
                                            <td>{index + 1}</td>
                                            <td>{luong.ma_luong}</td>
                                            <td>{luong.nhan_vien_id?.ten_nv || 'N/A'}</td>
                                            <td>{luong.nhan_vien_id?.chuc_vu_id?.ten_chuc_vu || 'N/A'}</td>
                                            <td>{luong.luong_thang?.toLocaleString('vi-VN')}vnđ</td>
                                            <td>{luong.ngay_cong}</td>
                                            <td style={{ color: '#0066CC', fontWeight: 'bold' }}>
                                                {luong.thuc_lanh?.toLocaleString('vi-VN')}vnđ
                                            </td>
                                            <td>{new Date(luong.ngay_cham).toLocaleDateString('vi-VN')}</td>
                                            <td className="text-center">
                                                <Link
                                                    to={`/chi-tiet-luong/${luong.nhan_vien_id?._id}`}
                                                    className="btn btn-info btn-sm"
                                                >
                                                    <i className="fa fa-eye"></i>
                                                </Link>
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    onClick={() => handleDelete(luong._id)}
                                                    className="btn btn-danger btn-sm"
                                                >
                                                    <i className="fa fa-trash"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}

                        <div className="row" style={{ marginTop: '15px' }}>
                            <div className="col-sm-5">
                                <div className="dataTables_info">
                                    Showing 1 to {luongs.length} of {luongs.length} entries
                                </div>
                            </div>
                            <div className="col-sm-7">
                                <div className="pull-right">
                                    <ul className="pagination" style={{ margin: 0 }}>
                                        <li className="disabled"><a href="#">Previous</a></li>
                                        <li className="active"><a href="#">1</a></li>
                                        <li><a href="#">2</a></li>
                                        <li><a href="#">Next</a></li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default BangLuong
