import type { HttpRequestConfig } from './http.types';

function getCookie(name: string): string | null {
    if (typeof document === 'undefined') return null;
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? decodeURIComponent(match[2]) : null;
}

export function requestInterceptor(
    config: HttpRequestConfig,
): HttpRequestConfig {
    let token: string | null = null;

    if (typeof window !== 'undefined') {
        token = localStorage.getItem('accessToken') || getCookie('auth-token');
    }

    return {
        ...config,
        headers: {
            'Content-Type': 'application/json',
            ...config.headers,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    };
}

export async function responseInterceptor(
    response: Response,
): Promise<Response> {
    return response;
}
