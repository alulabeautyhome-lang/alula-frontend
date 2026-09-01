import { AdminCity } from './admin-types'

export const mockCities: AdminCity[] = [
  {
    id: 'city_001',
    name: 'العلا',
    status: 'active',
    areasCount: 15,
    providersCount: 45,
  },
  {
    id: 'city_002',
    name: 'الرياض',
    status: 'disabled',
    areasCount: 0,
    providersCount: 0,
  },
  {
    id: 'city_003',
    name: 'جدة',
    status: 'disabled',
    areasCount: 0,
    providersCount: 0,
  },
]
