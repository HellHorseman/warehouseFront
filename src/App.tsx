import { useEffect, useRef } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import LoginPage from './pages/LoginPage';
import UnitsPage from './pages/UnitsPage';
import ScanPage from './pages/ScanPage';
import InvoicesPage from './pages/InvoicesPage';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/MainLayout';
import InvoiceDetailPage from './pages/InvoiceDetailPage';
import UsersPage from './pages/UsersPage';
import BoxesPage from './pages/BoxesPage';
import { useAuthStore } from './store/authStore';

// 1. Компонент для отслеживания бездействия
const IdleTimer = () => {
    const logout = useAuthStore((state) => state.logout);
    const navigate = useNavigate();
    const timeoutRef = useRef<number | null>(null);

    useEffect(() => {
        const IDLE_TIMEOUT = 30 * 60 * 1000; // 30 минут

        const resetTimer = () => {
            if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
            timeoutRef.current = window.setTimeout(() => {
                if (useAuthStore.getState().token) {
                    logout();
                    message.warning('Сессия истекла из-за бездействия. Войдите снова.');
                    navigate('/login');
                }
            }, IDLE_TIMEOUT);
        };

        window.addEventListener('mousemove', resetTimer);
        window.addEventListener('keydown', resetTimer);
        window.addEventListener('click', resetTimer);
        window.addEventListener('scroll', resetTimer);
        window.addEventListener('touchstart', resetTimer);
        resetTimer();

        return () => {
            if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
            window.removeEventListener('mousemove', resetTimer);
            window.removeEventListener('keydown', resetTimer);
            window.removeEventListener('click', resetTimer);
            window.removeEventListener('scroll', resetTimer);
            window.removeEventListener('touchstart', resetTimer);
        };
    }, [logout, navigate]);

    return null; // Этот компонент ничего не рендерит
};

// 2. Защита роутов по роли
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
    const getRole = useAuthStore((state) => state.getRole);
    return getRole() === 'ADMIN' ? <>{children}</> : <Navigate to="/scan" replace />;
};

function App() {
    return (
        <>
            <IdleTimer /> {/* <-- Таймер работает на всех страницах */}
            <Routes>
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<MainLayout />}>
                        <Route path="/units" element={<UnitsPage />} />
                        <Route path="/scan" element={<ScanPage />} />
                        <Route path="/invoices" element={<InvoicesPage />} />
                        <Route path="/" element={<Navigate to="/scan" replace />} />
                        <Route path="/invoices/:id" element={<InvoiceDetailPage />} />
                        <Route path="/users" element={
                            <AdminRoute>
                                <UsersPage />
                            </AdminRoute>
                        } />
                        <Route path="/boxes" element={<BoxesPage />} />
                    </Route>
                </Route>
            </Routes>
        </>
    );
}

export default App;