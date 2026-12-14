import { httpClient } from '@/lib/api/http/http.client'
import type {
    Contract,
    ContractsListResponse,
    ContractRecipient,
    ContractSignature,
    CreateContractPayload,
    SendContractPayload,
    SignContractPayload,
    ContractRecipientsResponse,
    MyPendingContractsResponse,
    MySignedContractsResponse,
} from './contracts.type'
import type { PaginationParams } from '@/lib/api/pagination'
import { normalizePaginationParams } from '@/lib/api/pagination'
import { buildCreateContractFormData } from './contract-dates'

export async function createContract(
    data: CreateContractPayload
): Promise<Contract> {
    const formData = buildCreateContractFormData(
        data.title,
        data.startDate,
        data.endDate,
        data.file,
    )

    const response = await httpClient.post<Contract>(
        '/contracts',
        formData
    )

    return response.data
}

export async function getContracts(params: PaginationParams = {}): Promise<ContractsListResponse> {
    const response =
        await httpClient.get<ContractsListResponse>(
            '/contracts', { params: normalizePaginationParams(params) }
        )

    return response.data
}

export async function sendContract(
    contractId: string,
    data: SendContractPayload
): Promise<ContractRecipient> {
    const response =
        await httpClient.post<ContractRecipient>(
            `/contracts/${contractId}/send`,
            data
        )

    return response.data
}

export async function requestContract(message?: string): Promise<unknown> {
    const response = await httpClient.post<unknown>(
        '/contracts/me/request',
        message?.trim() ? { message: message.trim() } : {},
    )
    return response.data
}

export async function getMyPendingContracts(params: PaginationParams = {}): Promise<MyPendingContractsResponse> {
    const response =
        await httpClient.get<MyPendingContractsResponse>(
            '/contracts/me/pending', { params: normalizePaginationParams(params) }
        )

    return response.data
}

export async function getMySignedContracts(params: PaginationParams = {}): Promise<MySignedContractsResponse> {
    const response =
        await httpClient.get<MySignedContractsResponse>(
            '/contracts/me/signed', { params: normalizePaginationParams(params) }
        )

    return response.data
}

export async function getContractRecipients(
    contractId: string, params: PaginationParams = {}
): Promise<ContractRecipientsResponse> {
    const response =
        await httpClient.get<ContractRecipientsResponse>(
            `/contracts/${contractId}/recipients`, { params: normalizePaginationParams(params) }
        )

    return response.data
}

export async function getContractSignedByUser(
    contractId: string,
    userId: string
): Promise<ContractSignature> {
    const response =
        await httpClient.get<ContractSignature>(
            `/contracts/${contractId}/signed/${userId}`
        )

    return response.data
}

export async function signContract(
    contractId: string,
    data: SignContractPayload
): Promise<ContractSignature> {
    const response =
        await httpClient.post<ContractSignature>(
            `/contracts/${contractId}/sign`,
            data
        )

    return response.data
}
