import { Navigate, Outlet } from 'react-router';
import useAuthStore from '../stores/useAuthStore.js';

const ProtectedRoute = () => {
    const token = useAuthStore((state) => state.token);

    return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;