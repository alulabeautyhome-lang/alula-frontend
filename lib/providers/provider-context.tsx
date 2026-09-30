
'use client'

import React, { createContext, useContext, useState } from 'react'
import {
  Provider,
  ProviderStatus,
  Booking,
  BookingStatus,
  ServiceRequest,
  WorkingDayConfig,
  City,
  ServiceCategory,
  Service,
  ProviderServiceInfo,
} from '../mock/types'
import {
  mockDefaultProvider,
  mockInitialBookings,
  mockInitialServiceRequests,
  mockApprovedServices,
  mockCategories,
  mockCities,
} from '../mock/data'
import { authService } from '@/lib/api/services/auth/auth.service'

interface ProviderContextType {
  // Current provider state
  provider: Provider
  setProviderStatus: (status: ProviderStatus, reason?: string) => void
  updateProfile: (data: Partial<Provider>) => void

  // Bookings
  bookings: Booking[]
  acceptBooking: (bookingId: string) => void
  rejectBooking: (bookingId: string, reason?: string) => void
  cancelBooking: (bookingId: string) => void
  completeBooking: (bookingId: string) => void

  // Services
  categories: ServiceCategory[]
  approvedCatalog: Service[]
  providerServices: (Service & ProviderServiceInfo)[]
  addProviderService: (
    serviceId: string,
    price: number,
    duration: string
  ) => void
  updateProviderService: (
    serviceId: string,
    price: number,
    duration: string,
    isEnabled: boolean
  ) => void
  removeProviderService: (serviceId: string) => void

  // Service Requests
  serviceRequests: ServiceRequest[]
  requestNewService: (
    name: string,
    categoryId: string,
    description: string,
    duration: string
  ) => void

  // Areas
  cities: City[]
  selectedAreas: string[]
  toggleArea: (areaName: string) => void
  setSelectedAreas: (areas: string[]) => void

  // Working Hours
  workingHours: WorkingDayConfig[]
  updateWorkingDay: (
    dayIndex: number,
    data: Partial<WorkingDayConfig>
  ) => void

  // Registration Flow State
  registrationData: {
    // Step 1
    email: string
    password: string
    confirmPassword: string

    // Step 2
    name: string
    phone: string
    bio: string
    experience: string
    profileImage: string

    // Step 3
    selectedServices: {
      serviceId: string
      price: number
      duration: string
    }[]

    // Step 4
    selectedCity: string
    serviceCityId: string
    selectedAreas: string[]
    workingHours: WorkingDayConfig[]

    // Step 5
    termsAccepted: boolean
  }

  updateRegistrationData: (
    data: Partial<ProviderContextType['registrationData']>
  ) => void

  submitRegistration: () => void

  // UI Helpers
  toast: string | null
  showToast: (msg: string) => void
  clearToast: () => void
}

const ProviderContext = createContext<ProviderContextType | undefined>(
  undefined
)

