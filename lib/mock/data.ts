import {
  City,
  ServiceCategory,
  Service,
  Provider,
  Booking,
  TermsInfo,
  ServiceRequest,
} from './types'

// ─── Cities & Areas ─────────────────────────────────────────────────────────

export const mockCities: City[] = [
  {
    id: 'alula',
    name: 'العلا',
    areas: [
      { id: 'alula-aziziyah', cityId: 'alula', name: 'حي العزيزية' },
      { id: 'alula-sukhairat', cityId: 'alula', name: 'حي الصخيرات' },
      { id: 'alula-mabyat', cityId: 'alula', name: 'حي المابيات' },
      { id: 'alula-wurud', cityId: 'alula', name: 'حي الورود' },
      { id: 'alula-nakheel', cityId: 'alula', name: 'حي النخيل' },
      { id: 'alula-rabwa', cityId: 'alula', name: 'حي الربوة' },
      { id: 'alula-jadeed', cityId: 'alula', name: 'حي الجديد' },
      { id: 'alula-old-town', cityId: 'alula', name: 'المدينة القديمة' },
    ],
  },
  {
    id: 'riyadh',
    name: 'الرياض (قريباً)',
    areas: [
      { id: 'riyadh-olaya', cityId: 'riyadh', name: 'حي العليا' },
      { id: 'riyadh-nakheel', cityId: 'riyadh', name: 'حي النخيل' },
      { id: 'riyadh-yasmin', cityId: 'riyadh', name: 'حي الياسمين' },
    ],
  },
  {
    id: 'jeddah',
    name: 'جدة (قريباً)',
    areas: [
      { id: 'jeddah-rawdah', cityId: 'jeddah', name: 'حي الروضة' },
      { id: 'jeddah-shati', cityId: 'jeddah', name: 'حي الشاطئ' },
    ],
  },
]

// ─── Categories ─────────────────────────────────────────────────────────────

export const mockCategories: ServiceCategory[] = [
  {
    id: 'makeup',
    slug: 'makeup',
    name: 'مكياج',
    subtitle: 'إطلالات تبرز جمالك',
    description: 'خدمات المكياج المتوفرة لدى خبيرات التجميل في العلا. من مكياج السهرات إلى مكياج الأعراس والمناسبات.',
    image: '/مكياج.jpg',
    tone: 'soft',
  },
  {
    id: 'hair',
    slug: 'hair',
    name: 'شعر',
    subtitle: 'أناقة تنساب معك',
    description: 'تصفيف وعناية بالشعر على أعلى مستوى من خبيرات متخصصات في تسريحات الأعراس والعناية اليومية.',
    image: '/شعر.jpg',
    tone: 'peach',
  },
  {
    id: 'body-care',
    slug: 'body-care',
    name: 'عناية بالجسم',
    subtitle: 'راحة واسترخاء',
    description: 'جلسات عناية شاملة بالجسم تشمل تقشير البشرة والمساج والعلاجات الطبيعية في راحة منزلك.',
    image: '/عناية باالجسم.jpg',
    tone: 'sand',
  },
  {
    id: 'henna',
    slug: 'henna',
    name: 'نقش حنا',
    subtitle: 'نقوش تروي الأصالة',
    description: 'فن النقش بالحناء بأنامل ماهرة تجمع بين التراث الأصيل والتصاميم العصرية.',
    image: '/حنا.jpg',
    tone: 'rose',
  },
  {
    id: 'natural-oils',
    slug: 'natural-oils',
    name: 'زيوت طبيعية وحنا وسدر',
    subtitle: 'عناية مستوحاة من الطبيعة',
    description: 'علاجات طبيعية بالزيوت العربية الأصيلة والسدر والحناء لتغذية الشعر والبشرة.',
    image: '/زيوت طبيعية وحنا سدر.jpg',
    tone: 'soft',
  },
]

// ─── Catalog of Admin-Approved Services ─────────────────────────────────────

