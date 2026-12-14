export const signupUser = async ({ username, password }) => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
        const response = await fetch('/api/v1/signup', {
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
            const error = new Error('Ошибка регистрации');
            error.status = response.status;
            throw error;
        }

        const data = await response.json();
        if (!data.token || typeof data.token !== 'string' || typeof data.username !== 'string') {
            throw new Error('Некорректный ответ сервера');
        }

        return data;
    } finally {
        clearTimeout(timeoutId);
    }
};