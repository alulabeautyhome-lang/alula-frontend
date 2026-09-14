
export interface HttpRequestConfig {
    headers?: Record<string, string>;
    params?: Record<string, string | number | boolean | undefined>;
    signal?: AbortSignal;
}

export interface HttpResponse<T> {
    data: T;
    status: number;
    statusText: string;
    headers: Headers;
}

export interface HttpErrorResponse {
    message: string;
    status: number;
    code?: string;
    details?: unknown;
}
