import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';

const KhenThuong = () => {
    const [activeSection, setActiveSection] = useState(null); // null, 'loai', 'them'

    // State for Loai Khen Thuong section
    const [loaiKhenThuongs, setLoaiKhenThuongs] = useState([]);
    const [loadingLoai, setLoadingLoai] = useState(false);
    const [showLoaiForm, setShowLoaiForm] = useState(true);
    const [editingLoaiId, setEditingLoaiId] = useState(null);
    const [loaiFormData, setLoaiFormData] = useState({
        ma_loai: '',
        ten_loai: '',
        mo_ta: '',
    });

    // State for Khen Thuong section
    const [khenThuongs, setKhenThuongs] = useState([]);
    const [nhanViens, setNhanViens] = useState([]);
    const [loaiOptions, setLoaiOptions] = useState([]);
    const [loadingKT, setLoadingKT] = useState(false);
    const [showKTForm, setShowKTForm] = useState(true);
    const [editingKTId, setEditingKTId] = useState(null);
    const [ktFormData, setKtFormData] = useState({
        ma_khen_thuong: '',
        so_quyet_dinh: '',
        ngay_quyet_dinh: new Date().toISOString().split('T')[0],
        ten_khen_thuong: '',
        nhan_vien_id: '',
        loai_khen_thuong_id: '',
        hinh_thuc: '',
        so_tien: '',
        mo_ta: '',
    });

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };



    useEffect(() => {
        if (activeSection === 'loai') {
            fetchLoaiKhenThuongs();
        } else if (activeSection === 'them') {
            fetchKhenThuongs();
            fetchNhanViens();
            fetchLoaiOptions();
        }
    }, [activeSection]);

    // =================LOẠI KHEN THƯỞNG FUNCTIONS=================
    const fetchLoaiKhenThuongs = async () => {
        try {
            setLoadingLoai(true);
            const response = await axios.get('http://localhost:5000/api/loai-khen-thuong?flag=1', axiosConfig);
            if (response.data.success) {
                setLoaiKhenThuongs(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching loai khen thuong:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể tải dữ liệu', 'error');
        } finally {
            setLoadingLoai(false);
        }
    };

    const resetLoaiForm = () => {
        setLoaiFormData({
            ma_loai: '',
            ten_loai: '',
            mo_ta: '',
        });
        setEditingLoaiId(null);
    };

    const handleLoaiSubmit = async (e) => {
        e.preventDefault();

        if (!loaiFormData.ten_loai.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập tên loại', 'error');
            return;
        }

        try {
            setLoadingLoai(true);

            const dataToSend = {
                ten_loai: loaiFormData.ten_loai,
                mo_ta: loaiFormData.mo_ta,
                flag: 1,
            };

            let response;
            if (editingLoaiId) {
                response = await axios.put(
                    `http://localhost:5000/api/loai-khen-thuong/${editingLoaiId}`,
                    dataToSend,
                    axiosConfig
                );
            } else {
                response = await axios.post('http://localhost:5000/api/loai-khen-thuong', dataToSend, axiosConfig);
            }

            if (response.data.success) {
                Swal.fire('Thành công!', response.data.message, 'success');
                resetLoaiForm();
                fetchLoaiKhenThuongs();
            }
        } catch (error) {
            console.error('Error saving:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoadingLoai(false);
        }
    };

    const handleLoaiEdit = (loai) => {
        setLoaiFormData({
            ma_loai: loai.ma_loai,
            ten_loai: loai.ten_loai,
            mo_ta: loai.mo_ta || '',
        });
        setEditingLoaiId(loai._id);
        setShowLoaiForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleLoaiDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Bạn có chắc chắn?',
            text: 'Bạn sẽ không thể hoàn tác hành động này!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Có, xóa nó!',
            cancelButtonText: 'Hủy',
        });

        if (result.isConfirmed) {
            try {
                setLoadingLoai(true);
                const response = await axios.delete(`http://localhost:5000/api/loai-khen-thuong/${id}`, axiosConfig);

                if (response.data.success) {
                    Swal.fire('Đã xóa!', response.data.message, 'success');
                    fetchLoaiKhenThuongs();
                    if (editingLoaiId === id) {
                        resetLoaiForm();
                    }
                }
            } catch (error) {
                console.error('Error deleting:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể xóa', 'error');
            } finally {
                setLoadingLoai(false);
            }
        }
    };

    // =================KHEN THƯỞNG FUNCTIONS=================
    const fetchKhenThuongs = async () => {
        try {
            setLoadingKT(true);
            const response = await axios.get('http://localhost:5000/api/khen-thuong', axiosConfig);
            if (response.data.success) {
                setKhenThuongs(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching khen thuong:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể tải dữ liệu', 'error');
        } finally {
            setLoadingKT(false);
        }
    };

    const fetchNhanViens = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/nhanvien', axiosConfig);
            if (response.data.success) {
                setNhanViens(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching nhan vien:', error);
        }
    };

    const fetchLoaiOptions = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/loai-khen-thuong?flag=1', axiosConfig);
            if (response.data.success) {
                setLoaiOptions(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching loai options:', error);
        }
    };

    const resetKTForm = () => {
        setKtFormData({
            ma_khen_thuong: '',
            so_quyet_dinh: '',
            ngay_quyet_dinh: new Date().toISOString().split('T')[0],
            ten_khen_thuong: '',
            nhan_vien_id: '',
            loai_khen_thuong_id: '',
            hinh_thuc: '',
            so_tien: '',
            mo_ta: '',
        });
        setEditingKTId(null);
    };

    const handleKTSubmit = async (e) => {
        e.preventDefault();

        if (
            !ktFormData.so_quyet_dinh ||
            !ktFormData.ngay_quyet_dinh ||
            !ktFormData.ten_khen_thuong ||
            !ktFormData.nhan_vien_id ||
            !ktFormData.loai_khen_thuong_id ||
            !ktFormData.so_tien
        ) {
            Swal.fire('Lỗi!', 'Vui lòng điền đầy đủ thông tin bắt buộc', 'error');
            return;
        }

        try {
            setLoadingKT(true);

            const dataToSend = {
                so_quyet_dinh: ktFormData.so_quyet_dinh,
                ngay_quyet_dinh: ktFormData.ngay_quyet_dinh,
                ten_khen_thuong: ktFormData.ten_khen_thuong,
                nhan_vien_id: ktFormData.nhan_vien_id,
                loai_khen_thuong_id: ktFormData.loai_khen_thuong_id,
                hinh_thuc: ktFormData.hinh_thuc,
                so_tien: ktFormData.so_tien,
                mo_ta: ktFormData.mo_ta,
            };

            let response;
            if (editingKTId) {
                response = await axios.put(
                    `http://localhost:5000/api/khen-thuong/${editingKTId}`,
                    dataToSend,
                    axiosConfig
                );
            } else {
                response = await axios.post('http://localhost:5000/api/khen-thuong', dataToSend, axiosConfig);
            }

            if (response.data.success) {
                Swal.fire('Thành công!', response.data.message, 'success');
                resetKTForm();
                fetchKhenThuongs();
            }
        } catch (error) {
            console.error('Error saving:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoadingKT(false);
        }
    };

    const handleKTEdit = (kt) => {
        setKtFormData({
            ma_khen_thuong: kt.ma_khen_thuong,
            so_quyet_dinh: kt.so_quyet_dinh,
            ngay_quyet_dinh: new Date(kt.ngay_quyet_dinh).toISOString().split('T')[0],
            ten_khen_thuong: kt.ten_khen_thuong,
            nhan_vien_id: kt.nhan_vien_id?._id || kt.nhan_vien_id,
            loai_khen_thuong_id: kt.loai_khen_thuong_id?._id || kt.loai_khen_thuong_id,
            hinh_thuc: kt.hinh_thuc || '',
            so_tien: kt.so_tien,
            mo_ta: kt.mo_ta || '',
        });
        setEditingKTId(kt._id);
        setShowKTForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleKTDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Bạn có chắc chắn?',
            text: 'Bạn sẽ không thể hoàn tác hành động này!',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Có, xóa nó!',
            cancelButtonText: 'Hủy',
        });

        if (result.isConfirmed) {
            try {
                setLoadingKT(true);
                const response = await axios.delete(`http://localhost:5000/api/khen-thuong/${id}`, axiosConfig);

                if (response.data.success) {
                    Swal.fire('Đã xóa!', response.data.message, 'success');
                    fetchKhenThuongs();
                    if (editingKTId === id) {
                        resetKTForm();
                    }
                }
            } catch (error) {
                console.error('Error deleting:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể xóa', 'error');
            } finally {
                setLoadingKT(false);
            }
        }
    };

    const stripHtml = (html) => {
        const tmp = document.createElement('DIV');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Khen thưởng
                    <small>Quản lý khen thưởng nhân viên</small>
                </h1>
                <ol className="breadcrumb">
                    <li>
                        <a href="#">
                            <i className="fa fa-dashboard"></i> Trang chủ
                        </a>
                    </li>
                    <li>
                        <a href="#">Khen thưởng - Kỷ luật</a>
                    </li>
                    <li className="active">Khen thưởng</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {/* Action Buttons */}
                <div className="box box-solid">
                    <div className="box-header with-border">
                        <h3 className="box-title">Thao tác chức năng</h3>
                    </div>
                    <div className="box-body">
                        <button
                            type="button"
                            className={`btn ${activeSection === 'loai' ? 'btn-primary' : 'btn-default'} btn-lg`}
                            onClick={() => setActiveSection(activeSection === 'loai' ? null : 'loai')}
                            style={{ marginRight: '10px' }}
                        >
                            <i className="fa fa-plus"></i> Loại khen thưởng
                        </button>
                        <button
                            type="button"
                            className={`btn ${activeSection === 'them' ? 'btn-success' : 'btn-default'} btn-lg`}
                            onClick={() => setActiveSection(activeSection === 'them' ? null : 'them')}
                            style={{ marginRight: '10px' }}
                        >
                            <i className="fa fa-star"></i> Thêm khen thưởng
                        </button>
                        <button
                            type="button"
                            className="btn btn-default btn-lg"
                            onClick={() => {
                                setActiveSection(null);
                                resetLoaiForm();
                                resetKTForm();
                            }}
                        >
                            <i className="fa fa-times"></i> Hủy bỏ
                        </button>
                    </div>
                </div>

                {/* LOẠI KHEN THƯỞNG SECTION */}
                {activeSection === 'loai' && (
                    <>
                        {/* Form Section */}
                        {showLoaiForm && (
                            <div className="box box-primary">
                                <div className="box-header with-border">
                                    <h3 className="box-title">
                                        {editingLoaiId ? 'Chỉnh sửa loại khen thưởng' : 'Tạo loại khen thưởng'}
                                    </h3>
                                    <div className="box-tools pull-right">
                                        <button
                                            type="button"
                                            className="btn btn-box-tool"
                                            onClick={() => {
                                                setShowLoaiForm(false);
                                                resetLoaiForm();
                                            }}
                                        >
                                            <i className="fa fa-times"></i>
                                        </button>
                                    </div>
                                </div>
                                <form onSubmit={handleLoaiSubmit}>
                                    <div className="box-body">
                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>
                                                        Mã loại <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={editingLoaiId ? loaiFormData.ma_loai : 'Tự động tạo'}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>
                                                        Tên loại <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Nhập tên loại"
                                                        value={loaiFormData.ten_loai}
                                                        onChange={(e) => setLoaiFormData({ ...loaiFormData, ten_loai: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-12">
                                                <div className="form-group">
                                                    <label>Mô tả</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="5"
                                                        placeholder="Nhập mô tả"
                                                        value={loaiFormData.mo_ta}
                                                        onChange={(e) => setLoaiFormData({ ...loaiFormData, mo_ta: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Người tạo</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={`${currentUser.ho || ''} ${currentUser.ten || ''}`}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Ngày tạo</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={new Date().toLocaleString('vi-VN')}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="box-footer">
                                        <button type="submit" className="btn btn-primary" disabled={loadingLoai}>
                                            <i className="fa fa-save"></i> {editingLoaiId ? 'Cập nhật' : 'Tạo loại khen thưởng'}
                                        </button>
                                        {editingLoaiId && (
                                            <button
                                                type="button"
                                                className="btn btn-default"
                                                onClick={resetLoaiForm}
                                                style={{ marginLeft: '10px' }}
                                            >
                                                <i className="fa fa-times"></i> Hủy bỏ
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Table Section */}
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Danh sách loại khen thưởng</h3>
                                {!showLoaiForm && (
                                    <div className="box-tools pull-right">
                                        <button
                                            type="button"
                                            className="btn btn-primary btn-sm"
                                            onClick={() => setShowLoaiForm(true)}
                                        >
                                            <i className="fa fa-plus"></i> Thêm mới
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="box-body">
                                {loadingLoai ? (
                                    <div className="text-center">
                                        <i className="fa fa-spinner fa-spin fa-2x"></i>
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-striped table-hover">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '50px' }}>STT</th>
                                                    <th>Mã loại</th>
                                                    <th>Tên loại</th>
                                                    <th>Mô tả</th>
                                                    <th>Người tạo</th>
                                                    <th>Ngày tạo</th>
                                                    <th>Người sửa</th>
                                                    <th>Ngày sửa</th>
                                                    <th style={{ width: '100px' }}>Thao tác</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {loaiKhenThuongs.length > 0 ? (
                                                    loaiKhenThuongs.map((loai, index) => (
                                                        <tr key={loai._id}>
                                                            <td>{index + 1}</td>
                                                            <td>{loai.ma_loai}</td>
                                                            <td>{loai.ten_loai}</td>
                                                            <td>
                                                                <div
                                                                    style={{
                                                                        maxWidth: '300px',
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        whiteSpace: 'nowrap',
                                                                    }}
                                                                    title={stripHtml(loai.mo_ta)}
                                                                >
                                                                    {loai.mo_ta ? stripHtml(loai.mo_ta) : '-'}
                                                                </div>
                                                            </td>
                                                            <td>{loai.nguoi_tao}</td>
                                                            <td>{new Date(loai.createdAt).toLocaleString('vi-VN')}</td>
                                                            <td>{loai.nguoi_sua}</td>
                                                            <td>{new Date(loai.updatedAt).toLocaleString('vi-VN')}</td>
                                                            <td>
                                                                <button
                                                                    className="btn btn-warning btn-xs"
                                                                    onClick={() => handleLoaiEdit(loai)}
                                                                    title="Sửa"
                                                                >
                                                                    <i className="fa fa-edit"></i>
                                                                </button>{' '}
                                                                <button
                                                                    className="btn btn-danger btn-xs"
                                                                    onClick={() => handleLoaiDelete(loai._id)}
                                                                    title="Xóa"
                                                                >
                                                                    <i className="fa fa-trash"></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="9" className="text-center">
                                                            Chưa có dữ liệu
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

                {/* THÊM KHEN THƯỞNG SECTION */}
                {activeSection === 'them' && (
                    <>
                        {/* Form Section */}
                        {showKTForm && (
                            <div className="box box-success">
                                <div className="box-header with-border">
                                    <h3 className="box-title">
                                        {editingKTId ? 'Chỉnh sửa khen thưởng' : 'Tạo khen thưởng'}
                                    </h3>
                                    <div className="box-tools pull-right">
                                        <button
                                            type="button"
                                            className="btn btn-box-tool"
                                            onClick={() => {
                                                setShowKTForm(false);
                                                resetKTForm();
                                            }}
                                        >
                                            <i className="fa fa-times"></i>
                                        </button>
                                    </div>
                                </div>
                                <form onSubmit={handleKTSubmit}>
                                    <div className="box-body">
                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Mã khen thưởng</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={editingKTId ? ktFormData.ma_khen_thuong : 'Tự động tạo'}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>
                                                        Số quyết định <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Nhập số quyết định"
                                                        value={ktFormData.so_quyet_dinh}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, so_quyet_dinh: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Ngày quyết định</label>
                                                    <input
                                                        type="date"
                                                        className="form-control"
                                                        value={ktFormData.ngay_quyet_dinh}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, ngay_quyet_dinh: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>
                                                        Tên khen thưởng <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Nhập tên khen thưởng"
                                                        value={ktFormData.ten_khen_thuong}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, ten_khen_thuong: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-4">
                                                <div className="form-group">
                                                    <label>
                                                        Chọn nhân viên <span className="text-danger">*</span>
                                                    </label>
                                                    <select
                                                        className="form-control"
                                                        value={ktFormData.nhan_vien_id}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, nhan_vien_id: e.target.value })}
                                                        required
                                                    >
                                                        <option value="">--- Chọn nhân viên ---</option>
                                                        {nhanViens.map((nv) => (
                                                            <option key={nv._id} value={nv._id}>
                                                                {nv.ma_nv} - {nv.ten_nv}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="form-group">
                                                    <label>
                                                        Loại khen thưởng <span className="text-danger">*</span>
                                                    </label>
                                                    <select
                                                        className="form-control"
                                                        value={ktFormData.loai_khen_thuong_id}
                                                        onChange={(e) =>
                                                            setKtFormData({ ...ktFormData, loai_khen_thuong_id: e.target.value })
                                                        }
                                                        required
                                                    >
                                                        <option value="">--- Chọn khen thưởng ---</option>
                                                        {loaiOptions.map((loai) => (
                                                            <option key={loai._id} value={loai._id}>
                                                                {loai.ten_loai}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </div>
                                            <div className="col-md-4">
                                                <div className="form-group">
                                                    <label>Hình thức</label>
                                                    <select
                                                        className="form-control"
                                                        value={ktFormData.hinh_thuc}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, hinh_thuc: e.target.value })}
                                                    >
                                                        <option value="">--- Chọn hình thức ---</option>
                                                        <option value="Chuyển khoản qua thẻ">Chuyển khoản qua thẻ</option>
                                                        <option value="Gửi tiền mặt">Gửi tiền mặt</option>
                                                        <option value="Cộng vào lương tháng">Cộng vào lương tháng</option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>
                                                        Số tiền thưởng <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        placeholder="Nhập số tiền thưởng"
                                                        value={ktFormData.so_tien}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, so_tien: e.target.value })}
                                                        required
                                                    />
                                                </div>
                                            </div>
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Người tạo</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={`${currentUser.ho || ''} ${currentUser.ten || ''}`}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-12">
                                                <div className="form-group">
                                                    <label>Mô tả</label>
                                                    <textarea
                                                        className="form-control"
                                                        rows="5"
                                                        placeholder="Nhập mô tả"
                                                        value={ktFormData.mo_ta}
                                                        onChange={(e) => setKtFormData({ ...ktFormData, mo_ta: e.target.value })}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="row">
                                            <div className="col-md-6">
                                                <div className="form-group">
                                                    <label>Ngày tạo</label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        value={new Date().toLocaleString('vi-VN')}
                                                        disabled
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="box-footer">
                                        <button type="submit" className="btn btn-success" disabled={loadingKT}>
                                            <i className="fa fa-save"></i> {editingKTId ? 'Cập nhật' : 'Tạo khen thưởng'}
                                        </button>
                                        {editingKTId && (
                                            <button
                                                type="button"
                                                className="btn btn-default"
                                                onClick={resetKTForm}
                                                style={{ marginLeft: '10px' }}
                                            >
                                                <i className="fa fa-times"></i> Hủy bỏ
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>
                        )}

                        {/* Table Section */}
                        <div className="box box-success">
                            <div className="box-header with-border">
                                <h3 className="box-title">Danh sách khen thưởng</h3>
                                {!showKTForm && (
                                    <div className="box-tools pull-right">
                                        <button type="button" className="btn btn-success btn-sm" onClick={() => setShowKTForm(true)}>
                                            <i className="fa fa-plus"></i> Thêm mới
                                        </button>
                                    </div>
                                )}
                            </div>
                            <div className="box-body">
                                {loadingKT ? (
                                    <div className="text-center">
                                        <i className="fa fa-spinner fa-spin fa-2x"></i>
                                    </div>
                                ) : (
                                    <div className="table-responsive">
                                        <table className="table table-bordered table-striped table-hover">
                                            <thead>
                                                <tr>
                                                    <th style={{ width: '50px' }}>STT</th>
                                                    <th>Mã khen thưởng</th>
                                                    <th>Tên khen thưởng</th>
                                                    <th>Tên nhân viên</th>
                                                    <th>Số quyết định</th>
                                                    <th>Ngày quyết định</th>
                                                    <th>Tên loại</th>
                                                    <th>Hình thức</th>
                                                    <th>Số tiền</th>
                                                    <th>Ngày khen thưởng</th>
                                                    <th style={{ width: '100px' }}>Thao tác</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {khenThuongs.length > 0 ? (
                                                    khenThuongs.map((kt, index) => (
                                                        <tr key={kt._id}>
                                                            <td>{index + 1}</td>
                                                            <td>{kt.ma_khen_thuong}</td>
                                                            <td>{kt.ten_khen_thuong}</td>
                                                            <td>{kt.ten_nhan_vien}</td>
                                                            <td>{kt.so_quyet_dinh}</td>
                                                            <td>{new Date(kt.ngay_quyet_dinh).toLocaleDateString('vi-VN')}</td>
                                                            <td>{kt.ten_loai}</td>
                                                            <td>{kt.hinh_thuc || '-'}</td>
                                                            <td style={{ color: '#00a65a', fontWeight: 'bold' }}>{formatCurrency(kt.so_tien)}</td>
                                                            <td>{new Date(kt.createdAt).toLocaleDateString('vi-VN')}</td>
                                                            <td>
                                                                <button
                                                                    className="btn btn-warning btn-xs"
                                                                    onClick={() => handleKTEdit(kt)}
                                                                    title="Sửa"
                                                                >
                                                                    <i className="fa fa-edit"></i>
                                                                </button>{' '}
                                                                <button
                                                                    className="btn btn-danger btn-xs"
                                                                    onClick={() => handleKTDelete(kt._id)}
                                                                    title="Xóa"
                                                                >
                                                                    <i className="fa fa-trash"></i>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                                ) : (
                                                    <tr>
                                                        <td colSpan="11" className="text-center">
                                                            Chưa có dữ liệu
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
};

export default KhenThuong;
