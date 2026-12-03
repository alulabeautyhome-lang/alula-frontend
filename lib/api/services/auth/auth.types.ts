export interface LoginRequest {
    email: string;
    password: string;
}

export interface LoginUser {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    profileImage?: string | null;
    role: string;
    providerStatus: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface LoginResponse {
    user: LoginUser;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    phone?: string | null;
}

export interface RegistrationResponse {
    message: string;
}

export interface ProviderRegisterRequest {
    name: string;
    email: string;
    password: string;
    phone?: string;
    bio?: string;
    serviceMode: string;
    serviceCityId: string;
    acceptedTerms: boolean;
}

export type ProviderRegisterResponse = RegistrationResponse;

export interface ForgotPasswordRequest {
    email: string;
}

export interface ForgotPasswordResponse {
    message: string;
}

export interface ResetPasswordRequest {
    token: string;
    newPassword: string;
}

export interface ResetPasswordResponse {
    message: string;
}