export function ProviderProvider({
  children,
}: {
  children: React.ReactNode
}) {
  // Provider state
  const [provider, setProvider] =
    useState<Provider>(mockDefaultProvider)

  // Bookings state
  const [bookings, setBookings] =
    useState<Booking[]>(mockInitialBookings)

  // Service Requests state
  const [serviceRequests, setServiceRequests] =
    useState<ServiceRequest[]>(mockInitialServiceRequests)

  // Areas state
  const [selectedAreas, setSelectedAreasState] =
    useState<string[]>(mockDefaultProvider.serviceAreas)

  // Working Hours state
  const [workingHours, setWorkingHours] =
    useState<WorkingDayConfig[]>(mockDefaultProvider.workingHours)

  // Registration Flow Form State
  const [registrationData, setRegistrationData] =
    useState<ProviderContextType['registrationData']>({
      email: '',
      password: '',
      confirmPassword: '',

      name: '',
      phone: '',
      bio: '',
      experience: '٣–٥ سنوات',
      profileImage: '/s1.png',

      selectedServices: [
        {
          serviceId: 'makeup-bride',
          price: 500,
          duration: 'ساعتان',
        },
        {
          serviceId: 'hair-wedding',
          price: 300,
          duration: 'ساعة ونصف',
        },
      ],

      selectedCity: 'العلا',
      serviceCityId: '',
      selectedAreas: ['حي العزيزية', 'حي الصخيرات'],
      workingHours: mockDefaultProvider.workingHours,

      termsAccepted: false,
    })

  // Toast State
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)

    window.setTimeout(() => {
      setToast(null)
    }, 3000)
  }

  const clearToast = () => {
    setToast(null)
  }

  // ── Provider Actions ─────────────────────────────────────────────

  const setProviderStatus = (status: ProviderStatus, reason?: string) => {
    setProvider(prev => ({
      ...prev,
      status,
      rejectionReason: reason ?? prev.rejectionReason,
    }))

    const statusTextMap: Record<ProviderStatus, string> = {
      approved: 'تم تفعيل الحساب وتغيير الحالة إلى "مقبول"',
      pending: 'تم تغيير حالة الحساب إلى "قيد المراجعة"',
      rejected: 'تم تغيير حالة الحساب إلى "مرفوض"',
      suspended: 'تم تغيير حالة الحساب إلى "معلق"',
    }

    showToast(statusTextMap[status])
  }

  const updateProfile = (data: Partial<Provider>) => {
    setProvider(prev => ({
      ...prev,
      ...data,
    }))

    showToast('تم تحديث بيانات الملف الشخصي بنجاح')
  }

  // ── Booking Actions ──────────────────────────────────────────────

  const acceptBooking = (bookingId: string) => {
    setBookings(prev =>
      prev.map(b =>
        b.id === bookingId
          ? {
            ...b,
            status: 'confirmed' as BookingStatus,
          }
          : b
      )
    )

    showToast('تم قبول طلب الحجز بنجاح')
  }

  const rejectBooking = (
    bookingId: string,
    reason?: string
  ) => {
    setBookings(prev =>
      prev.map(b =>
        b.id === bookingId
          ? {
            ...b,
            status: 'rejected' as BookingStatus,
            rejectionReason: reason,
          }
          : b
      )
    )

    showToast('تم رفض الحجز')
  }

  const cancelBooking = (bookingId: string) => {
    setBookings(prev =>
      prev.map(b =>
        b.id === bookingId
          ? {
            ...b,
            status: 'cancelled' as BookingStatus,
          }
          : b
      )
    )

    showToast('تم إلغاء الحجز')
  }

  const completeBooking = (bookingId: string) => {
    setBookings(prev =>
      prev.map(b =>
        b.id === bookingId
          ? {
            ...b,
            status: 'completed' as BookingStatus,
          }
          : b
      )
    )

    showToast('تم تسجيل الحجز كمكتمل')
  }

  // ── Provider Services ────────────────────────────────────────────

  const providerServices = provider.services.map(ps => {
    const catalogItem = mockApprovedServices.find(
      s => s.id === ps.serviceId
    )

    return {
      ...(catalogItem || {
        id: ps.serviceId,
        categoryId: 'makeup',
        name: 'خدمة خبيرة',
        description: '',
        defaultPrice: ps.price,
        estimatedDuration: ps.estimatedDuration,
        isApproved: true,
      }),
      ...ps,
    }
  })

  const addProviderService = (
    serviceId: string,
    price: number,
    duration: string
  ) => {
    setProvider(prev => {
      const exists = prev.services.some(
        s => s.serviceId === serviceId
      )

      let newServices: ProviderServiceInfo[]

      if (exists) {
        newServices = prev.services.map(s =>
          s.serviceId === serviceId
            ? {
              ...s,
              price,
              estimatedDuration: duration,
              isEnabled: true,
            }
            : s
        )
      } else {
        newServices = [
          ...prev.services,
          {
            serviceId,
            price,
            estimatedDuration: duration,
            isEnabled: true,
          },
        ]
      }

      const newServiceIds = Array.from(
        new Set([...prev.serviceIds, serviceId])
      )

      return {
        ...prev,
        services: newServices,
        serviceIds: newServiceIds,
      }
    })

    showToast('تمت إضافة الخدمة بقائمة خدماتك بنجاح')
  }

  const updateProviderService = (
    serviceId: string,
    price: number,
    duration: string,
    isEnabled: boolean
  ) => {
    setProvider(prev => ({
      ...prev,
      services: prev.services.map(s =>
        s.serviceId === serviceId
          ? {
            ...s,
            price,
            estimatedDuration: duration,
            isEnabled,
          }
          : s
      ),
    }))

    showToast('تم تحديث تفاصيل الخدمة')
  }

  const removeProviderService = (serviceId: string) => {
    setProvider(prev => ({
      ...prev,
      services: prev.services.filter(
        s => s.serviceId !== serviceId
      ),
      serviceIds: prev.serviceIds.filter(
        id => id !== serviceId
      ),
    }))

    showToast('تم إزالة الخدمة من قائمة خدماتك')
  }

  // ── Service Requests ─────────────────────────────────────────────

  const requestNewService = (
    serviceName: string,
    categoryId: string,
    description: string,
    duration: string
  ) => {
    const newReq: ServiceRequest = {
      id: `req-${Date.now()}`,
      providerId: provider.id,
      serviceName,
      categoryId,
      description,
      estimatedDuration: duration,
      status: 'pending',
      createdAt: new Date()
        .toISOString()
        .slice(0, 10),
    }

    setServiceRequests(prev => [
      newReq,
      ...prev,
    ])

    showToast(
      'تم إرسال طلب إضافة الخدمة لمراجعة الإدارة'
    )
  }

  // ── Areas ────────────────────────────────────────────────────────

  const toggleArea = (areaName: string) => {
    setSelectedAreasState(prev => {
      const exists = prev.includes(areaName)

      const updated = exists
        ? prev.filter(a => a !== areaName)
        : [...prev, areaName]

      setProvider(p => ({
        ...p,
        serviceAreas: updated,
      }))

      return updated
    })

    showToast('تم تحديث مناطق التغطية')
  }

  const setSelectedAreas = (areas: string[]) => {
    setSelectedAreasState(areas)

    setProvider(prev => ({
      ...prev,
      serviceAreas: areas,
    }))

    showToast('تم حفظ مناطق التغطية بنجاح')
  }

  // ── Working Hours ────────────────────────────────────────────────

  const updateWorkingDay = (
    dayIndex: number,
    data: Partial<WorkingDayConfig>
  ) => {
    setWorkingHours(prev => {
      const updated = prev.map(d =>
        d.dayIndex === dayIndex
          ? {
            ...d,
            ...data,
          }
          : d
      )

      setProvider(p => ({
        ...p,
        workingHours: updated,
      }))

      return updated
    })

    showToast('تم تحديث ساعات وأيام العمل')
  }

  // ── Registration ─────────────────────────────────────────────────

  const updateRegistrationData = (
    data: Partial<ProviderContextType['registrationData']>
  ) => {
    setRegistrationData(prev => ({
      ...prev,
      ...data,
    }))
  }

  const submitRegistration = async () => {
    if (!registrationData.serviceCityId) {
      showToast('يرجى اختيار مدينة الخدمة')
      return
    }

    try {
      const response =
        await authService.registerProvider({
          name: registrationData.name.trim(),
          email: registrationData.email.trim(),
          password: registrationData.password,
          phone: registrationData.phone.trim(),
          bio: registrationData.bio.trim(),
          serviceMode: 'HOME',
          serviceCityId:
            registrationData.serviceCityId,
          acceptedTerms: true,
        })

      const registeredUser = response.data.user

      setProvider(prev => ({
        ...prev,
        id: registeredUser.id,
        name: registeredUser.name,
        email: registeredUser.email,
        phone: registeredUser.phone ?? '',
        status: 'pending',
      }))

      showToast(
        'تم تقديم طلب الانضمام بنجاح، حسابك قيد المراجعة'
      )
    } catch (error) {
      console.error(
        'Provider registration failed:',
        error
      )

      if (error instanceof Error) {
        showToast(error.message)
      } else {
        showToast(
          'حدث خطأ أثناء إرسال طلب الانضمام. يرجى المحاولة مرة أخرى.'
        )
      }
    }
  }

  return (
    <ProviderContext.Provider
      value={{
        provider,
        setProviderStatus,
        updateProfile,

        bookings,
        acceptBooking,
        rejectBooking,
        cancelBooking,
        completeBooking,

        categories: mockCategories,
        approvedCatalog: mockApprovedServices,
        providerServices,
        addProviderService,
        updateProviderService,
        removeProviderService,

        serviceRequests,
        requestNewService,

        cities: mockCities,
        selectedAreas,
        toggleArea,
        setSelectedAreas,

        workingHours,
        updateWorkingDay,

        registrationData,
        updateRegistrationData,
        submitRegistration,

        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </ProviderContext.Provider>
  )
}

export function useProviderStore() {
  const context = useContext(ProviderContext)

  if (!context) {
    throw new Error(
      'useProviderStore must be used within a ProviderProvider'
    )
  }

  return context
}
