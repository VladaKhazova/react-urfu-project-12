import { QueryClient, QueryClientProvider,} from '@tanstack/react-query';
import App from './App.jsx';

const init = async (socket) => {
    const queryClient = new QueryClient();
    return (
        <QueryClientProvider client={queryClient}>
            <App socket={socket} />
        </QueryClientProvider>
    );
};

export default init;