export const mockApprovedServices: Service[] = [
  {
    id: 'makeup-bride',
    categoryId: 'makeup',
    name: 'مكياج عروس ملكي',
    description: 'مكياج متكامل للعروس مع استخدام أفضل الماركات العالمية وتثبيت يدوم طوال اليوم.',
    defaultPrice: 600,
    estimatedDuration: 'ساعتان ونصف',
    isApproved: true,
  },
  {
    id: 'makeup-evening',
    categoryId: 'makeup',
    name: 'مكياج سهرة فخم',
    description: 'مكياج مميز للمناسبات والحفلات مع تركيب رموش وتحديد احترافي.',
    defaultPrice: 400,
    estimatedDuration: 'ساعة ونصف',
    isApproved: true,
  },
  {
    id: 'makeup-soft',
    categoryId: 'makeup',
    name: 'مكياج ناعم يومي',
    description: 'إطلالة ناعمة وطبيعية تبرز جمالك بلمسات رقيقة.',
    defaultPrice: 250,
    estimatedDuration: 'ساعة واحدة',
    isApproved: true,
  },
  {
    id: 'hair-wedding',
    categoryId: 'hair',
    name: 'تسريحة شعر عروس / مناسبات',
    description: 'تصفيف شعر احترافي رفعة كاملة أو نصف رفعة مع إضافة الإكسسوارات.',
    defaultPrice: 380,
    estimatedDuration: 'ساعة ونصف',
    isApproved: true,
  },
  {
    id: 'hair-wavy',
    categoryId: 'hair',
    name: 'تسريحة ويفي / استشوار',
    description: 'تموجات ويفي جذابة أو استشوار ناعم لإطلالة أنيقة.',
    defaultPrice: 220,
    estimatedDuration: 'ساعة واحدة',
    isApproved: true,
  },
  {
    id: 'body-facial',
    categoryId: 'body-care',
    name: 'تنظيف بشرة هيدرافيسيال منزلي',
    description: 'تنظيف عميق للبشرة مع تقشير وترطيب وماسك النضارة.',
    defaultPrice: 320,
    estimatedDuration: 'ساعة واحدة',
    isApproved: true,
  },
  {
    id: 'body-massage',
    categoryId: 'body-care',
    name: 'جلسة مساج استرخائي بالزيوت',
    description: 'مساج كامل للجسم بالزيوت العطرية الدافئة لراحة واسترخاء تدم.',
    defaultPrice: 300,
    estimatedDuration: 'ساعة واحدة',
    isApproved: true,
  },
  {
    id: 'henna-bridal',
    categoryId: 'henna',
    name: 'نقش حنا عروس كامل',
    description: 'نقوش حناء دقيقة وفخمة لليدين والقدمين بتصاميم تقليدية أو حديثة.',
    defaultPrice: 350,
    estimatedDuration: 'ساعتان',
    isApproved: true,
  },
  {
    id: 'henna-soft',
    categoryId: 'henna',
    name: 'نقش حنا ناعم',
    description: 'نقوش خفيفة وأنيقة لليدين أو أصابع اليدين.',
    defaultPrice: 150,
    estimatedDuration: '٤٥ دقيقة',
    isApproved: true,
  },
  {
    id: 'oils-hair-mask',
    categoryId: 'natural-oils',
    name: 'ماسك السدر والزيوت الطبيعية للشعر',
    description: 'خلطة سدر عربية وزيوت مغذية لفروة الرأس والشعر لتقوية البصيلات.',
    defaultPrice: 200,
    estimatedDuration: '٤٥ دقيقة',
    isApproved: true,
  },
]

// ─── Default Logged In Provider (سارة الجهني) ───────────────────────────────

export const mockDefaultProvider: Provider = {
  id: 'prov-sara-01',
  name: 'سارة الجهني',
  email: 'sara.juhani@alulabeauty.sa',
  phone: '0555123456',
  bio: 'خبيرة مكياج وتصفيف شعر محترفة بخبرة تزيد عن ٧ سنوات في تجميل الأعراس والمناسبات بالعلا. متميزة بإطلالات ناعمة وفخمة تبرز ملامح الجمال الطبيعي.',
  image: '/s1.png',
  experience: '٧ سنوات خبرة',
  cityId: 'alula',
  cityName: 'العلا',
  serviceAreas: ['حي العزيزية', 'حي الصخيرات', 'حي المابيات', 'حي الورود'],
  workingHoursText: 'من الأحد إلى السبت (ما عدا الاثنين والجمعة)',
  workingHours: [
    { dayIndex: 0, dayName: 'الأحد', isWorking: true, startTime: '09:00', endTime: '19:00' },
    { dayIndex: 1, dayName: 'الاثنين', isWorking: false, startTime: '09:00', endTime: '18:00' },
    { dayIndex: 2, dayName: 'الثلاثاء', isWorking: true, startTime: '09:00', endTime: '19:00' },
    { dayIndex: 3, dayName: 'الأربعاء', isWorking: true, startTime: '09:00', endTime: '19:00' },
    { dayIndex: 4, dayName: 'الخميس', isWorking: true, startTime: '09:00', endTime: '21:00' },
    { dayIndex: 5, dayName: 'الجمعة', isWorking: false, startTime: '14:00', endTime: '21:00' },
    { dayIndex: 6, dayName: 'السبت', isWorking: true, startTime: '10:00', endTime: '20:00' },
  ],
  serviceIds: ['makeup-bride', 'makeup-evening', 'hair-wedding'],
  services: [
    { serviceId: 'makeup-bride', price: 550, estimatedDuration: 'ساعتان ونصف', isEnabled: true },
    { serviceId: 'makeup-evening', price: 400, estimatedDuration: 'ساعة ونصف', isEnabled: true },
    { serviceId: 'hair-wedding', price: 380, estimatedDuration: 'ساعة ونصف', isEnabled: true },
  ],
  portfolio: ['/مكياج.jpg', '/شعر.jpg', '/s1.png'],
  certificates: ['شهادة أكاديمية التجميل السعودية - ٢٠٢١', 'دورة التجميل الاحترافي لعرائس العلا - ٢٠٢٣'],
  status: 'approved',
  rating: 4.9,
  reviewsCount: 128,
  createdAt: '2024-01-15',
  termsAcceptedVersion: '1.2',
  termsAcceptedDate: '2024-01-15 10:30 AM',
}

