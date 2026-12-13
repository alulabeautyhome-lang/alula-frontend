import type { ItemsPaginatedData } from '@/lib/api/pagination'

export interface Contract {
    id: string
    version: number
    title: string
    pdfUrl: string
    startDate: string
    endDate: string | null
    isActive: boolean
    createdAt: string
}

/** Response shape used by GET /contracts. */
export interface ContractsListResponse extends ItemsPaginatedData<Contract> {}

export interface CreateContractPayload {
    title: string
    startDate: string
    endDate: string
    file: File
}

export interface SendContractPayload {
    providerId: string
}

export interface ContractRecipient {
    id: string
    contractId: string
    userId: string
    createdAt: string
    user: {
        id: string
        name: string
        email: string
        phone: string | null
        role: string
        providerStatus: string | null
    }
    contract: {
        id: string
        version: number
        title: string
        pdfUrl: string
        startDate: string
        endDate: string | null
        isActive: boolean
    }
}

export interface ContractSignature {
    id: string
    contractId: string
    userId: string
    fullName: string
    identityNumber: string
    acceptance: boolean
    acceptedAt: string | null
    signedPdfUrl: string | null
    signedPdfPublicId: string | null
    createdAt: string
    updatedAt: string
    contract: {
        id: string
        version: number
        title: string
        pdfUrl: string
        startDate: string
        endDate: string | null
        isActive: boolean
        createdAt: string
    }
    user?: {
        id: string
        name: string
        email: string
        phone: string | null
        role: string
    }
}

export type ContractRecipientsResponse = PaginatedData<ContractRecipient>
export type MyPendingContractsResponse = PaginatedData<ContractRecipient>
export type MySignedContractsResponse = PaginatedData<ContractSignature>

export interface SignContractPayload {
    fullName: string
    identityNumber: string
    acceptance: boolean
}
import type { PaginatedData } from '@/lib/api/pagination'
