import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';

const LoaiKhenThuong = () => {
    const [loaiKhenThuongs, setLoaiKhenThuongs] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(true);
    const [editingId, setEditingId] = useState(null);

    // Form state
    const [formData, setFormData] = useState({
        ma_loai: '',
        ten_loai: '',
        mo_ta: '',
    });

    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    const axiosConfig = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // ReactQuill modules
    const modules = {
        toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            [{ color: [] }, { background: [] }],
            [{ align: [] }],
            ['link'],
            ['clean'],
        ],
    };

    const formats = [
        'header',
        'bold', 'italic', 'underline', 'strike',
        'list', 'bullet',
        'color', 'background',
        'align',
        'link'
    ];

    useEffect(() => {
        fetchLoaiKhenThuongs();
    }, []);

    const fetchLoaiKhenThuongs = async () => {
        try {
            setLoading(true);
            const response = await axios.get('http://localhost:5000/api/loai-khen-thuong?flag=1', axiosConfig);
            if (response.data.success) {
                setLoaiKhenThuongs(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching loai khen thuong:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể tải dữ liệu', 'error');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            ma_loai: '',
            ten_loai: '',
            mo_ta: '',
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.ten_loai.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập tên loại', 'error');
            return;
        }

        try {
            setLoading(true);

            const dataToSend = {
                ten_loai: formData.ten_loai,
                mo_ta: formData.mo_ta,
                flag: 1, // 1 = Khen thưởng
            };

            let response;
            if (editingId) {
                response = await axios.put(
                    `http://localhost:5000/api/loai-khen-thuong/${editingId}`,
                    dataToSend,
                    axiosConfig
                );
            } else {
                response = await axios.post(
                    'http://localhost:5000/api/loai-khen-thuong',
                    dataToSend,
                    axiosConfig
                );
            }

            if (response.data.success) {
                Swal.fire('Thành công!', response.data.message, 'success');
                resetForm();
                fetchLoaiKhenThuongs();
            }
        } catch (error) {
            console.error('Error saving:', error);
            Swal.fire('Lỗi!', error.response?.data?.message || 'Có lỗi xảy ra', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (loai) => {
        setFormData({
            ma_loai: loai.ma_loai,
            ten_loai: loai.ten_loai,
            mo_ta: loai.mo_ta || '',
        });
        setEditingId(loai._id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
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
                setLoading(true);
                const response = await axios.delete(
                    `http://localhost:5000/api/loai-khen-thuong/${id}`,
                    axiosConfig
                );

                if (response.data.success) {
                    Swal.fire('Đã xóa!', response.data.message, 'success');
                    fetchLoaiKhenThuongs();
                    if (editingId === id) {
                        resetForm();
                    }
                }
            } catch (error) {
                console.error('Error deleting:', error);
                Swal.fire('Lỗi!', error.response?.data?.message || 'Không thể xóa', 'error');
            } finally {
                setLoading(false);
            }
        }
    };

    const stripHtml = (html) => {
        const tmp = document.createElement('DIV');
        tmp.innerHTML = html;
        return tmp.textContent || tmp.innerText || '';
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Loại khen thưởng
                    <small>Quản lý loại khen thưởng</small>
                </h1>
                <ol className="breadcrumb">
                    <li>
                        <a href="#">
                            <i className="fa fa-dashboard"></i> Trang chủ
                        </a>
                    </li>
                    <li>
                        <a href="#">Khen thưởng</a>
                    </li>
                    <li className="active">Loại khen thưởng</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                {/* Form Section */}
                {showForm && (
                    <div className="box box-primary">
                        <div className="box-header with-border">
                            <h3 className="box-title">
                                {editingId ? 'Chỉnh sửa loại khen thưởng' : 'Tạo loại khen thưởng'}
                            </h3>
                            <div className="box-tools pull-right">
                                <button
                                    type="button"
                                    className="btn btn-box-tool"
                                    onClick={() => {
                                        setShowForm(false);
                                        resetForm();
                                    }}
                                >
                                    <i className="fa fa-times"></i>
                                </button>
                            </div>
                        </div>
                        <form onSubmit={handleSubmit}>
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
                                                value={editingId ? formData.ma_loai : 'Tự động tạo'}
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
                                                value={formData.ten_loai}
                                                onChange={(e) => setFormData({ ...formData, ten_loai: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="row">
                                    <div className="col-md-12">
                                        <div className="form-group">
                                            <label>Mô tả</label>
                                            <ReactQuill
                                                theme="snow"
                                                value={formData.mo_ta}
                                                onChange={(value) => setFormData({ ...formData, mo_ta: value })}
                                                modules={modules}
                                                formats={formats}
                                                style={{ height: '200px', marginBottom: '50px' }}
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
                                <button type="submit" className="btn btn-primary" disabled={loading}>
                                    <i className="fa fa-save"></i> {editingId ? 'Cập nhật' : 'Tạo loại khen thưởng'}
                                </button>
                                {editingId && (
                                    <button
                                        type="button"
                                        className="btn btn-default"
                                        onClick={resetForm}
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
                        {!showForm && (
                            <div className="box-tools pull-right">
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => setShowForm(true)}
                                >
                                    <i className="fa fa-plus"></i> Thêm mới
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="box-body">
                        {loading ? (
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
                                                            onClick={() => handleEdit(loai)}
                                                            title="Sửa"
                                                        >
                                                            <i className="fa fa-edit"></i>
                                                        </button>
                                                        {' '}
                                                        <button
                                                            className="btn btn-danger btn-xs"
                                                            onClick={() => handleDelete(loai._id)}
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
            </section>
        </div>
    );
};

export default LoaiKhenThuong;
