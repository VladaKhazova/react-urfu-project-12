import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';

const NotFoundPage = () => {
    const { t } = useTranslation();
    return (
        <main className="page">
            <h1>{t('notFound.title')}</h1>
            <p>{t('notFound.message')}</p>
            <Link to="/">{t('common.home')}</Link>
        </main>
    );
};

export default NotFoundPage;