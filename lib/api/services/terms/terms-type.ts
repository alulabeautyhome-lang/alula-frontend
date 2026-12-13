export interface Terms {
    id: string;
    version: number;
    pdfUrl: string | null;
    pdfPublicId: string | null;
    content: string | null;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface TermsAcceptanceUser {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: string;
    providerStatus: string | null;
}

export interface TermsAcceptance {
    id: string;
    acceptedAt: string;
    user: TermsAcceptanceUser;
}

export interface TermsAcceptancesResponse {
    version: number;
    termsId: string;
    acceptances: TermsAcceptance[];
    meta: PaginationMeta;
}
import type { PaginationMeta } from '@/lib/api/pagination'
