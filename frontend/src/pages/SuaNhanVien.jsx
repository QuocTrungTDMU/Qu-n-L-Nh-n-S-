import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { getImageUrl } from '../utils/imageHelper';
import { showSuccess, showError, showLoading, closeLoading } from '../utils/notification';

const SuaNhanVien = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form data
    const [formData, setFormData] = useState({
        ma_nv: '',
        ten_nv: '',
        biet_danh: '',
        gioi_tinh: 1,
        ngay_sinh: '',
        noi_sinh: '',
        hon_nhan_id: '',
        so_cmnd: '',
        ngay_cap_cmnd: '',
        noi_cap_cmnd: '',
        nguyen_quan: '',
        ho_khau: '',
        tam_tru: '',
        quoc_tich_id: '',
        ton_giao_id: '',
        dan_toc_id: '',
        loai_nv_id: '',
        bang_cap_id: '',
        trinh_do_id: '',
        chuyen_mon_id: '',
        phong_ban_id: '',
        chuc_vu_id: '',
        trang_thai: 1,
        hinh_anh: ''
    });

    // Dropdown options
    const [options, setOptions] = useState({
        phongBans: [],
        chucVus: [],
        trinhDos: [],
        chuyenMons: [],
        bangCaps: [],
        loaiNVs: [],
        honNhans: [],
        quocTichs: [],
        tonGiaos: [],
        danTocs: []
    });

    const [imagePreview, setImagePreview] = useState('');
    const [imageFile, setImageFile] = useState(null);

    useEffect(() => {
        fetchData();
    }, [id]);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Fetch employee data
            const response = await api.get(`/nhanvien/${id}`);
            const nv = response.data.data;

            console.log('Raw employee data from API:', nv);

            setFormData({
                ma_nv: nv.ma_nv || '',
                ten_nv: nv.ten_nv || '',
                biet_danh: nv.biet_danh || '',
                gioi_tinh: nv.gioi_tinh !== undefined ? nv.gioi_tinh : 1,
                ngay_sinh: nv.ngay_sinh ? new Date(nv.ngay_sinh).toISOString().split('T')[0] : '',
                noi_sinh: nv.noi_sinh || '',
                hon_nhan_id: nv.hon_nhan_id?._id || '',
                so_cmnd: nv.so_cmnd || '',
                ngay_cap_cmnd: nv.ngay_cap_cmnd ? new Date(nv.ngay_cap_cmnd).toISOString().split('T')[0] : '',
                noi_cap_cmnd: nv.noi_cap_cmnd || '',
                nguyen_quan: nv.nguyen_quan || '',
                ho_khau: nv.ho_khau || '',
                tam_tru: nv.tam_tru || '',
                quoc_tich_id: nv.quoc_tich_id?._id || '',
                ton_giao_id: nv.ton_giao_id?._id || '',
                dan_toc_id: nv.dan_toc_id?._id || '',
                loai_nv_id: nv.loai_nv_id?._id || '',
                bang_cap_id: nv.bang_cap_id?._id || '',
                trinh_do_id: nv.trinh_do_id?._id || '',
                chuyen_mon_id: nv.chuyen_mon_id?._id || '',
                phong_ban_id: nv.phong_ban_id?._id || '',
                chuc_vu_id: nv.chuc_vu_id?._id || '',
                trang_thai: nv.trang_thai !== undefined ? nv.trang_thai : 1,
                hinh_anh: nv.hinh_anh || ''
            });

            setImagePreview(getImageUrl(nv.hinh_anh, 'staffs'));

            // Fetch dropdown options (parallel requests)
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
                api.get('/lookup/phongban'),
                api.get('/lookup/chucvu'),
                api.get('/lookup/trinhdo'),
                api.get('/lookup/chuyenmon'),
                api.get('/lookup/bangcap'),
                api.get('/lookup/loainv'),
                api.get('/lookup/honnhan'),
                api.get('/lookup/quoctich'),
                api.get('/lookup/tongiao'),
                api.get('/lookup/dantoc')
            ]);

            setOptions({
                phongBans: phongBanRes.data.data || [],
                chucVus: chucVuRes.data.data || [],
                trinhDos: trinhDoRes.data.data || [],
                chuyenMons: chuyenMonRes.data.data || [],
                bangCaps: bangCapRes.data.data || [],
                loaiNVs: loaiNVRes.data.data || [],
                honNhans: honNhanRes.data.data || [],
                quocTichs: quocTichRes.data.data || [],
                tonGiaos: tonGiaoRes.data.data || [],
                danTocs: danTocRes.data.data || []
            });

        } catch (error) {
            console.error('Error fetching data:', error);
            showError('Lỗi khi tải dữ liệu');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            showLoading('Đang cập nhật thông tin...');

            const submitData = new FormData();

            // Append all form fields
            Object.keys(formData).forEach(key => {
                if (formData[key] !== '' && key !== 'hinh_anh') {
                    submitData.append(key, formData[key]);
                }
            });

            // Append image if changed
            if (imageFile) {
                submitData.append('hinh_anh', imageFile);
            }

            await api.put(`/nhanvien/${id}`, submitData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            closeLoading();
            showSuccess('Cập nhật nhân viên thành công!');
            navigate('/nhan-vien');

        } catch (error) {
            console.error('Error updating employee:', error);
            closeLoading();
            showError(error.response?.data?.message || 'Lỗi khi cập nhật nhân viên');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="content-wrapper">
                <section className="content">
                    <div className="text-center" style={{ padding: '50px' }}>
                        <i className="fa fa-spinner fa-spin fa-3x"></i>
                        <p>Đang tải dữ liệu...</p>
                    </div>
                </section>
            </div>
        );
    }

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Chỉnh sửa nhân viên
                    <small>Nhiệm vụ nhập đầy vào 3 bắt buộc</small>
                </h1>
                <ol className="breadcrumb">
                    <li><Link to="/"><i className="fa fa-dashboard"></i> Tổng quan</Link></li>
                    <li><Link to="/nhan-vien">Nhân viên</Link></li>
                    <li className="active">Chỉnh sửa thông tin nhân viên</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="box box-primary">
                    <div className="box-header with-border">
                        <h3 className="box-title">Chỉnh sửa thông tin nhân viên</h3>
                        <div className="box-tools pull-right">
                            <button
                                type="button"
                                className="btn btn-box-tool"
                                onClick={() => navigate('/nhan-vien')}
                            >
                                <i className="fa fa-times"></i>
                            </button>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="box-body">
                            <div className="row">
                                {/* Left Column */}
                                <div className="col-md-6">
                                    {/* Mã nhân viên */}
                                    <div className="form-group">
                                        <label>Mã nhân viên:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ma_nv"
                                            value={formData.ma_nv}
                                            onChange={handleChange}
                                            disabled
                                        />
                                    </div>

                                    {/* Tên nhân viên */}
                                    <div className="form-group">
                                        <label>Tên nhân viên <span style={{ color: 'red' }}>*:</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ten_nv"
                                            value={formData.ten_nv}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* Biệt danh */}
                                    <div className="form-group">
                                        <label>Biệt danh:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="biet_danh"
                                            value={formData.biet_danh}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* Tình trạng hôn nhân */}
                                    <div className="form-group">
                                        <label>Tình trạng hôn nhân:</label>
                                        <select
                                            className="form-control"
                                            name="hon_nhan_id"
                                            value={formData.hon_nhan_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- Chọn tình trạng --</option>
                                            {options.honNhans.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_tinh_trang}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Số CMND */}
                                    <div className="form-group">
                                        <label>Số CMND <span style={{ color: 'red' }}>*:</span></label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="so_cmnd"
                                            value={formData.so_cmnd}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* Ngày cấp */}
                                    <div className="form-group">
                                        <label>Ngày cấp <span style={{ color: 'red' }}>*:</span></label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="ngay_cap_cmnd"
                                            value={formData.ngay_cap_cmnd}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    {/* Nơi cấp */}
                                    <div className="form-group">
                                        <label>Nơi cấp:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="noi_cap_cmnd"
                                            value={formData.noi_cap_cmnd}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* Quốc tịch */}
                                    <div className="form-group">
                                        <label>Quốc tịch <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="quoc_tich_id"
                                            value={formData.quoc_tich_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn quốc tịch --</option>
                                            {options.quocTichs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_quoc_tich}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Tôn giáo */}
                                    <div className="form-group">
                                        <label>Tôn giáo:</label>
                                        <select
                                            className="form-control"
                                            name="ton_giao_id"
                                            value={formData.ton_giao_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- Chọn tôn giáo --</option>
                                            {options.tonGiaos.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_ton_giao}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Dân tộc */}
                                    <div className="form-group">
                                        <label>Dân tộc <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="dan_toc_id"
                                            value={formData.dan_toc_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn dân tộc --</option>
                                            {options.danTocs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_dan_toc}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Loại nhân viên */}
                                    <div className="form-group">
                                        <label>Loại nhân viên <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="loai_nv_id"
                                            value={formData.loai_nv_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn loại nhân viên --</option>
                                            {options.loaiNVs.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_loai_nv}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Bằng cấp */}
                                    <div className="form-group">
                                        <label>Bằng cấp:</label>
                                        <select
                                            className="form-control"
                                            name="bang_cap_id"
                                            value={formData.bang_cap_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- Chọn bằng cấp --</option>
                                            {options.bangCaps.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_bang_cap}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* Right Column */}
                                <div className="col-md-6">
                                    {/* Ảnh 3x4 */}
                                    <div className="form-group">
                                        <label>Ảnh 3x4 (Nếu có):</label>
                                        <div className="text-center" style={{ marginBottom: '10px' }}>
                                            <img
                                                src={imagePreview}
                                                alt="Preview"
                                                style={{ width: '150px', height: 'auto', border: '1px solid #ddd', padding: '5px' }}
                                            />
                                        </div>
                                        <input
                                            type="file"
                                            className="form-control"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                        />
                                        <small className="text-muted">Chưa có lệp nhấp để chọn</small>
                                    </div>

                                    {/* Giới tính */}
                                    <div className="form-group">
                                        <label>Giới tính <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="gioi_tinh"
                                            value={formData.gioi_tinh}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value={1}>Nam</option>
                                            <option value={0}>Nữ</option>
                                        </select>
                                    </div>

                                    {/* Ngày sinh */}
                                    <div className="form-group">
                                        <label>Ngày sinh:</label>
                                        <input
                                            type="date"
                                            className="form-control"
                                            name="ngay_sinh"
                                            value={formData.ngay_sinh}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* Nơi sinh */}
                                    <div className="form-group">
                                        <label>Nơi sinh:</label>
                                        <textarea
                                            className="form-control"
                                            name="noi_sinh"
                                            rows="2"
                                            value={formData.noi_sinh}
                                            onChange={handleChange}
                                        ></textarea>
                                    </div>

                                    {/* Nguyên quán */}
                                    <div className="form-group">
                                        <label>Nguyên quán:</label>
                                        <textarea
                                            className="form-control"
                                            name="nguyen_quan"
                                            rows="2"
                                            value={formData.nguyen_quan}
                                            onChange={handleChange}
                                        ></textarea>
                                    </div>

                                    {/* Hộ khẩu */}
                                    <div className="form-group">
                                        <label>Hộ khẩu <span style={{ color: 'red' }}>*:</span></label>
                                        <textarea
                                            className="form-control"
                                            name="ho_khau"
                                            rows="2"
                                            value={formData.ho_khau}
                                            onChange={handleChange}
                                            required
                                        ></textarea>
                                    </div>

                                    {/* Tạm trú */}
                                    <div className="form-group">
                                        <label>Tạm trú:</label>
                                        <textarea
                                            className="form-control"
                                            name="tam_tru"
                                            rows="2"
                                            value={formData.tam_tru}
                                            onChange={handleChange}
                                        ></textarea>
                                    </div>

                                    {/* Phòng ban */}
                                    <div className="form-group">
                                        <label>Phòng ban <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="phong_ban_id"
                                            value={formData.phong_ban_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn phòng ban --</option>
                                            {options.phongBans.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_phong_ban}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Chức vụ */}
                                    <div className="form-group">
                                        <label>Chức vụ <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="chuc_vu_id"
                                            value={formData.chuc_vu_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn chức vụ --</option>
                                            {options.chucVus.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_chuc_vu}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Trình độ */}
                                    <div className="form-group">
                                        <label>Trình độ <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="trinh_do_id"
                                            value={formData.trinh_do_id}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">-- Chọn trình độ --</option>
                                            {options.trinhDos.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_trinh_do}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Chuyên môn */}
                                    <div className="form-group">
                                        <label>Chuyên môn:</label>
                                        <select
                                            className="form-control"
                                            name="chuyen_mon_id"
                                            value={formData.chuyen_mon_id}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- Chọn chuyên môn --</option>
                                            {options.chuyenMons.map(item => (
                                                <option key={item._id} value={item._id}>
                                                    {item.ten_chuyen_mon}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Trạng thái */}
                                    <div className="form-group">
                                        <label>Trạng thái <span style={{ color: 'red' }}>*:</span></label>
                                        <select
                                            className="form-control"
                                            name="trang_thai"
                                            value={formData.trang_thai}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value={1}>Đang làm việc</option>
                                            <option value={0}>Đã nghỉ việc</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="box-footer">
                            <Link to="/nhan-vien" className="btn btn-default">
                                <i className="fa fa-arrow-left"></i> Hủy bỏ
                            </Link>
                            <button
                                type="submit"
                                className="btn btn-warning pull-right"
                                disabled={submitting}
                            >
                                {submitting ? (
                                    <>
                                        <i className="fa fa-spinner fa-spin"></i> Đang lưu...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa fa-save"></i> Lưu lại thông tin
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </section>
        </div>
    );
};

export default SuaNhanVien;
