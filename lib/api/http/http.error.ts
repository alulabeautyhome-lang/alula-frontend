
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

    /**
     * Backward-compatibility getter for Axios-style error handlers
     * that access `err.response?.data?.message`.
     */
    get response(): { status: number; data: unknown } {
        return {
            status: this.status,
            data:
                typeof this.details === 'object' && this.details !== null
                    ? this.details
                    : { message: this.message },
        };
    }
}

