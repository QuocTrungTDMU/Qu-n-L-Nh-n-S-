import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { getImageUrl, handleImageError } from '../utils/imageHelper';

const Header = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = (e) => {
        e.preventDefault();
        logout();
        navigate('/login');
    };

    return (
        <header className="main-header">
            {/* Logo */}
            <Link to="/" className="logo">
                <span className="logo-mini"><b>QL</b>NS</span>
                <span className="logo-lg"><b>Quản Lý</b> Nhân Sự</span>
            </Link>

            {/* Header Navbar */}
            <nav className="navbar navbar-static-top" role="navigation">
                {/* Sidebar toggle button */}
                <a href="#" className="sidebar-toggle" data-toggle="push-menu" role="button">
                    <span className="sr-only">Toggle navigation</span>
                </a>

                <div className="navbar-custom-menu">
                    <ul className="nav navbar-nav">
                        {/* Messages Dropdown */}
                        <li className="dropdown messages-menu">
                            <a href="#" className="dropdown-toggle" data-toggle="dropdown">
                                <i className="fa fa-envelope-o"></i>
                                <span className="label label-success">0</span>
                            </a>
                        </li>

                        {/* Notifications Dropdown */}
                        <li className="dropdown notifications-menu">
                            <a href="#" className="dropdown-toggle" data-toggle="dropdown">
                                <i className="fa fa-bell-o"></i>
                                <span className="label label-warning">0</span>
                            </a>
                        </li>

                        {/* Tasks Dropdown */}
                        <li className="dropdown tasks-menu">
                            <a href="#" className="dropdown-toggle" data-toggle="dropdown">
                                <i className="fa fa-flag-o"></i>
                                <span className="label label-danger">0</span>
                            </a>
                        </li>

                        {/* User Account Dropdown */}
                        <li className="dropdown user user-menu">
                            <a href="#" className="dropdown-toggle" data-toggle="dropdown">
                                <img
                                    src={getImageUrl(user?.hinh_anh)}
                                    className="user-image"
                                    alt="User Image"
                                    onError={handleImageError}
                                />
                                <span className="hidden-xs">{user?.ten} {user?.ho}</span>
                            </a>
                            <ul className="dropdown-menu">
                                {/* User image */}
                                <li className="user-header">
                                    <img
                                        src={getImageUrl(user?.hinh_anh)}
                                        className="img-circle"
                                        alt="User Image"
                                        onError={handleImageError}
                                    />
                                    <p>
                                        {user?.ten} {user?.ho} - {user?.quyen === 1 ? 'Quản trị viên' : 'Nhân viên'}
                                        <small>Lượt truy cập: {user?.truy_cap || 0}</small>
                                    </p>
                                </li>
                                {/* Menu Footer */}
                                <li className="user-footer">
                                    <div className="pull-left">
                                        <Link to="/thong-tin-ca-nhan" className="btn btn-default btn-flat">
                                            Thông tin cá nhân
                                        </Link>
                                    </div>
                                    <div className="pull-right">
                                        <a href="#" onClick={handleLogout} className="btn btn-default btn-flat">
                                            Đăng xuất
                                        </a>
                                    </div>
                                </li>
                            </ul>
                        </li>
                    </ul>
                </div>
            </nav>
        </header>
    );
};

export default Header;
