import { Link } from 'react-router';

const ChatPage = () => {
    return (
        <main className="page">
            <h1>Чат</h1>
            <Link to="/login">Войти</Link>
        </main>
    );
};

export default ChatPage;
