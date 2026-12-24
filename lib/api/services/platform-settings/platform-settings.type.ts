export type PaymentMethod = 'CASH' | 'BANK_TRANSFER'

export type PaymentStatus =
  | 'CASH_ON_SERVICE'
  | 'PENDING_TRANSFER'
  | 'PAID'

export interface PublicPlatformSettings {
  contactEmail?: string | null
  contactPhone?: string | null
  cashEnabled: boolean
  bankTransferEnabled: boolean
  bankName?: string | null
  bankAccountNumber?: string | null
  bankIban?: string | null
  bankQrUrl?: string | null
  socialLinks?: SocialLink[]
}

export interface SocialLink {
  platform: string
  url: string
  isVisible: boolean
  order: number
}

export interface AdminPlatformSettings extends PublicPlatformSettings {
  id: number
  updatedAt: string
  updatedById?: string | null
}

export interface UpdatePlatformSettingsRequest {
  contactEmail?: string
  contactPhone?: string
  cashEnabled?: boolean
  bankTransferEnabled?: boolean
  bankName?: string
  bankAccountNumber?: string
  bankIban?: string
  bankQrUrl?: string
  socialLinks?: SocialLink[]
}
