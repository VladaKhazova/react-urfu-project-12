import { Link, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../stores/useAuthStore.js';

const Header = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const token = useAuthStore((state) => state.token);
    const logout = useAuthStore((state) => state.logout);

    const handleLogout = () => {
        logout();
        queryClient.clear();
        navigate('/login', { replace: true });
    };

    return (
        <header className="app-header">
            <div className="app-header-inner">
                <Link className="app-brand" to="/">
                    {t('app.name')}
                </Link>

                {token && (
                    <button
                        className="logout-button"
                        type="button"
                        onClick={handleLogout}>
                        {t('auth.logout')}
                    </button>
                )}
            </div>
        </header>
    );
};

export default Header;