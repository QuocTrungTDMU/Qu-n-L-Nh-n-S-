import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Swal from 'sweetalert2';

function TaoNhom() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        ma_nhom: 'GRP' + Date.now(),
        ten_nhom: '',
        mo_ta: '',
    });
    const [currentUser, setCurrentUser] = useState(null);

    useEffect(() => {
        fetchCurrentUser();
    }, []);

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
        if (!formData.ten_nhom.trim()) {
            Swal.fire('Lỗi!', 'Vui lòng nhập tên nhóm', 'error');
            return;
        }

        try {
            const { data } = await api.post('/nhom', formData);

            Swal.fire({
                icon: 'success',
                title: 'Thành công!',
                text: data.message || 'Tạo nhóm thành công',
                confirmButtonText: 'OK',
            }).then(() => {
                navigate('/danh-sach-nhom');
            });
        } catch (error) {
            console.error('Lỗi:', error);
            Swal.fire(
                'Lỗi!',
                error.response?.data?.message || 'Có lỗi xảy ra khi tạo nhóm',
                'error'
            );
        }
    };

    return (
        <div className="content-wrapper">
            {/* Content Header */}
            <section className="content-header">
                <h1>
                    Nhóm nhân viên
                    <small>Tạo nhóm mới</small>
                </h1>
                <ol className="breadcrumb">
                    <li>
                        <a href="/">
                            <i className="fa fa-dashboard"></i> Trang chủ
                        </a>
                    </li>
                    <li>Nhóm nhân viên</li>
                    <li className="active">Tạo nhóm mới</li>
                </ol>
            </section>

            {/* Main content */}
            <section className="content">
                <div className="row">
                    <div className="col-md-12">
                        <div className="box box-primary">
                            <div className="box-header with-border">
                                <h3 className="box-title">Tạo nhóm mới</h3>
                            </div>

                            <div className="box-body">
                                <form onSubmit={handleSubmit}>
                                    <div className="form-group">
                                        <label>Mã nhóm:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="ma_nhom"
                                            value={formData.ma_nhom}
                                            readOnly
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>
                                            Tên nhóm <span style={{ color: 'red' }}>*</span>:
                                        </label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Nhập tên nhóm"
                                            name="ten_nhom"
                                            value={formData.ten_nhom}
                                            onChange={handleInputChange}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Mô tả:</label>
                                        <textarea
                                            className="form-control"
                                            rows="5"
                                            placeholder="Nhập mô tả nhóm"
                                            name="mo_ta"
                                            value={formData.mo_ta}
                                            onChange={handleInputChange}
                                        ></textarea>
                                    </div>

                                    <div className="form-group">
                                        <label>Người tạo:</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={currentUser ? `${currentUser.ho} ${currentUser.ten}` : 'Account Admin'}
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
                                        <i className="fa fa-plus"></i> Tạo nhóm nhân viên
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

export default TaoNhom;
