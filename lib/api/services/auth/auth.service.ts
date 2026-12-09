import { httpClient } from '../../http/http.client';
import { withAuthCookieMutation } from '@/lib/auth/auth-cookie-mutation'
import type {
    LoginRequest,
    LoginResponse,
    ProviderRegisterRequest,
    ProviderRegisterResponse,
    RegistrationResponse,
    RegisterRequest,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
} from './auth.types';

export const authService = {
    login(data: LoginRequest) {
        return withAuthCookieMutation('login', () =>
            httpClient.post<LoginResponse>(
                '/auth/login',
                data,
            ),
        );
    },

    register(data: RegisterRequest) {
        return httpClient.post<RegistrationResponse>(
            '/auth/register',
            data,
        );
    },

    registerProvider(data: ProviderRegisterRequest) {
        return httpClient.post<ProviderRegisterResponse>(
            '/auth/register/provider',
            data,
        );
    },

    confirmEmail(token: string) {
        return httpClient.post<{ message?: string }>('/auth/email-verification/confirm', { token });
    },

    resendEmailVerification(email: string) {
        return httpClient.post<{ message?: string }>('/auth/email-verification/resend', { email });
    },

    forgotPassword(data: ForgotPasswordRequest) {
        return httpClient.post<ForgotPasswordResponse>(
            '/auth/forgot-password',
            data,
        );
    },

    resetPassword(data: ResetPasswordRequest) {
        return httpClient.post<ResetPasswordResponse>(
            '/auth/reset-password',
            data,
        );
    },
};
