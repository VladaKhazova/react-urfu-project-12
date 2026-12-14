import { BrowserRouter, Routes, Route } from 'react-router';
import Header from './components/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ChatPage from './pages/ChatPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const App = ({ socket }) => {
    return (
        <BrowserRouter>
            <Header />
            <Routes>
                <Route element={<ProtectedRoute />}>
                    <Route
                        path="/"
                        element={<ChatPage socket={socket} />}
                    />
                </Route>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/signup" element={<SignupPage />} />
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
};

export default App;