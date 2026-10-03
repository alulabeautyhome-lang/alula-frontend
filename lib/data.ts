// ─── Service Categories ────────────────────────────────────────────────────

export const services = [
  {
    id: 'makeup',
    slug: 'makeup',
    name: 'مكياج',
    subtitle: 'إطلالات تبرز جمالك',
    description: 'خدمات المكياج المتوفرة لدى خبيرات التجميل في العلا. من مكياج السهرات إلى مكياج الأعراس والمناسبات اليومية.',
    image: '/مكياج.jpg',
    count: '٢٤ خبيرة',
    providerCount: 24,
    tone: 'soft',
  },
  {
    id: 'hair',
    slug: 'hair',
    name: 'شعر',
    subtitle: 'أناقة تنساب معك',
    description: 'تصفيف وعناية بالشعر على أعلى مستوى من خبيرات متخصصات في تسريحات الأعراس والعناية اليومية.',
    image: '/شعر.jpg',
    count: '١٨ خبيرة',
    providerCount: 18,
    tone: 'peach',
  },
  {
    id: 'body-care',
    slug: 'body-care',
    name: 'عناية بالجسم',
    subtitle: 'راحة واسترخاء',
    description: 'جلسات عناية شاملة بالجسم تشمل تقشير البشرة والمساج والعلاجات الطبيعية في راحة منزلك.',
    image: '/عناية باالجسم.jpg',
    count: '١٢ خبيرة',
    providerCount: 12,
    tone: 'sand',
  },
  {
    id: 'henna',
    slug: 'henna',
    name: 'نقش حنا',
    subtitle: 'نقوش تروي الأصالة',
    description: 'فن النقش بالحناء بأنامل ماهرة تجمع بين التراث الأصيل والتصاميم العصرية.',
    image: '/حنا.jpg',
    count: '٩ خبيرات',
    providerCount: 9,
    tone: 'rose',
  },
  {
    id: 'natural-oils',
    slug: 'natural-oils',
    name: 'زيوت طبيعية وحنا وسدر',
    subtitle: 'عناية مستوحاة من الطبيعة',
    description: 'علاجات طبيعية بالزيوت العربية الأصيلة والسدر والحناء لتغذية الشعر والبشرة.',
    image: '/زيوت طبيعية وحنا سدر.jpg',
    count: '١٥ خبيرة',
    providerCount: 15,
    tone: 'soft',
  },
]

// ─── Providers ──────────────────────────────────────────────────────────────

