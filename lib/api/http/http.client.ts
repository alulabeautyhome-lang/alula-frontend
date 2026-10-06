
import { HttpError } from './http.error';
import { requestInterceptor, responseInterceptor } from './interceptor';
import type {
    HttpErrorResponse,
    HttpRequestConfig,
    HttpResponse,
} from './http.types';

const API_URL = '/api/backend';

class HttpClient {
    private readonly baseURL: string;

    constructor(baseURL: string) {
        this.baseURL = baseURL;
    }

    private buildUrl(
        endpoint: string,
        params?: HttpRequestConfig['params'],
    ): string {
        const origin = typeof window === 'undefined'
            ? 'http://localhost'
            : window.location.origin;
        const url = new URL(`${this.baseURL}${endpoint}`, origin);

        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined) {
                    url.searchParams.set(key, String(value));
                }
            });
        }

        return url.toString();
    }

    private async request<T>(
        method: string,
        endpoint: string,
        body?: unknown,
        config: HttpRequestConfig = {},
    ): Promise<HttpResponse<T>> {
        const interceptedConfig = requestInterceptor(config);

        const isFormData = body instanceof FormData;

        if (isFormData && interceptedConfig.headers) {
            delete (interceptedConfig.headers as Record<string, string>)['Content-Type'];
        }

        const response = await fetch(
            this.buildUrl(endpoint, interceptedConfig.params),
            {
                method,
                headers: interceptedConfig.headers,
                signal: interceptedConfig.signal,
                credentials: 'same-origin',
                body: isFormData ? (body as FormData) : (body !== undefined ? JSON.stringify(body) : undefined),
            },
        );

        const interceptedResponse = await responseInterceptor(response, endpoint);

        const contentType = interceptedResponse.headers.get('content-type');

        let data: unknown = null;

        if (contentType?.includes('application/json')) {
            data = await interceptedResponse.json();
        } else {
            data = await interceptedResponse.text();
        }

        if (!interceptedResponse.ok) {
            let errorMessage = '';

            if (data && typeof data === 'object') {
                const rawMsg = (data as Record<string, unknown>).message ?? (data as Record<string, unknown>).error;
                if (Array.isArray(rawMsg)) {
                    errorMessage = rawMsg.filter(Boolean).join(', ');
                } else if (typeof rawMsg === 'string' && rawMsg.trim()) {
                    errorMessage = rawMsg.trim();
                }
            } else if (typeof data === 'string' && data.trim()) {
                errorMessage = data.trim();
            }

            if (!errorMessage) {
                errorMessage = interceptedResponse.statusText || 'Something went wrong while processing the request';
            }

            const errorData = (data && typeof data === 'object') ? (data as Record<string, unknown>) : {};

            throw new HttpError({
                message: errorMessage,
                status: interceptedResponse.status,
                code: typeof errorData.code === 'string' ? errorData.code : undefined,
                details: errorData.details || data,
            });
        }

        return {
            data: data as T,
            status: interceptedResponse.status,
            statusText: interceptedResponse.statusText,
            headers: interceptedResponse.headers,
        };
    }

    get<T>(
        endpoint: string,
        config?: HttpRequestConfig,
    ): Promise<HttpResponse<T>> {
        return this.request<T>('GET', endpoint, undefined, config);
    }

    post<T>(
        endpoint: string,
        body?: unknown,
        config?: HttpRequestConfig,
    ): Promise<HttpResponse<T>> {
        return this.request<T>('POST', endpoint, body, config);
    }

    patch<T>(
        endpoint: string,
        body?: unknown,
        config?: HttpRequestConfig,
    ): Promise<HttpResponse<T>> {
        return this.request<T>('PATCH', endpoint, body, config);
    }

    put<T>(
        endpoint: string,
        body?: unknown,
        config?: HttpRequestConfig,
    ): Promise<HttpResponse<T>> {
        return this.request<T>('PUT', endpoint, body, config);
    }

    delete<T>(
        endpoint: string,
        config?: HttpRequestConfig,
    ): Promise<HttpResponse<T>> {
        return this.request<T>('DELETE', endpoint, undefined, config);
    }
}

export const httpClient = new HttpClient(API_URL);
