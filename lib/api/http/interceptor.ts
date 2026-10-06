import type { HttpRequestConfig } from './http.types';

export function requestInterceptor(
    config: HttpRequestConfig,
): HttpRequestConfig {
    return {
        ...config,
        headers: {
            'Content-Type': 'application/json',
            ...config.headers,
        },
    };
}

export async function responseInterceptor(
    response: Response,
    endpoint: string,
): Promise<Response> {
    if (response.status === 401 && !endpoint.startsWith('/auth/') && typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth:session-expired'));
    }
    return response;
}
