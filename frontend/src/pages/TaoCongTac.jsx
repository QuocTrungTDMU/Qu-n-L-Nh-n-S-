import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

function TaoCongTac() {
    const navigate = useNavigate();
    const [employees, setEmployees] = useState([]);
    const [formData, setFormData] = useState({
        ma_cong_tac: 'MCT' + Date.now(),
        nhan_vien_id: '',
        ngay_bat_dau: '',
        ngay_ket_thuc: '',
        dia_diem: '',
        muc_dich: '',
        ghi_chu: '',
    });
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchEmployees();
        fetchCurrentUser();
    }, []);

    const fetchEmployees = async () => {
        try {
            const { data } = await api.get('/nhanvien?limit=1000');
            const activeEmployees = (data.data || []).filter(emp => emp.trang_thai === 1);
            setEmployees(activeEmployees);
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire('Lỗi!', 'Không thể tải danh sách nhân viên', 'error');
        }
    };

    const fetchCurrentUser = async () => {
        try {
            const { data } = await api.get('/auth/me');
            setCurrentUser(data.data);
        } catch (error) {
            console.error('Lỗi:', error);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.nhan_vien_id || formData.nhan_vien_id === 'chon') {
            Swal.fire('Lỗi!', 'Vui lòng chọn nhân viên', 'error');
            return;
        }

        if (!formData.ngay_bat_dau) {
            Swal.fire('Lỗi!', 'Vui lòng nhập ngày bắt đầu', 'error');
            return;
        }

        if (!formData.ngay_ket_thuc) {
            Swal.fire('Lỗi!', 'Vui lòng nhập ngày kết thúc', 'error');
            return;
        }

        if (new Date(formData.ngay_ket_thuc) < new Date(formData.ngay_bat_dau)) {
            Swal.fire('Lỗi!', 'Ngày kết thúc phải sau ngày bắt đầu', 'error');
            return;
        }

        if (!formData.dia_diem.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập địa điểm công tác', 'error');
            return;
        }

        if (!formData.muc_dich.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập mục đích công tác', 'error');
            return;
        }

        try {
            const { data } = await api.post('/congtac', formData);

            Swal.fire({
                icon: 'success',
                title: 'Thành công!',
                text: data.message || 'Thêm công tác thành công',
                confirmButtonText: 'OK',
            }).then(() => {
                navigate('/danh-sach-cong-tac');
            });
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire(
                'Lỗi!',
                error.response?.data?.message || 'Có lỗi xảy ra khi thêm công tác',
                'error'
            );
        }
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Công tác
                    <small>Thêm công tác</small>
                </h1>
                <ol className="breadcrumb">
                    <li>
                        <a href="/">
                            <i className="fa fa-dashboard"></i> Trang chủ
                        </a>
                    </li>
                    <li>Công tác</li>
                    <li className="active">Thêm công tác</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-md-12">
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Thêm công tác</h3>
                            </div>

                            <div className="box-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label>Mã công tác:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    name="ma_cong_tac"
                                                    value={formData.ma_cong_tac}
                                                    readOnly
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>
                                                    Chọn nhân viên <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <select
                                                    className="form-control"
                                                    name="nhan_vien_id"
                                                    value={formData.nhan_vien_id}
                                                    onChange={handleInputChange}
                                                >
                                                    <option value="chon">--- Chọn nhân viên ---</option>
                                                    {employees.map((emp) => (
                                                        <option key={emp._id} value={emp._id}>
                                                            {emp.ma_nv} - {emp.ten_nv}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="form-group">
                                                <label>
                                                    Ngày bắt đầu <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="ngay_bat_dau"
                                                    value={formData.ngay_bat_dau}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>
                                                    Ngày kết thúc <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    name="ngay_ket_thuc"
                                                    value={formData.ngay_ket_thuc}
                                                    onChange={handleInputChange}
                                                />
                                            </div>
                                        </div>

                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label>
                                                    Địa điểm công tác <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    placeholder="Vui lòng nhập địa điểm"
                                                    name="dia_diem"
                                                    value={formData.dia_diem}
                                                    onChange={handleInputChange}
                                                />
                                            </div>

                                            <div className="form-group">
                                                <label>
                                                    Mục đích công tác <span style={{ color: 'red' }}>*</span>:
                                                </label>
                                                <textarea
                                                    className="form-control"
                                                    rows="5"
                                                    placeholder="Nhập mục đích công tác"
                                                    name="muc_dich"
                                                    value={formData.muc_dich}
                                                    onChange={handleInputChange}
                                                ></textarea>
                                            </div>

                                            <div className="form-group">
                                                <label>Ghi chú:</label>
                                                <textarea
                                                    className="form-control"
                                                    rows="3"
                                                    placeholder="Ghi chú (nếu có)"
                                                    name="ghi_chu"
                                                    value={formData.ghi_chu}
                                                    onChange={handleInputChange}
                                                ></textarea>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="row">
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label>Người tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={currentUser ? `${currentUser.ho} ${currentUser.ten}` : 'Account Admin'}
                                                    readOnly
                                                />
                                            </div>
                                        </div>
                                        <div className="col-md-6">
                                            <div className="form-group">
                                                <label>Ngày tạo:</label>
                                                <input
                                                    type="text"
                                                    className="form-control"
                                                    value={new Date().toISOString().split('T')[0]}
                                                    readOnly
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary">
                                        <i className="fa fa-plus"></i> Thêm công tác
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default TaoCongTac;
