import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import Swal from 'sweetalert2'

function TinhLuong() {
    const navigate = useNavigate()
    const [employees, setEmployees] = useState([])
    const [formData, setFormData] = useState({
        ma_luong: 'ML' + Date.now(),
        nhan_vien_id: '',
        ngay_cong: '',
        phu_cap: '0',
        tam_ung: '0',
        ngay_cham: new Date().toISOString().split('T')[0],
        ghi_chu: '',
    })
    const [currentUser, setCurrentUser] = useState(null)

    useEffect(() => {
        fetchEmployees()
        fetchCurrentUser()
    }, [])

    const fetchEmployees = async () => {
        try {
            const { data } = await api.get('/nhanvien?limit=1000')
            // Chỉ lấy nhân viên đang làm việc và có chức vụ
            const activeEmployees = (data.data || []).filter(emp => emp.trang_thai === 1)
            setEmployees(activeEmployees)
        } catch (error) {
            console.error('Lỗi:', error)
            Swal.fire('Lỗi!', 'Không thể tải danh sách nhân viên', 'error')
        }
    }

    const fetchCurrentUser = async () => {
        try {
            const { data } = await api.get('/auth/me')
            setCurrentUser(data.data)
        } catch (error) {
            console.error('Lỗi:', error)
        }
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData({ ...formData, [name]: value })
    }

    const handleCalculateAllowance = () => {
        // Tính phụ cấp tự động (có thể customize logic này)
        Swal.fire({
            title: 'Tính phụ cấp',
            html: `
        <div style="text-align: left;">
          <p>Nhập các khoản phụ cấp:</p>
          <label>Phụ cấp chức vụ:</label>
          <input type="number" id="phu_cap_chuc_vu" class="swal2-input" placeholder="0">
          <label>Xăng xe:</label>
          <input type="number" id="xang_xe" class="swal2-input" placeholder="0">
          <label>Ăn trưa:</label>
          <input type="number" id="an_trua" class="swal2-input" placeholder="0">
          <label>Khác:</label>
          <input type="number" id="khac" class="swal2-input" placeholder="0">
        </div>
      `,
            showCancelButton: true,
            confirmButtonText: 'Tính tổng',
            cancelButtonText: 'Hủy',
            preConfirm: () => {
                const pcChucVu = parseInt(document.getElementById('phu_cap_chuc_vu').value) || 0
                const xangXe = parseInt(document.getElementById('xang_xe').value) || 0
                const anTrua = parseInt(document.getElementById('an_trua').value) || 0
                const khac = parseInt(document.getElementById('khac').value) || 0
                return pcChucVu + xangXe + anTrua + khac
            }
        }).then((result) => {
            if (result.isConfirmed) {
                setFormData({ ...formData, phu_cap: result.value.toString() })
            }
        })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validate
        if (!formData.nhan_vien_id || formData.nhan_vien_id === 'chon') {
            Swal.fire('Lỗi!', 'Vui lòng chọn nhân viên', 'error')
            return
        }

        if (!formData.ngay_cong || formData.ngay_cong.trim() === '') {
            Swal.fire('Lỗi!', 'Số ngày công không được để trống', 'error')
            return
        }

        const ngayCong = parseFloat(formData.ngay_cong)
        if (isNaN(ngayCong) || ngayCong <= 0) {
            Swal.fire('Lỗi!', 'Số ngày công phải là số lớn hơn 0', 'error')
            return
        }

        if (ngayCong > 31) {
            Swal.fire('Lỗi!', 'Số ngày công không được vượt quá 31 ngày', 'error')
            return
        }

        // Phụ cấp không bắt buộc, mặc định 0
        const phuCap = parseFloat(formData.phu_cap) || 0
        if (isNaN(phuCap) || phuCap < 0) {
            Swal.fire('Lỗi!', 'Phụ cấp phải là số không âm', 'error')
            return
        }

        // Tạm ứng không bắt buộc, mặc định 0
        const tamUng = parseFloat(formData.tam_ung) || 0
        if (isNaN(tamUng) || tamUng < 0) {
            Swal.fire('Lỗi!', 'Tạm ứng phải là số không âm', 'error')
            return
        }

        try {
            Swal.fire({
                title: 'Đang tính lương...',
                allowOutsideClick: false,
                didOpen: () => Swal.showLoading(),
            })

            await api.post('/luong/calculate', formData)

            Swal.fire({
                icon: 'success',
                title: 'Thành công!',
                text: 'Tính lương thành công',
                timer: 1500,
            }).then(() => {
                navigate('/bang-luong')
            })
        } catch (error) {
            console.error('Lỗi:', error)
            const errorMsg = error.response?.data?.message || 'Có lỗi xảy ra khi tính lương'

            Swal.fire({
                icon: 'error',
                title: 'Lỗi!',
                html: errorMsg,
                confirmButtonText: 'Đóng'
            })
        }
    }

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>Tính lương</h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/bang-luong">Tính lương</Link></li>
                    <li className="active">Tính lương nhân viên</li>
                </ol>
            </section>

            <section className="content">
                <div className="row">
                    <div className="col-xs-12">
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Tính lương nhân viên</h3>
                                <div className="box-tools pull-right">
                                    <button type="button" className="btn btn-box-tool" data-widget="collapse">
                                        <i className="fa fa-minus"></i>
                                    </button>
                                    <button type="button" className="btn btn-box-tool" data-widget="remove">
                                        <i className="fa fa-remove"></i>
                                    </button>
                                </div>
                            </div>

                            <div className="box-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-12">
                                            <div className="form-group">
                                                <label>Mã lương:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="ma_luong"
                                                    value={formData.ma_luong}
                                                    readOnly
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Nhân viên:</label>
                                                <select
                                                    className="form-control"
                                                    name="nhan_vien_id"
                                                    value={formData.nhan_vien_id}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="chon">--- Chọn nhân viên ---</option>
                                                    {employees.map(emp => (
                                                        <option key={emp._id} value={emp._id}>
                                                            {emp.ma_nv} - {emp.ten_nv}
                                                        </option>
                                                    ))}
                                                </select>
                                                <small style={{ color: 'red' }}>
                                                    {formData.nhan_vien_id === 'chon' || !formData.nhan_vien_id ? 'Vui lòng chọn nhân viên' : ''}
                                                </small>
                                            </div>

                                            <div className="form-group">
                                                <label>
                                                    Số ngày công <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    placeholder="Nhập số ngày công (1-31)"
                                                    name="ngay_cong"
                                                    value={formData.ngay_cong}
                                                    onChange={handleInputChange}
                                                    min="1"
                                                    max="31"
                                                    step="1"
                                                    required
                                                />
                                                <small className="text-muted">
                                                    Nhập số ngày làm việc trong tháng (nếu &gt; 25 ngày sẽ tính lương OT x2)
                                                </small>
                                            </div>

                                            <div className="form-group">
                                                <label>Phụ cấp (VNĐ):</label>
                                                <div className="row">
                                                    <div className="col-md-4">
                                                        <input
                                                            type="number"
                                                            className="form-control"
                                                            placeholder="Nhập số tiền phụ cấp (mặc định: 0)"
                                                            name="phu_cap"
                                                            value={formData.phu_cap}
                                                            onChange={handleInputChange}
                                                            min="0"
                                                        />
                                                    </div>
                                                    <div className="col-md-8">
                                                        <button
                                                            type="button"
                                                            className="btn btn-primary btn-flat"
                                                            onClick={handleCalculateAllowance}
                                                        >
                                                            <i className="fa fa-calculator"></i> Tính phụ cấp
                                                        </button>
                                                        <small className="text-muted" style={{ marginLeft: '10px' }}>
                                                            (Tùy chọn: Phụ cấp chức vụ, xăng xe, ăn trưa,...)
                                                        </small>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label>Tạm ứng (VNĐ):</label>
                                                <input
                                                    type="number"
                                                    className="form-control"
                                                    placeholder="Nhập số tiền muốn tạm ứng (mặc định: 0)"
                                                    name="tam_ung"
                                                    value={formData.tam_ung}
                                                    onChange={handleInputChange}
                                                    min="0"
                                                    step="1000"
                                                />
                                                <small className="text-muted">
                                                    Tạm ứng tối đa 2/3 lương tháng
                                                </small>
                                            </div>

                                            <div className="form-group">
                                                <label>Ngày tính lương:</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="ngay_cham"
                                                    value={formData.ngay_cham}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Mô tả:</label>
                                                <textarea
                                                    className="form-control"
                                                    rows="5"
                                                    name="ghi_chu"
                                                    value={formData.ghi_chu}
                                                    onChange={handleInputChange}
                                                    placeholder="Nhập mô tả..."
                                                ></textarea>
                                            </div>

                                            <div className="form-group">
                                                <label>Người tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={currentUser ? `${currentUser.ho} ${currentUser.ten}` : ''}
                                                    readOnly
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>Ngày tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={new Date().toLocaleString('vi-VN')}
                                                    readOnly
                                                />
                                            </div>

                                            <button type="submit" className="btn btn-primary">
                                                <i className="fa fa-money"></i> Tính lương nhân viên
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}

export default TinhLuong