// offDays: day-of-week numbers (0=Sun,1=Mon,...,6=Sat) that are holidays
export const providers = [
  {
    id: 'sara',
    name: 'سارة الجهني',
    role: 'خبيرة مكياج وتصفيف',
    rating: '٤.٩',
    reviews: '١٢٨',
    image: '/s1.png',
    location: 'حي العزيزية، العلا',
    price: 'من ٣٥٠ ر.س',
    accent: 'rose',
    bio: 'خبيرة مكياج محترفة بخبرة تزيد عن ٧ سنوات في تجميل الأعراس والمناسبات، متميزة بإطلالات ناعمة وفخمة تبرز ملامح الجمال الطبيعي.',
    experience: '٧ سنوات خبرة',
    serviceAreas: ['حي العزيزية', 'حي الصخيرات', 'حي المابيات', 'حي الورود'],
    workingDays: 'من الأحد إلى السبت (ما عدا الاثنين والجمعة)',
    workingHours: '٠٩:٠٠ ص - ٠٧:٠٠ م',
    serviceIds: ['makeup', 'hair'],
    availableTimes: ['09:00', '11:00', '13:00', '15:00', '17:00'],
    blockedTimes: { '2026-09-15': ['11:00', '15:00'], '2026-09-16': ['09:00'] } as Record<string, string[]>,
    offDays: [1, 5], // الاثنين والجمعة عطلة
    portfolio: ['/مكياج.jpg', '/شعر.jpg', '/s1.png'],
    mockReviews: [
      { id: '1', author: 'أمل العلي', rating: 5, date: 'منذ يومين', comment: 'شغل رائع جداً ومتقن، مكياج هادي وفخم وثبت طول المناسبة! شكراً سارة ❤️' },
      { id: '2', author: 'نورة العنزي', rating: 5, date: 'منذ أسبوع', comment: 'تعامل راقي جداً والتزام تام بالموعد. التسريحة أبدعت فيها 👏' },
      { id: '3', author: 'منى الحربي', rating: 4, date: 'منذ أسبوعين', comment: 'تجربة ممتازة ونتائج مرضية جداً.' }
    ]
  },
  {
    id: 'nouf',
    name: 'نوف العتيبي',
    role: 'متخصصة عناية بالبشرة',
    rating: '٤.٨',
    reviews: '٩٤',
    image: '/s2.png',
    location: 'حي الصخيرات، العلا',
    price: 'من ٢٨٠ ر.س',
    accent: 'sand',
    bio: 'متخصصة في العناية بالبشرة والجلسات العلاجية الطبيعية باستخدام أجود المواد الطبيعية.',
    experience: '٥ سنوات خبرة',
    serviceAreas: ['حي الصخيرات', 'حي النخيل', 'حي الربوة'],
    workingDays: 'من السبت إلى الخميس (ما عدا الجمعة)',
    workingHours: '١٠:٠٠ ص - ٠٦:٠٠ م',
    serviceIds: ['body-care', 'natural-oils'],
    availableTimes: ['10:00', '12:00', '14:00', '16:00'],
    blockedTimes: { '2026-09-15': ['14:00'] } as Record<string, string[]>,
    offDays: [5], // الجمعة عطلة
    portfolio: ['/عناية باالجسم.jpg', '/زيوت طبيعية وحنا سدر.jpg', '/s2.png'],
    mockReviews: [
      { id: '1', author: 'ريم الشمري', rating: 5, date: 'منذ ٣ أيام', comment: 'جلسة مساج وعناية خيالية! استرخاء تام ومنتج طبيعي ورائع.' },
      { id: '2', author: 'أسماء القحطاني', rating: 5, date: 'منذ أسبوعين', comment: 'نوف خبيرة محترفة وتعطي نصائح قيمة للبشرة.' }
    ]
  },
  {
    id: 'lama',
    name: 'لمى الحربي',
    role: 'خبيرة أظافر وحنا',
    rating: '٥.٠',
    reviews: '٧٦',
    image: '/s3.png',
    location: 'حي المابيات، العلا',
    price: 'من ١٨٠ ر.س',
    accent: 'peach',
    bio: 'فنانة في نقش الحناء والعناية بالأظافر بأساليب تقليدية وعصرية تجمع بين الأصالة والابتكار.',
    experience: '٤ سنوات خبرة',
    serviceAreas: ['حي المابيات', 'المدينة القديمة', 'حي الجديد'],
    workingDays: 'من الأحد إلى الخميس',
    workingHours: '٠٩:٠٠ ص - ٠٧:٠٠ م',
    serviceIds: ['henna', 'natural-oils'],
    availableTimes: ['09:00', '11:00', '14:00', '16:00', '18:00'],
    blockedTimes: {} as Record<string, string[]>,
    offDays: [5, 6], // الجمعة والسبت عطلة
    portfolio: ['/حنا.jpg', '/زيوت طبيعية وحنا سدر.jpg', '/s3.png'],
    mockReviews: [
      { id: '1', author: 'عبير البلوي', rating: 5, date: 'منذ ٤ أيام', comment: 'نقش الحناء خيالي والدقة ما شاء الله تبارك الله 😍' }
    ]
  },
  {
    id: 'nora',
    name: 'نورة الشمري',
    role: 'خبيرة مكياج وعناية',
    rating: '٤.٧',
    reviews: '٦٣',
    image: '/s1.png',
    location: 'حي الورود، العلا',
    price: 'من ٢٥٠ ر.س',
    accent: 'rose',
    bio: 'خبيرة تجميل شاملة تقدم خدمات المكياج والعناية بالجسم بأحدث الصيحات والأساليب.',
    experience: '٦ سنوات خبرة',
    serviceAreas: ['حي الورود', 'حي العزيزية', 'حي الصخيرات'],
    workingDays: 'من الثلاثاء إلى الأحد (ما عدا الاثنين)',
    workingHours: '١٠:٠٠ ص - ٠٧:٠٠ م',
    serviceIds: ['makeup', 'body-care'],
    availableTimes: ['10:00', '12:00', '15:00', '17:00'],
    blockedTimes: { '2026-09-16': ['10:00', '12:00'] } as Record<string, string[]>,
    offDays: [1], // الاثنين عطلة
    portfolio: ['/مكياج.jpg', '/عناية باالجسم.jpg'],
    mockReviews: [
      { id: '1', author: 'هند الدوسري', rating: 5, date: 'منذ ٥ أيام', comment: 'مكياج ناعم يجنن ونفسيتها عسل 💕' }
    ]
  },
  {
    id: 'reem',
    name: 'ريم القحطاني',
    role: 'خبيرة تصفيف وعناية بالشعر',
    rating: '٤.٦',
    reviews: '٨١',
    image: '/s2.png',
    location: 'حي العزيزية، العلا',
    price: 'من ٣٢٠ ر.س',
    accent: 'sand',
    bio: 'متخصصة في تصفيف الشعر للأعراس والمناسبات مع خبرة فائقة في علاجات الشعر الطبيعية.',
    experience: '٨ سنوات خبرة',
    serviceAreas: ['حي العزيزية', 'حي الربوة', 'حي النخيل'],
    workingDays: 'من السبت إلى الخميس (ما عدا الجمعة)',
    workingHours: '٠٩:٠٠ ص - ٠٥:٠٠ م',
    serviceIds: ['hair', 'natural-oils'],
    availableTimes: ['09:00', '11:00', '13:00', '16:00'],
    blockedTimes: {} as Record<string, string[]>,
    offDays: [5], // الجمعة عطلة
    portfolio: ['/شعر.jpg', '/زيوت طبيعية وحنا سدر.jpg'],
    mockReviews: [
      { id: '1', author: 'لولوة المطيري', rating: 4, date: 'منذ أسبوع', comment: 'تسريحة ثابتة ورائعة حتى نهاية الحفل.' }
    ]
  },
  {
    id: 'huda',
    name: 'هدى المطيري',
    role: 'خبيرة عناية شاملة',
    rating: '٤.٨',
    reviews: '٥٢',
    image: '/s3.png',
    location: 'حي الصخيرات، العلا',
    price: 'من ٢٢٠ ر.س',
    accent: 'peach',
    bio: 'تقدم خدمات متكاملة تشمل الحناء والزيوت الطبيعية والعناية بالجسم في جو من الاسترخاء.',
    experience: '٥ سنوات خبرة',
    serviceAreas: ['حي الصخيرات', 'حي المابيات', 'المدينة القديمة'],
    workingDays: 'من الثلاثاء إلى الأحد (ما عدا الاثنين والجمعة)',
    workingHours: '١٠:٠٠ ص - ٠٦:٠٠ م',
    serviceIds: ['henna', 'body-care', 'natural-oils'],
    availableTimes: ['10:00', '13:00', '15:00', '17:00'],
    blockedTimes: { '2026-09-15': ['10:00'] } as Record<string, string[]>,
    offDays: [1, 5], // الاثنين والجمعة عطلة
    portfolio: ['/حنا.jpg', '/عناية باالجسم.jpg', '/زيوت طبيعية وحنا سدر.jpg'],
    mockReviews: [
      { id: '1', author: 'فاطمة السالم', rating: 5, date: 'منذ ٣ أيام', comment: 'خدمة راقية ونظافة عالية وتعامل يفتح النفس!' }
    ]
  },
]

