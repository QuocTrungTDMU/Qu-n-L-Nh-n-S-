import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Swal from 'sweetalert2';

const ThemNhanVien = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        ma_nv: '',
        ten_nv: '',
        biet_danh: '',
        gioi_tinh: '',
        ngay_sinh: '',
        noi_sinh: '',
        hon_nhan_id: '',
        so_cmnd: '',
        noi_cap_cmnd: '',
        ngay_cap_cmnd: '',
        nguyen_quan: '',
        quoc_tich_id: '',
        ton_giao_id: '',
        dan_toc_id: '',
        ho_khau: '',
        tam_tru: '',
        loai_nv_id: '',
        trinh_do_id: '',
        chuyen_mon_id: '',
        bang_cap_id: '',
        phong_ban_id: '',
        chuc_vu_id: '',
        trang_thai: 1
    });

    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    // Dropdown data
    const [phongBans, setPhongBans] = useState([]);
    const [chucVus, setChucVus] = useState([]);
    const [trinhDos, setTrinhDos] = useState([]);
    const [chuyenMons, setChuyenMons] = useState([]);
    const [bangCaps, setBangCaps] = useState([]);
    const [loaiNVs, setLoaiNVs] = useState([]);
    const [honNhans, setHonNhans] = useState([]);
    const [quocTichs, setQuocTichs] = useState([]);
    const [tonGiaos, setTonGiaos] = useState([]);
    const [danTocs, setDanTocs] = useState([]);

    useEffect(() => {
        checkAuth();
        generateMaNV();
        fetchAllLookupData();
    }, []);

    const checkAuth = () => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/dang-nhap');
            return;
        }

        const userData = JSON.parse(localStorage.getItem('user'));
        setUser(userData);
        setIsAdmin(userData?.quyen === 1);
    };

    const generateMaNV = () => {
        const ma = 'MNV' + Date.now();
        setFormData(prev => ({ ...prev, ma_nv: ma }));
    };

    const fetchAllLookupData = async () => {
        try {
            const token = localStorage.getItem('token');
            const config = { headers: { Authorization: `Bearer ${token}` } };

            // Fetch all lookup data in parallel
            const [
                phongBanRes,
                chucVuRes,
                trinhDoRes,
                chuyenMonRes,
                bangCapRes,
                loaiNVRes,
                honNhanRes,
                quocTichRes,
                tonGiaoRes,
                danTocRes
            ] = await Promise.all([
                axios.get('http://localhost:5000/api/phongban', config),
                axios.get('http://localhost:5000/api/chucvu', config),
                axios.get('http://localhost:5000/api/trinhdo', config),
                axios.get('http://localhost:5000/api/chuyenmon', config),
                axios.get('http://localhost:5000/api/bangcap', config),
                axios.get('http://localhost:5000/api/loainhanvien', config),
                axios.get('http://localhost:5000/api/lookup/honnhan', config),
                axios.get('http://localhost:5000/api/lookup/quoctich', config),
                axios.get('http://localhost:5000/api/lookup/tongiao', config),
                axios.get('http://localhost:5000/api/lookup/dantoc', config)
            ]);

            setPhongBans(phongBanRes.data.data || []);
            setChucVus(chucVuRes.data.data || []);
            setTrinhDos(trinhDoRes.data.data || []);
            setChuyenMons(chuyenMonRes.data.data || []);
            setBangCaps(bangCapRes.data.data || []);
            setLoaiNVs(loaiNVRes.data.data || []);
            setHonNhans(honNhanRes.data.data || []);
            setQuocTichs(quocTichRes.data.data || []);
            setTonGiaos(tonGiaoRes.data.data || []);
            setDanTocs(danTocRes.data.data || []);
        } catch (error) {
            console.error('Error fetching lookup data:', error);
            showError('Lỗi khi tải dữ liệu dropdown');
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (max 5MB)
            if (file.size > 5000000) {
                showError('Kích thước ảnh không được vượt quá 5MB');
                return;
            }

            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'];
            if (!validTypes.includes(file.type)) {
                showError('Chỉ chấp nhận file ảnh định dạng JPG, JPEG, PNG, GIF');
                return;
            }

            setImageFile(file);

            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const showLoading = () => {
        Swal.fire({
            title: 'Đang xử lý...',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });
    };

    const showSuccess = (message) => {
        Swal.fire({
            icon: 'success',
            title: 'Thành công!',
            text: message,
            confirmButtonColor: '#3085d6'
        });
    };

    const showError = (message) => {
        Swal.fire({
            icon: 'error',
            title: 'Lỗi!',
            text: message,
            confirmButtonColor: '#d33'
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        if (!formData.ten_nv.trim()) {
            showError('Vui lòng nhập tên nhân viên');
            return;
        }
        if (!formData.so_cmnd.trim()) {
            showError('Vui lòng nhập số CMND');
            return;
        }
        if (!formData.noi_cap_cmnd.trim()) {
            showError('Vui lòng nhập nơi cấp CMND');
            return;
        }
        if (!formData.ho_khau.trim()) {
            showError('Vui lòng nhập hộ khẩu');
            return;
        }
        if (!formData.gioi_tinh) {
            showError('Vui lòng chọn giới tính');
            return;
        }
        if (!formData.hon_nhan_id) {
            showError('Vui lòng chọn tình trạng hôn nhân');
            return;
        }
        if (!formData.quoc_tich_id) {
            showError('Vui lòng chọn quốc tịch');
            return;
        }
        if (!formData.dan_toc_id) {
            showError('Vui lòng chọn dân tộc');
            return;
        }
        if (!formData.loai_nv_id) {
            showError('Vui lòng chọn loại nhân viên');
            return;
        }
        if (!formData.phong_ban_id) {
            showError('Vui lòng chọn phòng ban');
            return;
        }
        if (!formData.chuc_vu_id) {
            showError('Vui lòng chọn chức vụ');
            return;
        }
        if (!formData.trinh_do_id) {
            showError('Vui lòng chọn trình độ');
            return;
        }

        showLoading();

        try {
            const token = localStorage.getItem('token');

            // Create FormData for file upload
            const submitData = new FormData();
            Object.keys(formData).forEach(key => {
                if (formData[key]) {
                    submitData.append(key, formData[key]);
                }
            });

            if (imageFile) {
                submitData.append('hinh_anh', imageFile);
            }

            const response = await axios.post(
                'http://localhost:5000/api/nhanvien',
                submitData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data'
                    }
                }
            );

            if (response.data.success) {
                showSuccess('Thêm nhân viên thành công');
                setTimeout(() => {
                    navigate('/nhan-vien');
                }, 1500);
            }
        } catch (error) {
            console.error('Error creating employee:', error);
            showError(error.response?.data?.message || 'Có lỗi xảy ra khi thêm nhân viên');
        }
    };

    return (
        <div className="content-wrapper">
            <section className="content-header">
                <h1>
                    Thêm mới nhân viên
                    <small>Nhập đầy đủ thông tin nhân viên</small>
                </h1>
            </section>

            <section className="content">
                <form onSubmit={handleSubmit}>
                    <div className="box box-primary">
                        <div className="box-header with-border">
                            <h3 className="box-title">Thông tin cá nhân</h3>
                        </div>
                        <div className="box-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Mã nhân viên:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={formData.ma_nv}
                                            readOnly
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Tên nhân viên <span className="text-danger">*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ten_nv"
                                            value={formData.ten_nv}
                                            onChange={handleInputChange}
                                            placeholder="Nhập tên nhân viên"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Biệt danh:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="biet_danh"
                                            value={formData.biet_danh}
                                            onChange={handleInputChange}
                                            placeholder="Nhập biệt danh"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Giới tính <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="gioi_tinh"
                                            value={formData.gioi_tinh}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn giới tính ---</option>
                                            <option value="1">Nam</option>
                                            <option value="0">Nữ</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Ngày sinh:</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="ngay_sinh"
                                            value={formData.ngay_sinh}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Nơi sinh:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="noi_sinh"
                                            value={formData.noi_sinh}
                                            onChange={handleInputChange}
                                            placeholder="Nhập nơi sinh"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Tình trạng hôn nhân <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="hon_nhan_id"
                                            value={formData.hon_nhan_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn tình trạng hôn nhân ---</option>
                                            {honNhans.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_tinh_trang}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Số CMND <span className="text-danger">*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="so_cmnd"
                                            value={formData.so_cmnd}
                                            onChange={handleInputChange}
                                            placeholder="Nhập số CMND"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Ngày cấp <span className="text-danger">*</span>:</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="ngay_cap_cmnd"
                                            value={formData.ngay_cap_cmnd}
                                            onChange={handleInputChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Nơi cấp <span className="text-danger">*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="noi_cap_cmnd"
                                            value={formData.noi_cap_cmnd}
                                            onChange={handleInputChange}
                                            placeholder="Nhập nơi cấp"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Quốc tịch <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="quoc_tich_id"
                                            value={formData.quoc_tich_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn quốc tịch ---</option>
                                            {quocTichs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_quoc_tich}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Tôn giáo:</label>
                                        <select
                                            className="form-control"
                                            name="ton_giao_id"
                                            value={formData.ton_giao_id}
                                            onChange={handleInputChange}
                                        >
                                            <option value="">Không</option>
                                            {tonGiaos.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_ton_giao}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Dân tộc <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="dan_toc_id"
                                            value={formData.dan_toc_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn dân tộc ---</option>
                                            {danTocs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_dan_toc}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Loại nhân viên <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="loai_nv_id"
                                            value={formData.loai_nv_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn loại nhân viên ---</option>
                                            {loaiNVs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_loai_nv}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Bằng cấp:</label>
                                        <select
                                            className="form-control"
                                            name="bang_cap_id"
                                            value={formData.bang_cap_id}
                                            onChange={handleInputChange}
                                        >
                                            <option value="">Không</option>
                                            {bangCaps.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_bang_cap}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Trạng thái <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="trang_thai"
                                            value={formData.trang_thai}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="1">Đang làm việc</option>
                                            <option value="0">Đã nghỉ việc</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-8">
                                    <div className="form-group">
                                        <label>
                                            Ảnh 3x4 (Nếu có):
                                        </label>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        {imagePreview && (
                                            <div className="mt-2">
                                                <img
                                                    src={imagePreview}
                                                    alt="Preview"
                                                    style={{ maxWidth: '150px', maxHeight: '200px' }}
                                                />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Địa chỉ */}
                    <div className="box box-info">
                        <div className="box-header with-border">
                            <h3 className="box-title">Địa chỉ</h3>
                        </div>
                        <div className="box-body">
                            <div className="row">
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Nguyên quán:</label>
                                        <textarea
                                            className="form-control"
                                            name="nguyen_quan"
                                            value={formData.nguyen_quan}
                                            onChange={handleInputChange}
                                            rows="3"
                                            placeholder="Nhập nguyên quán"
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>
                                            Hộ khẩu <span className="text-danger">*</span>:
                                        </label>
                                        <textarea
                                            className="form-control"
                                            name="ho_khau"
                                            value={formData.ho_khau}
                                            onChange={handleInputChange}
                                            rows="3"
                                            placeholder="Nhập hộ khẩu"
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="col-md-4">
                                    <div className="form-group">
                                        <label>Tạm trú:</label>
                                        <textarea
                                            className="form-control"
                                            name="tam_tru"
                                            value={formData.tam_tru}
                                            onChange={handleInputChange}
                                            rows="3"
                                            placeholder="Nhập tạm trú"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Công tác */}
                    <div className="box box-success">
                        <div className="box-header with-border">
                            <h3 className="box-title">Thông tin công tác</h3>
                        </div>
                        <div className="box-body">
                            <div className="row">
                                <div className="col-md-3">
                                    <div className="form-group">
                                        <label>
                                            Phòng ban <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="phong_ban_id"
                                            value={formData.phong_ban_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn phòng ban ---</option>
                                            {phongBans.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_phong_ban}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="form-group">
                                        <label>
                                            Chức vụ <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="chuc_vu_id"
                                            value={formData.chuc_vu_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn chức vụ ---</option>
                                            {chucVus.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_chuc_vu}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="form-group">
                                        <label>
                                            Trình độ <span className="text-danger">*</span>:
                                        </label>
                                        <select
                                            className="form-control"
                                            name="trinh_do_id"
                                            value={formData.trinh_do_id}
                                            onChange={handleInputChange}
                                            required
                                        >
                                            <option value="">--- Chọn trình độ ---</option>
                                            {trinhDos.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_trinh_do}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="col-md-3">
                                    <div className="form-group">
                                        <label>Chuyên môn:</label>
                                        <select
                                            className="form-control"
                                            name="chuyen_mon_id"
                                            value={formData.chuyen_mon_id}
                                            onChange={handleInputChange}
                                        >
                                            <option value="">Không</option>
                                            {chuyenMons.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_chuyen_mon}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="box-footer">
                            <button type="submit" className="btn btn-primary">
                                <i className="fa fa-save"></i> Thêm mới nhân viên
                            </button>
                            <button
                                type="button"
                                className="btn btn-default"
                                onClick={() => navigate('/nhan-vien')}
                                style={{ marginLeft: '10px' }}
                            >
                                <i className="fa fa-times"></i> Hủy
                            </button>
                        </div>
                    </div>
                </form>
            </section>
        </div>
    );
};

export default ThemNhanVien;
