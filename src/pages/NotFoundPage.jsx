import { Link } from 'react-router';

const NotFoundPage = () => {
    return (
        <main className="page">
            <h1>404</h1>
            <p>Страница не найдена</p>
            <Link to="/">На главную</Link>
        </main>
    );
};

export default NotFoundPage;