// ─── Provider–Service Prices & Durations ────────────────────────────────────
// providerServices[providerId][serviceId] = { price, duration }

export const providerServices: Record<string, Record<string, { price: number; duration: string }>> = {
  sara: {
    makeup: { price: 500, duration: 'ساعتان' },
    hair:   { price: 380, duration: 'ساعة ونصف' },
  },
  nouf: {
    'body-care':    { price: 280, duration: 'ساعة' },
    'natural-oils': { price: 240, duration: '٤٥ دقيقة' },
  },
  lama: {
    henna:          { price: 180, duration: 'ساعة' },
    'natural-oils': { price: 200, duration: '٤٥ دقيقة' },
  },
  nora: {
    makeup:      { price: 350, duration: 'ساعة ونصف' },
    'body-care': { price: 260, duration: 'ساعة' },
  },
  reem: {
    hair:           { price: 320, duration: 'ساعة ونصف' },
    'natural-oils': { price: 280, duration: 'ساعة' },
  },
  huda: {
    henna:          { price: 160, duration: 'ساعة' },
    'body-care':    { price: 220, duration: 'ساعة' },
    'natural-oils': { price: 190, duration: '٤٥ دقيقة' },
  },
}

// ─── AlUla Neighbourhoods ───────────────────────────────────────────────────

export const alulaAreas = [
  'حي العزيزية',
  'حي الصخيرات',
  'حي المابيات',
  'حي الورود',
  'حي النخيل',
  'حي الربوة',
  'حي الجديد',
  'المدينة القديمة',
]

// ─── Bookings ───────────────────────────────────────────────────────────────

export const bookings = [
  { service: 'مكياج سهرة', provider: 'سارة الجهني', date: 'الخميس، ٢٨ نوفمبر', time: '٠٧:٠٠ مساءً', status: 'بانتظار التأكيد', tone: 'warning' },
  { service: 'عناية بالبشرة', provider: 'نوف العتيبي', date: 'السبت، ٣٠ نوفمبر', time: '٠٤:٣٠ مساءً', status: 'مؤكد', tone: 'success' },
]

// ─── Helpers ────────────────────────────────────────────────────────────────

export function getServiceBySlug(slug: string) {
  return services.find(s => s.slug === slug) ?? null
}

export function getProviderById(id: string) {
  return providers.find(p => p.id === id) ?? null
}

export function getProvidersByServiceId(serviceId: string) {
  return providers.filter(p => p.serviceIds.includes(serviceId))
}

export function getProviderServiceInfo(providerId: string, serviceId: string) {
  return providerServices[providerId]?.[serviceId] ?? null
}

// ─── Booking date options (mock — relative to today) ────────────────────────

export function getMockDates(): { label: string; iso: string; dayOfWeek: number; dayName: string }[] {
  const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
  const months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
  const out: { label: string; iso: string; dayOfWeek: number; dayName: string }[] = []
  for (let i = 1; i <= 10; i++) {
    const d = new Date()
    d.setDate(d.getDate() + i)
    // Use local date parts to avoid UTC offset shifting the date (e.g., UTC+3 at midnight)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    const iso = `${year}-${month}-${day}`
    const dayOfWeek = d.getDay()
    const dayName = days[dayOfWeek]
    const label = `${dayName}، ${d.getDate()} ${months[d.getMonth()]}`
    out.push({ label, iso, dayOfWeek, dayName })
  }
  return out
}
