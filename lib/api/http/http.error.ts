
import type { HttpErrorResponse } from './http.types';

export class HttpError extends Error {
    status: number;
    code?: string;
    details?: unknown;

    constructor(error: HttpErrorResponse) {
        super(error.message);

        this.name = 'HttpError';
        this.status = error.status;
        this.code = error.code;
        this.details = error.details;
    }
}