// ─── Initial Provider Bookings ──────────────────────────────────────────────

export const mockInitialBookings: Booking[] = [
  {
    id: 'bk-101',
    bookingNumber: 'ALU-8921',
    customerName: 'أمل العلي',
    customerPhone: '0501122334',
    customerAvatar: '/placeholder-user.jpg',
    serviceId: 'makeup-bride',
    serviceName: 'مكياج عروس ملكي',
    categoryName: 'مكياج',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'غداً، ١٥ سبتمبر',
    time: '٠٥:٠٠ مساءً',
    city: 'العلا',
    area: 'حي العزيزية',
    detailedAddress: 'شارع الملك عبد العزيز، فيلا رقم ١٢، بجوار المسجد',
    price: 550,
    paymentMethod: 'apple_pay',
    paymentStatus: 'paid',
    status: 'pending',
    notes: 'الرجاء الحضور قبل موعد الحفل بساعة، وتفضيل ألوان النود.',
    createdAt: '2026-09-01T10:15:00Z',
  },
  {
    id: 'bk-102',
    bookingNumber: 'ALU-8922',
    customerName: 'نورة العنزي',
    customerPhone: '0544332211',
    serviceId: 'makeup-evening',
    serviceName: 'مكياج سهرة فخم',
    categoryName: 'مكياج',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'الخميس، ١٨ سبتمبر',
    time: '٠٧:٣٠ مساءً',
    city: 'العلا',
    area: 'حي الصخيرات',
    detailedAddress: 'حي الصخيرات - مجمع الفلل السكنية شقة ٤',
    price: 400,
    paymentMethod: 'card',
    paymentStatus: 'paid',
    status: 'pending',
    notes: 'تركيب رموش كثيفة من فضلكم.',
    createdAt: '2026-09-01T12:30:00Z',
  },
  {
    id: 'bk-103',
    bookingNumber: 'ALU-8890',
    customerName: 'مريم الشمري',
    customerPhone: '0566778899',
    serviceId: 'hair-wedding',
    serviceName: 'تسريحة شعر عروس / مناسبات',
    categoryName: 'شعر',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'الجمعة، ١٩ سبتمبر',
    time: '٠٤:٠٠ مساءً',
    city: 'العلا',
    area: 'حي المابيات',
    detailedAddress: 'شارع الأمير سلطان - بيت عائلة الشمري',
    price: 380,
    paymentMethod: 'cash',
    paymentStatus: 'cash_on_delivery',
    status: 'confirmed',
    notes: 'تسريحة ويفي مرفوعة نص رفعة مع طرحة.',
    createdAt: '2026-08-30T14:20:00Z',
  },
  {
    id: 'bk-104',
    bookingNumber: 'ALU-8854',
    customerName: 'عبير البلوي',
    customerPhone: '0511224455',
    serviceId: 'makeup-evening',
    serviceName: 'مكياج سهرة فخم',
    categoryName: 'مكياج',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'الأحد، ٢١ سبتمبر',
    time: '٠٨:٠٠ مساءً',
    city: 'العلا',
    area: 'حي الورود',
    detailedAddress: 'حي الورود، منزل رقم ٨٨',
    price: 400,
    paymentMethod: 'stc_pay',
    paymentStatus: 'paid',
    status: 'confirmed',
    createdAt: '2026-08-28T09:10:00Z',
  },
  {
    id: 'bk-105',
    bookingNumber: 'ALU-8760',
    customerName: 'فاطمة الحربي',
    customerPhone: '0599887766',
    serviceId: 'makeup-bride',
    serviceName: 'مكياج عروس ملكي',
    categoryName: 'مكياج',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'السبت، ٠٥ سبتمبر',
    time: '٠٣:٠٠ مساءً',
    city: 'العلا',
    area: 'المدينة القديمة',
    detailedAddress: 'البلدة القديمة - فندق منتجع العلا',
    price: 550,
    paymentMethod: 'apple_pay',
    paymentStatus: 'paid',
    status: 'completed',
    createdAt: '2026-08-20T11:00:00Z',
  },
  {
    id: 'bk-106',
    bookingNumber: 'ALU-8712',
    customerName: 'ريم القحطاني',
    customerPhone: '0533221100',
    serviceId: 'hair-wedding',
    serviceName: 'تسريحة شعر عروس / مناسبات',
    categoryName: 'شعر',
    providerId: 'prov-sara-01',
    providerName: 'سارة الجهني',
    date: 'الأربعاء، ٠٢ سبتمبر',
    time: '٠٦:٠٠ مساءً',
    city: 'العلا',
    area: 'حي العزيزية',
    price: 380,
    paymentMethod: 'card',
    paymentStatus: 'pending',
    status: 'cancelled',
    notes: 'تم الإلغاء من قبل العميلة لظروف سفر طارئة.',
    createdAt: '2026-08-18T16:45:00Z',
  },
]

