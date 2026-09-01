import { AdminService } from './admin-types'

export const mockServices: AdminService[] = [
  {
    id: 'srv_001',
    categoryId: 'cat_001',
    categoryName: 'مكياج',
    name: 'مكياج عروس',
    description: 'مكياج متكامل للعروس مع رموش',
    estimatedDuration: 'ساعتان',
    status: 'active',
    providersCount: 5,
    image: '/def.png',
  },
  {
    id: 'srv_002',
    categoryId: 'cat_001',
    categoryName: 'مكياج',
    name: 'مكياج سهرة',
    description: 'مكياج سهرة ناعم أو ثقيل حسب الطلب',
    estimatedDuration: 'ساعة ونصف',
    status: 'active',
    providersCount: 12,
    image: '/def.png',
  },
  {
    id: 'srv_003',
    categoryId: 'cat_002',
    categoryName: 'شعر',
    name: 'قص شعر',
    description: 'قص شعر حسب أحدث الموديلات',
    estimatedDuration: 'نصف ساعة',
    status: 'active',
    providersCount: 8,
    image: '/def.png',
  },
]
