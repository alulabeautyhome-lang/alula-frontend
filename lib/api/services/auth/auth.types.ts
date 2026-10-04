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
    accessToken: string;
    user: LoginUser;
}

export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    phone?: string | null;
}

export interface RegisterUser {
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

export interface AuthProviderProfile {
    id: string;
    bio: string | null;
    serviceMode: string;
    serviceCityId: string;
    createdAt: string;
    updatedAt: string;
}

export interface ProviderRegisterResponse {
    user: RegisterUser;
    providerProfile: AuthProviderProfile;
}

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