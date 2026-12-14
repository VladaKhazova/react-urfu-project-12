import { Link, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import useAuthStore from '../stores/useAuthStore.js';

const Header = () => {
    const token = useAuthStore((state) => state.token);
    const logout = useAuthStore((state) => state.logout);
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        queryClient.clear();
        navigate('/login', { replace: true });
    };

    return (
        <header className="app-header">
            <div className="app-header-inner">
                <Link className="app-brand" to="/">
                    Hexlet Chat
                </Link>

                {token && (
                    <button
                        className="logout-button"
                        type="button"
                        onClick={handleLogout}>
                        Выйти
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;