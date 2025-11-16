import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            console.log('🔑 Attempting login...');
            const result = await login(email, password);
            console.log('✅ Login successful:', result);

            // Verify token was saved
            const savedToken = localStorage.getItem('token');
            const savedUser = localStorage.getItem('user');
            console.log('💾 Verification - Token saved:', !!savedToken);
            console.log('💾 Verification - User saved:', !!savedUser);

            if (!savedToken) {
                console.error('❌ Token was not saved to localStorage!');
                setError('Lỗi lưu phiên đăng nhập. Vui lòng thử lại.');
                setLoading(false);
                return;
            }

            console.log('🚀 Redirecting to dashboard...');
            navigate('/');
        } catch (err) {
            console.error('❌ Login error:', err);
            setError(err.response?.data?.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modern-login-page">
            <div className="login-container">
                <div className="login-header">
                    <div className="login-logo-icon">
                        <i className="fas fa-users-cog"></i>
                    </div>
                    <h1 className="login-title">
                        Quản Lý Nhân Sự
                    </h1>
                    <p className="login-subtitle">Đăng nhập để bắt đầu phiên làm việc</p>
                </div>

                <div className="login-card">
                    {error && (
                        <div className="error-alert">
                            <i className="fas fa-exclamation-circle"></i>
                            <span>{error}</span>
                            <button type="button" className="error-close" onClick={() => setError('')}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">
                                <i className="fas fa-envelope"></i>
                                Email
                            </label>
                            <div className="input-wrapper">
                                <input
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder="Nhập email của bạn"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                />
                            </div>
                        </div>

                        <div className="form-group">
                            <label htmlFor="password" className="form-label">
                                <i className="fas fa-lock"></i>
                                Mật khẩu
                            </label>
                            <div className="input-wrapper password-wrapper">
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    className="form-input"
                                    placeholder="Nhập mật khẩu của bạn"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    tabIndex="-1"
                                >
                                    <i className={`fas ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className={`submit-button ${loading ? 'loading' : ''}`}
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i>
                                    Đang đăng nhập...
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-sign-in-alt"></i>
                                    Đăng nhập
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="login-footer">
                    <p>© 2024 Hệ thống Quản lý Nhân sự</p>
                </div>
            </div>
        </div>
    );
};

export default Login;
