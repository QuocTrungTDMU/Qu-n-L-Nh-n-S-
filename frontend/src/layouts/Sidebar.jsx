import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getImageUrl, handleImageError } from '../utils/imageHelper';

const Sidebar = () => {
    const { user, isAdmin } = useAuth();
    const location = useLocation();

    const isActive = (path) => {
        return location.pathname === path ? 'active' : '';
    };

    return (
        <aside className="main-sidebar">


            {/* Sidebar */}
            <section className="sidebar">
                {/* Sidebar user panel */}
                <div className="user-panel">
                    <div className="pull-left image">
                        <img
                            src={getImageUrl(user?.hinh_anh)}
                            className="img-circle"
                            alt="User Image"
                            onError={handleImageError}
                        />
                    </div>
                    <div className="pull-left info">
                        <p>{user?.ten} {user?.ho}</p>
                        <a href="#">
                            <i className="fa fa-circle text-success"></i> {user?.quyen === 1 ? 'Quản trị viên' : 'Nhân viên'}
                        </a>
                    </div>
                </div>

                {/* Search form */}
                <form action="#" method="get" className="sidebar-form">
                    <div className="input-group">
                        <input type="text" name="q" className="form-control" placeholder="Tìm kiếm..." />
                        <span className="input-group-btn">
                            <button type="submit" name="search" className="btn btn-flat">
                                <i className="fa fa-search"></i>
                            </button>
                        </span>
                    </div>
                </form>

                {/* Sidebar Menu */}
                <ul className="sidebar-menu" data-widget="tree">
                    <li className="header">CƠ SỞ DỮ LIỆU</li>

                    {/* Tổng quan */}
                    <li className={`treeview ${['/', '/nhan-vien', '/tai-khoan'].some(path => location.pathname === path) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-dashboard"></i>
                            <span>Tổng quan</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/')}>
                                <Link to="/">
                                    <i className="fa fa-circle-o"></i> Thống kê
                                </Link>
                            </li>
                            <li className={isActive('/tong-quan/nhan-vien')}>
                                <Link to="/tong-quan/nhan-vien">
                                    <i className="fa fa-circle-o"></i> Danh sách nhân viên
                                </Link>
                            </li>
                            {isAdmin && (
                                <li className={isActive('/tong-quan/tai-khoan')}>
                                    <Link to="/tong-quan/tai-khoan">
                                        <i className="fa fa-circle-o"></i> Danh sách tài khoản
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </li>

                    {/* Nhân viên */}
                    <li className={`treeview ${['/nhan-vien', '/phong-ban', '/chuc-vu', '/trinh-do', '/chuyen-mon', '/bang-cap', '/loai-nhan-vien'].some(path => location.pathname.startsWith(path)) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-users"></i>
                            <span>Nhân viên</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={location.pathname === '/nhan-vien' || location.pathname.startsWith('/nhan-vien/sua') || location.pathname.match(/^\/nhan-vien\/[^/]+$/) ? 'active' : ''}>
                                <Link to="/nhan-vien">
                                    <i className="fa fa-circle-o"></i> Danh sách nhân viên
                                </Link>
                            </li>
                            <li className={isActive('/phong-ban')}>
                                <Link to="/phong-ban">
                                    <i className="fa fa-circle-o"></i> Phòng ban
                                </Link>
                            </li>
                            <li className={isActive('/chuc-vu')}>
                                <Link to="/chuc-vu">
                                    <i className="fa fa-circle-o"></i> Chức vụ
                                </Link>
                            </li>
                            <li className={isActive('/trinh-do')}>
                                <Link to="/trinh-do">
                                    <i className="fa fa-circle-o"></i> Trình độ
                                </Link>
                            </li>
                            <li className={isActive('/chuyen-mon')}>
                                <Link to="/chuyen-mon">
                                    <i className="fa fa-circle-o"></i> Chuyên môn
                                </Link>
                            </li>
                            <li className={isActive('/bang-cap')}>
                                <Link to="/bang-cap">
                                    <i className="fa fa-circle-o"></i> Bằng cấp
                                </Link>
                            </li>
                            <li className={isActive('/loai-nhan-vien')}>
                                <Link to="/loai-nhan-vien">
                                    <i className="fa fa-circle-o"></i> Loại nhân viên
                                </Link>
                            </li>
                            {isAdmin && (
                                <li className={isActive('/nhan-vien/them')}>
                                    <Link to="/nhan-vien/them">
                                        <i className="fa fa-circle-o"></i> Thêm mới nhân viên
                                    </Link>
                                </li>
                            )}
                        </ul>
                    </li>

                    {/* Quản lý lương */}
                    <li className="treeview">
                        <a href="#">
                            <i className="fa fa-money"></i>
                            <span>Quản lý lương</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/bang-luong')}>
                                <Link to="/bang-luong">
                                    <i className="fa fa-circle-o"></i> Bảng tính lương
                                </Link>
                            </li>
                            <li className={isActive('/tinh-luong')}>
                                <Link to="/tinh-luong">
                                    <i className="fa fa-circle-o"></i> Tính lương
                                </Link>
                            </li>
                        </ul>
                    </li>

                    {/* Quản lý công tác */}
                    <li className={`treeview ${['/cong-tac', '/danh-sach-cong-tac'].some(path => location.pathname.startsWith(path)) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-briefcase"></i>
                            <span>Quản lý công tác</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/cong-tac')}>
                                <Link to="/cong-tac">
                                    <i className="fa fa-circle-o"></i> Tạo công tác
                                </Link>
                            </li>
                            <li className={isActive('/danh-sach-cong-tac')}>
                                <Link to="/danh-sach-cong-tac">
                                    <i className="fa fa-circle-o"></i> Danh sách công tác
                                </Link>
                            </li>
                        </ul>
                    </li>

                    {/* Nhóm nhân viên */}
                    <li className={`treeview ${['/tao-nhom', '/danh-sach-nhom', '/chi-tiet-nhom'].some(path => location.pathname.startsWith(path)) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-object-group"></i>
                            <span>Nhóm nhân viên</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/tao-nhom')}>
                                <Link to="/tao-nhom">
                                    <i className="fa fa-circle-o"></i> Tạo nhóm
                                </Link>
                            </li>
                            <li className={isActive('/danh-sach-nhom')}>
                                <Link to="/danh-sach-nhom">
                                    <i className="fa fa-circle-o"></i> Danh sách nhóm
                                </Link>
                            </li>
                        </ul>
                    </li>

                    {/* Khen thưởng - Kỷ luật */}
                    <li className={`treeview ${['/khen-thuong', '/ky-luat'].some(path => location.pathname.startsWith(path)) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-star"></i>
                            <span>Khen thưởng - Kỷ luật</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/khen-thuong')}>
                                <Link to="/khen-thuong">
                                    <i className="fa fa-circle-o"></i> Khen thưởng
                                </Link>
                            </li>
                            <li className={isActive('/ky-luat')}>
                                <Link to="/ky-luat">
                                    <i className="fa fa-circle-o"></i> Kỷ luật
                                </Link>
                            </li>
                        </ul>
                    </li>

                    {/* Tài khoản */}
                    <li className={`treeview ${['/tai-khoan/thong-tin', '/tai-khoan/tao-moi', '/tai-khoan/danh-sach', '/tai-khoan/doi-mat-khau'].some(path => location.pathname.startsWith(path)) ? 'active' : ''}`}>
                        <a href="#">
                            <i className="fa fa-user"></i>
                            <span>Tài khoản</span>
                            <span className="pull-right-container">
                                <i className="fa fa-angle-left pull-right"></i>
                            </span>
                        </a>
                        <ul className="treeview-menu">
                            <li className={isActive('/tai-khoan/thong-tin')}>
                                <Link to="/tai-khoan/thong-tin">
                                    <i className="fa fa-circle-o"></i> Thông tin tài khoản
                                </Link>
                            </li>
                            {isAdmin && (
                                <li className={isActive('/tai-khoan/tao-moi')}>
                                    <Link to="/tai-khoan/tao-moi">
                                        <i className="fa fa-circle-o"></i> Tạo tài khoản
                                    </Link>
                                </li>
                            )}
                            {isAdmin && (
                                <li className={isActive('/tai-khoan/danh-sach')}>
                                    <Link to="/tai-khoan/danh-sach">
                                        <i className="fa fa-circle-o"></i> Danh sách tài khoản
                                    </Link>
                                </li>
                            )}
                            <li className={isActive('/tai-khoan/doi-mat-khau')}>
                                <Link to="/tai-khoan/doi-mat-khau">
                                    <i className="fa fa-circle-o"></i> Đổi mật khẩu
                                </Link>
                            </li>
                            <li>
                                <a href="#" onClick={(e) => {
                                    e.preventDefault();
                                    localStorage.removeItem('token');
                                    localStorage.removeItem('user');
                                    window.location.href = '/login';
                                }} style={{ color: '#dd4b39' }}>
                                    <i className="fa fa-circle-o"></i> Đăng xuất
                                </a>
                            </li>
                        </ul>
                    </li>
                </ul>
            </section>
            {/* /.sidebar */}
        </aside>
    );
};

export default Sidebar;
