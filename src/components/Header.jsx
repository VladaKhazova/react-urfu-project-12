import { Anchor, Button, Container, Group } from '@mantine/core';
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
        <Container size="lg" h="100%">
            <Group justify="space-between" h="100%" wrap="nowrap">
                <Anchor component={Link} to="/" fw={700} size="xl" c="inherit" underline="never">{t('app.name')}</Anchor>

                {token && (<Button type="button" onClick={handleLogout}>{t('auth.logout')}</Button>)}
            </Group>
        </Container>
    );
};

export default Header;