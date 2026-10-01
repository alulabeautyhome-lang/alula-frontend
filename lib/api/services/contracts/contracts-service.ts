import { httpClient } from '@/lib/api/http/http.client'
import type {
    Contract,
    ContractRecipient,
    ContractSignature,
    CreateContractPayload,
    SendContractPayload,
    SignContractPayload,
} from './contracts.type'

export async function createContract(
    data: CreateContractPayload
): Promise<Contract> {
    const formData = new FormData()

    formData.append('title', data.title)
    formData.append('startDate', data.startDate)
    formData.append('file', data.file)

    const response = await httpClient.post<Contract>(
        '/contracts',
        formData
    )

    return response.data
}

export async function getContracts(): Promise<Contract[]> {
    const response =
        await httpClient.get<Contract[]>('/contracts')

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

export async function getMyPendingContracts(): Promise<
    ContractRecipient[]
> {
    const response =
        await httpClient.get<ContractRecipient[]>(
            '/contracts/me/pending'
        )

    return response.data
}

export async function getMySignedContracts(): Promise<
    ContractSignature[]
> {
    const response =
        await httpClient.get<ContractSignature[]>(
            '/contracts/me/signed'
        )

    return response.data
}

export async function getContractRecipients(
    contractId: string
): Promise<ContractRecipient[]> {
    const response =
        await httpClient.get<ContractRecipient[]>(
            `/contracts/${contractId}/recipients`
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