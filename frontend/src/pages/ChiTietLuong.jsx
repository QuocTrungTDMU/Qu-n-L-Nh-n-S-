import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import api from '../services/api'

function ChiTietLuong() {
    const { id } = useParams()
    const [loading, setLoading] = useState(true)
    const [employee, setEmployee] = useState(null)
    const [luongs, setLuongs] = useState([])

    useEffect(() => {
        fetchData()
    }, [id])

    const fetchData = async () => {
        try {
            setLoading(true)

            // Fetch employee
            const empRes = await api.get(`/nhanvien/${id}`)
            console.log('Employee data:', empRes.data)
            setEmployee(empRes.data.data || empRes.data)

            // Fetch salaries
            const luongRes = await api.get('/luong?limit=100')
            const allLuongs = luongRes.data.data || []

            // Filter by this employee
            const filtered = allLuongs.filter(l => l.nhan_vien_id?._id === id)
            console.log('Filtered luongs:', filtered)
            setLuongs(filtered)

        } catch (error) {
            console.error('Lỗi:', error)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="text-center" style={{ padding: '50px' }}>
                        <i className="fa fa-spinner fa-spin fa-3x"></i>
                    </div>
                </section>
            </div>
        )
    }

    if (!employee) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="alert alert-danger">Không tìm thấy nhân viên</div>
                </section>
            </div>
        )
    }

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Thông tin nhân viên</h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-home"></i> Tổng quan</Link></li>
                    <li><Link to="/bang-luong">Bảng lương</Link></li>
                    <li className="active">Thông tin nhân viên</li>
                </ol>
            </section>

            <section className="content">
                {/* Box thông tin nhân viên */}
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Mã nhân viên: {employee.ma_nv}</h3>
                        <div className="box-tools pull-right">
                            <button className="btn btn-box-tool" data-widget="collapse">
                                <i className="fa fa-minus"></i>
                            </button>
                            <button className="btn btn-box-tool" data-widget="remove">
                                <i className="fa fa-times"></i>
                            </button>
                        </div>
                    </div>
                    <div className="box-body">
                        <div className="row">
                            {/* Cột 1: Ảnh */}
                            <div className="col-md-2">
                                <img
                                    src={employee.hinh_anh
                                        ? `http://localhost:5000/uploads/staffs/${employee.hinh_anh}`
                                        : 'http://localhost:5000/uploads/staffs/demo-3x4.jpg'
                                    }
                                    alt={employee.ten_nv}
                                    className="img-responsive"
                                    style={{ border: '1px solid #ddd' }}
                                    onError={(e) => {
                                        e.target.src = 'http://localhost:5000/uploads/staffs/demo-3x4.jpg'
                                    }}
                                />
                            </div>

                            {/* Cột 2: Thông tin cá nhân */}
                            <div className="col-md-5">
                                <p><strong>Tên nhân viên:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.ten_nv}</strong></span></p>
                                <p><strong>Biệt danh:</strong> {employee.biet_danh || 'Không có'}</p>
                                <p><strong>Giới tính:</strong> {employee.gioi_tinh === 1 ? 'Nam' : 'Nữ'}</p>
                                <p><strong>Ngày sinh:</strong> {new Date(employee.ngay_sinh).toLocaleDateString('vi-VN')}</p>
                                <p><strong>Nơi sinh:</strong> {employee.noi_sinh}</p>
                                <p><strong>Tình trạng hôn nhân:</strong> {employee.hon_nhan_id?.ten_tinh_trang || 'Độc thân'}</p>
                                <p><strong>Số CMND:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.so_cmnd}</strong></span></p>
                                <p><strong>Ngày cấp:</strong> {employee.ngay_cap_cmnd ? new Date(employee.ngay_cap_cmnd).toLocaleDateString('vi-VN') : ''}</p>
                                <p><strong>Nơi cấp:</strong> {employee.noi_cap_cmnd}</p>
                                <p><strong>Nguyên quán:</strong> {employee.nguyen_quan}</p>
                                <p><strong>Quốc tịch:</strong> {employee.quoc_tich_id?.ten_quoc_tich || 'Việt Nam'}</p>
                                <p><strong>Dân tộc:</strong> {employee.dan_toc_id?.ten_dan_toc || 'Kinh'}</p>
                                <p><strong>Tôn giáo:</strong> {employee.ton_giao_id?.ten_ton_giao || 'Không'}</p>
                            </div>

                            {/* Cột 3: Thông tin công việc */}
                            <div className="col-md-5">
                                <p><strong>Hộ khẩu:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.ho_khau}</strong></span></p>
                                <p><strong>Tạm trú:</strong> {employee.tam_tru}</p>
                                <p><strong>Loại nhân viên:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.loai_nv_id?.ten_loai_nv}</strong></span></p>
                                <p><strong>Trình độ:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.trinh_do_id?.ten_trinh_do}</strong></span></p>
                                <p><strong>Chuyên môn:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.chuyen_mon_id?.ten_chuyen_mon}</strong></span></p>
                                <p><strong>Bằng cấp:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.bang_cap_id?.ten_bang_cap}</strong></span></p>
                                <p><strong>Phòng ban:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.phong_ban_id?.ten_phong_ban}</strong></span></p>
                                <p><strong>Chức vụ:</strong> <span style={{ color: '#D2691E' }}><strong>{employee.chuc_vu_id?.ten_chuc_vu}</strong></span></p>
                                <p><strong>Trạng thái:</strong>{' '}
                                    {employee.trang_thai === 1 ? (
                                        <span className="label label-primary">Đang làm việc</span>
                                    ) : (
                                        <span className="label label-danger">Đã nghỉ</span>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Box bảng lương */}
                <div className="box">
                    <div className="box-header">
                        <h3 className="box-title">Bảng lương nhân viên</h3>
                    </div>
                    <div className="box-body">
                        <div className="row" style={{ marginBottom: '10px' }}>
                            <div className="col-sm-6">
                                <label>
                                    Show{' '}
                                    <select className="form-control input-sm" style={{ width: '60px', display: 'inline-block' }}>
                                        <option>10</option>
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

                        <table className="table table-bordered table-striped">
                            <thead>
                                <tr style={{ background: '#3c8dbc', color: 'white' }}>
                                    <th style={{ width: '50px' }}>STT</th>
                                    <th>Mã lương</th>
                                    <th>Lương ngày</th>
                                    <th>Ngày công</th>
                                    <th>Lương tháng</th>
                                    <th>Phụ cấp</th>
                                    <th>Khoản nộp</th>
                                    <th>Tạm ứng</th>
                                    <th>Thực lãnh</th>
                                    <th>Ngày chấm</th>
                                </tr>
                            </thead>
                            <tbody>
                                {luongs.length === 0 ? (
                                    <tr>
                                        <td colSpan="10" className="text-center">Chưa có bảng lương</td>
                                    </tr>
                                ) : (
                                    luongs.map((l, i) => (
                                        <tr key={l._id}>
                                            <td>{i + 1}</td>
                                            <td>{l.ma_luong}</td>
                                            <td>0 đ</td>
                                            <td className="text-center">{l.ngay_cong}</td>
                                            <td>{l.luong_thang?.toLocaleString('vi-VN')} đ</td>
                                            <td>{l.phu_cap?.toLocaleString('vi-VN')} đ</td>
                                            <td style={{ color: 'red', fontWeight: 'bold' }}>
                                                {l.khoan_nop?.toLocaleString('vi-VN')} đ
                                            </td>
                                            <td>{l.tam_ung?.toLocaleString('vi-VN')} đ</td>
                                            <td style={{ color: '#0066CC', fontWeight: 'bold' }}>
                                                {l.thuc_lanh?.toLocaleString('vi-VN')} đ
                                            </td>
                                            <td>{new Date(l.ngay_cham).toLocaleDateString('vi-VN')}</td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>

                        <div className="row" style={{ marginTop: '10px' }}>
                            <div className="col-sm-5">
                                <div className="dataTables_info">
                                    Showing 1 to {luongs.length} of {luongs.length} entries
                                </div>
                            </div>
                            <div className="col-sm-7">
                                <div className="pull-right">
                                    <ul className="pagination" style={{ margin: 0 }}>
                                        <li className="disabled"><a>Previous</a></li>
                                        <li className="active"><a>1</a></li>
                                        <li><a>Next</a></li>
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

export default ChiTietLuong