// ─── Initial Service Requests ───────────────────────────────────────────────

export const mockInitialServiceRequests: ServiceRequest[] = [
  {
    id: 'req-01',
    providerId: 'prov-sara-01',
    serviceName: 'تركيب رموش دائم 6D',
    categoryId: 'makeup',
    description: 'خدمة تركيب رموش شعرة شعرة بتقنية احترافية تدوم حتى ٤ أسابيع.',
    estimatedDuration: 'ساعة ونصف',
    status: 'pending',
    createdAt: '2026-08-29',
  },
]

// ─── Terms & Conditions Metadata ───────────────────────────────────────────

export const mockTermsInfo: TermsInfo = {
  version: '1.2',
  lastUpdated: '٠١ يناير ٢٠٢٦',
  title: 'الشروط والأحكام الخاصة بخبيرات التجميل — العلا بيوتي هوم',
  summary: [
    'التزام الخبيرة بالمواعيد المحددة مع العميلات والجودة العالية للخدمة.',
    'عدم فرض أي رسوم إضافية خارج الأسعار المعروضة في المنصة.',
    'المحافظة على سرية بيانات العميلات واحترام الخصوصية المنزليّة.',
    'أن تكون جميع المواد والأدوات المستخدمة أصلية ومعقمة ومطابقة لمعايير الصحة.',
    'تلتزم الخبيرة بإخطار المنصة في حال التعذر عن تنفيذ أي حجز قبل ٢٤ ساعة على الأقل.',
  ],
  fullText: `مرحباً بكِ في منصة العلا بيوتي هوم. إن انضمامكِ كخبيرة تجميل معتمدة يعبر عن موافقتك الكاملة على كافة الشروط والأحكام التالية:

١. الشروط العامة للانضمام:
- يجب أن تكون الخبيرة حاصلة على المؤهلات أو الخبرة الكافية لتقديم خدمات التجميل.
- خضوع الحساب لمراجعة إدارة المنصة والتحقق من الهوية والأعمال المرفقة.
- الحسابات قيد المراجعة لا تظهر للعميلات حتى صدور الموافقة الرسمية.

٢. الأسعار والخدمات:
- تحدد الخبيرة أسعار خدماتها بحرية ضمن نطاق الخدمات المعتمدة من الإدارة.
- في حال تقديم اقتراح لخدمة جديدة، تخضع الخدمة للمراجعة والقبول من الإدارة قبل إتاحتها.

٣. الحجوزات والمواعيد:
- يحق للخبيرة قبول أو رفض طلبات الحجز المقدمة إليها خلال فترة زمنية مناسبة.
- عند قبول الحجز، تصبح الخبيرة ملزمة بالوصول إلى موقع العميلة في الوقت المحدد.

٤. السلامة والنظافة:
- الالتزام التام بتعقيم الأدوات واستخدام أدوات ذات استخدام واحد عندما يتطلب الأمر.`,
}
