import { createContext, useState, useContext, useEffect } from 'react';
import authService from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Kiểm tra user đã đăng nhập chưa khi load app
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
            setUser(currentUser);
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        console.log('📞 AuthContext.login called');
        const data = await authService.login(email, password);
        console.log('📥 AuthContext received data:', data);

        // Verify localStorage
        const token = localStorage.getItem('token');
        const user = localStorage.getItem('user');
        console.log('🔍 After login - Token exists:', !!token);
        console.log('🔍 After login - User exists:', !!user);

        setUser(data.data);
        return data;
    };

    const logout = () => {
        authService.logout();
        setUser(null);
    };

    const value = {
        user,
        login,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.quyen === 1,
        loading,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
