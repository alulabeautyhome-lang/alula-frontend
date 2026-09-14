
import type { HttpRequestConfig } from './http.types';

export function requestInterceptor(
    config: HttpRequestConfig,
): HttpRequestConfig {
    const token =
        typeof window !== 'undefined'
            ? localStorage.getItem('accessToken')
            : null;

    return {
        ...config,
        headers: {
            'Content-Type': 'application/json',
            ...config.headers,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
    };
}

export async function responseInterceptor<T>(
    response: Response,
): Promise<Response> {
    if (response.ok) {
        return response;
    }

    return response;
}
