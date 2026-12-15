import { AppShell } from '@mantine/core';
import { BrowserRouter, Routes, Route } from 'react-router';
import Header from './components/Header.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import ChatPage from './pages/ChatPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

const App = ({ socket }) => (
    <BrowserRouter>
        <AppShell header={{ height: 64 }} padding="md" bg="gray.0">
            <AppShell.Header>
                <Header />
            </AppShell.Header>
            <AppShell.Main>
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
            </AppShell.Main>
        </AppShell>
    </BrowserRouter>
);

export default App;