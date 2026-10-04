import { httpClient } from '../../http/http.client';
import type {
    LoginRequest,
    LoginResponse,
    ProviderRegisterRequest,
    ProviderRegisterResponse,
    RegisterRequest,
    RegisterUser,
    ForgotPasswordRequest,
    ForgotPasswordResponse,
    ResetPasswordRequest,
    ResetPasswordResponse,
} from './auth.types';

export const authService = {
    login(data: LoginRequest) {
        return httpClient.post<LoginResponse>(
            '/auth/login',
            data,
        );
    },

    register(data: RegisterRequest) {
        return httpClient.post<RegisterUser>(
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