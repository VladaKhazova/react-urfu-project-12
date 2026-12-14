import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider} from '@tanstack/react-query';
import App from './App.jsx';

const init = async (socket) => {
    const queryClient = new QueryClient();
    return (
        <MantineProvider forceColorScheme="light">
            <QueryClientProvider client={queryClient}>
                <App socket={socket} />
            </QueryClientProvider>
        </MantineProvider>
    );
};

export default init;