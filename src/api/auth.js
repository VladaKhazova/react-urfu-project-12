import apiRoutes from './routes.js';

const requestAuth = async (url, { username, password }) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch(url, {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
            },

            body: JSON.stringify({
                username: username.trim(),
                password,
            }),

            signal: controller.signal,
        });

        if (!response.ok) {
            const error = new Error('AUTH_REQUEST_FAILED');
            error.status = response.status;
            throw error;
        }

        const data = await response.json();
        if (
            typeof data.token !== 'string'
            || !data.token
            || typeof data.username !== 'string'
        ) {
            throw new Error('AUTH_RESPONSE_INVALID');
        }

        return data;
    } finally {
        clearTimeout(timeoutId);
    }
};

export const loginUser = (values) => (
    requestAuth(apiRoutes.login(), values)
);

export const signupUser = (values) => (
    requestAuth(apiRoutes.signup(), values)
);