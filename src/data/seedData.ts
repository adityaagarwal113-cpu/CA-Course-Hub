import { 
  Course, 
  Combo, 
  Faculty, 
  Provider, 
  Order, 
  Announcement, 
  MarketplaceCategory, 
  SubjectConfig, 
  HeroBannerConfig,
  UpdateItem,
  ResourceArticle,
  TrustPoint,
  HowItWorksStep,
  StudentTestimonial,
  FaqItem,
  PromoOffer,
  LegalPageContent,
  HomepageSectionConfig,
  SeoConfig,
  MediaItem,
  SupportTicket,
  RefundRequest,
  AdminUser,
  ProviderSettlementRecord,
  BannerItem,
  NavigationConfig,
  PageView
} from '../types';

export const SEED_PROVIDERS: Provider[] = [
  {
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    websiteUrl: 'https://vsmartacademy.com',
    contactName: 'Ramesh Varma',
    contactEmail: 'partners@vsmartacademy.com',
    contactPhone: '+91 88888 83333',
    integrationType: 'API',
    orderProcess: 'Automated batch processing every 2 hours with direct drive access provisioning.',
    activationProcess: 'Serial key generated and emailed to student with VSmart player download link.',
    active: true,
    logoUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=150&auto=format&fit=crop&q=80',
    description: 'Premier CA training academy with leading faculty network across India.',
    rating: 4.9,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    websiteUrl: 'https://aldine.edu.in',
    contactName: 'Sanjay Mittal',
    contactEmail: 'support@aldine.edu.in',
    contactPhone: '+91 11 4800 6600',
    integrationType: 'Direct Affiliate',
    orderProcess: 'Direct partner dispatch for physical books; instant cloud drive sync.',
    activationProcess: 'Aldine LMS credential generated within 12 hours of order confirmation.',
    active: true,
    logoUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&auto=format&fit=crop&q=80',
    description: 'Pioneers in Satellite and Cloud-based CA coaching founded by CA Praveen Sharma.',
    rating: 4.8,
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-02-10T14:00:00.000Z',
  },
  {
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    websiteUrl: 'https://bbvirtuals.com',
    contactName: 'Arjun Sen',
    contactEmail: 'admissions@bbvirtuals.com',
    contactPhone: '+91 99200 44555',
    integrationType: 'Manual',
    orderProcess: 'Partner portal CSV sync processed daily at 11 AM and 6 PM.',
    activationProcess: 'WhatsApp notification with encrypted video software key and courier tracking.',
    active: true,
    logoUrl: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=150&auto=format&fit=crop&q=80',
    description: 'Exclusive learning hub for Direct Tax, Indirect Tax & Financial Reporting.',
    rating: 4.9,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-02-20T09:00:00.000Z',
  },
  {
    providerId: 'prov_swapnil',
    providerName: 'Swapnil Patni Classes (SPC)',
    websiteUrl: 'https://swapnilpatni.com',
    contactName: 'Kunal Shinde',
    contactEmail: 'help@swapnilpatni.com',
    contactPhone: '+91 90118 51700',
    integrationType: 'Coupon',
    orderProcess: 'Express batch sync with SPC LMS cloud servers.',
    activationProcess: 'One-click activation token emailed instantly to student email.',
    active: true,
    logoUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=150&auto=format&fit=crop&q=80',
    description: 'Nationwide acclaimed institution for CA Foundation, Inter and Final modules.',
    rating: 4.7,
    createdAt: '2026-01-18T10:00:00.000Z',
    updatedAt: '2026-02-22T11:00:00.000Z',
  }
];

export const SEED_FACULTIES: Faculty[] = [
  {
    facultyId: 'fac_praveen_sharma',
    facultyName: 'CA Praveen Sharma',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    subjects: ['Financial Reporting (FR)', 'Advanced Accounting'],
    levels: ['CA Final', 'CA Intermediate'],
    imageUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&auto=format&fit=crop&q=80',
    description: 'Known as the "Godfather of Accounts". Over 25+ years of teaching excellence and 150+ All India Rankers mentored.',
    active: true,
    experience: '25+ Years',
    designation: 'FCA, Senior Accounts Mentor',
    popularCoursesCount: 6,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    facultyId: 'fac_bhanwar_borana',
    facultyName: 'CA Bhanwar Borana (BB Sir)',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    subjects: ['Direct Tax Laws & International Taxation (DT)', 'Income Tax'],
    levels: ['CA Final', 'CA Intermediate'],
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    description: 'Renowned DT specialist famous for compact charts, memory codes, and 100% case-law clarity.',
    active: true,
    experience: '12+ Years',
    designation: 'FCA, Direct Tax Expert',
    popularCoursesCount: 5,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    facultyId: 'fac_kapil_goyal',
    facultyName: 'CA Kapil Goyal',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    subjects: ['Advanced Auditing & Professional Ethics (Audit)'],
    levels: ['CA Final', 'CA Intermediate'],
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    description: 'Master of Standards on Auditing (SAs) with mnemonic-driven memorization technique.',
    active: true,
    experience: '10+ Years',
    designation: 'FCA, Audit Specialist',
    popularCoursesCount: 4,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    facultyId: 'fac_vishal_bhattad',
    facultyName: 'CA Vishal Bhattad',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    subjects: ['Indirect Tax Laws (GST & Customs)'],
    levels: ['CA Final', 'CA Intermediate'],
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    description: 'The "IDT Guru" famous for visual flowcharts, 3D animations, and simplifying complex GST provisions.',
    active: true,
    experience: '14+ Years',
    designation: 'FCA, IDT Specialist',
    popularCoursesCount: 7,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    facultyId: 'fac_shubham_singhal',
    facultyName: 'CA Shubham Singhal',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    subjects: ['Corporate & Economic Laws', 'Business Laws'],
    levels: ['CA Final', 'CA Intermediate', 'CA Foundation'],
    imageUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&auto=format&fit=crop&q=80',
    description: 'AIR 4 CA Finalist, author of the bestselling "The Ultimate Solution" law summary books.',
    active: true,
    experience: '7+ Years',
    designation: 'ACA, AIR 4, Law Mentor',
    popularCoursesCount: 5,
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-02-18T12:00:00.000Z',
  },
  {
    facultyId: 'fac_atul_agarwal',
    facultyName: 'CA Atul Agarwal (AIR 1)',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    subjects: ['Advanced Financial Management (AFM)', 'FR'],
    levels: ['CA Final'],
    imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    description: 'All India Rank 1 in CA Final and CA Inter. Comprehensive conceptual coverage with practical exam tricks.',
    active: true,
    experience: '6+ Years',
    designation: 'FCA, AIR 1 CA Final & Inter',
    popularCoursesCount: 4,
    createdAt: '2026-01-14T10:00:00.000Z',
    updatedAt: '2026-02-20T12:00:00.000Z',
  },
  {
    facultyId: 'fac_swapnil_patni',
    facultyName: 'CA Swapnil Patni',
    providerId: 'prov_swapnil',
    providerName: 'Swapnil Patni Classes (SPC)',
    subjects: ['Cost & Management Accounting', 'Strategic Management', 'Quantitative Aptitude'],
    levels: ['CA Foundation', 'CA Intermediate'],
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    description: 'Dynamic mentor with 350+ rankers taught across India in Costing, EIS-SM, and Foundation Maths.',
    active: true,
    experience: '15+ Years',
    designation: 'FCA, Renowned Motivator',
    popularCoursesCount: 6,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-02-21T12:00:00.000Z',
  }
];

export const SEED_COURSES: Course[] = [
  {
    courseId: 'crs_final_fr_ps',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    subject: 'Financial Reporting (FR)',
    facultyId: 'fac_praveen_sharma',
    facultyName: 'CA Praveen Sharma',
    courseName: 'CA Final Financial Reporting Regular Comprehensive Batch',
    level: 'CA Final',
    mode: 'Google Drive',
    attempt: 'May 2026 / Nov 2026',
    views: '1.5 Views',
    validity: '12 Months',
    mrp: 14500,
    partnerPrice: 11999,
    discountAmount: 2501,
    discountPercentage: 17,
    courseType: 'Regular',
    description: 'Complete 280+ hours in-depth coverage of Ind AS with ICAI study material questions, past RTPs, MTPs, and color-coded conceptual notes.',
    imageUrl: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600&auto=format&fit=crop&q=80',
    providerCourseUrl: 'https://aldine.edu.in/courses/ca-final-fr',
    active: true,
    featured: true,
    badges: ['Most Popular', 'Recommended', 'Popular Faculty'],
    tags: ['IndAS', 'FirstTimeTakers', 'ConceptMastery'],
    bestFor: ['First-time CA Final students aiming for 70+ in FR with zero prior Ind AS knowledge'],
    availability: 'Available',
    booksIncluded: '4 Hardcopy Volumes + Classwork Compiler',
    language: 'Hinglish (Hindi + English)',
    totalHours: 285,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-25T12:00:00.000Z',
  },
  {
    courseId: 'crs_final_dt_bb',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    subject: 'Direct Tax Laws & International Taxation',
    facultyId: 'fac_bhanwar_borana',
    facultyName: 'CA Bhanwar Borana (BB Sir)',
    courseName: 'CA Final Direct Tax & International Tax Regular Batch',
    level: 'CA Final',
    mode: 'Google Drive',
    attempt: 'Nov 2026 / May 2027',
    views: '1.8 Views',
    validity: '12 Months',
    mrp: 13500,
    partnerPrice: 10499,
    discountAmount: 3001,
    discountPercentage: 22,
    courseType: 'Regular',
    description: 'Full Finance Act 2025 amended syllabus with BB Sir Compact Theory, Questioner Book, and Colored Summary Charts.',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    providerCourseUrl: 'https://bbvirtuals.com/ca-final-dt',
    active: true,
    featured: true,
    badges: ['Best Seller', 'Best Value', 'Top Rated'],
    tags: ['FinanceAct2025', 'InternationalTax', 'CompactCharts'],
    bestFor: ['Students targeting practical exemption in Direct Tax with summary memory codes'],
    availability: 'Available',
    booksIncluded: 'Compact 4.0 Books + Compiler + 25 Chart Set',
    language: 'Hinglish',
    totalHours: 230,
    createdAt: '2026-01-12T10:00:00.000Z',
    updatedAt: '2026-02-26T14:00:00.000Z',
  },
  {
    courseId: 'crs_final_afm_atul',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    subject: 'Advanced Financial Management (AFM)',
    facultyId: 'fac_atul_agarwal',
    facultyName: 'CA Atul Agarwal (AIR 1)',
    courseName: 'CA Final AFM Concept & Practical Booster Batch',
    level: 'CA Final',
    mode: 'Mobile App',
    attempt: 'May 2026 / Nov 2026',
    views: '2.0 Views',
    validity: '9 Months',
    mrp: 11000,
    partnerPrice: 8499,
    discountAmount: 2501,
    discountPercentage: 23,
    courseType: 'Regular',
    description: 'Learn AFM from AIR 1 with 100% past exam questions solved line-by-line using structured formula sheets and shortcuts.',
    imageUrl: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=600&auto=format&fit=crop&q=80',
    providerCourseUrl: 'https://bbvirtuals.com/ca-final-afm',
    active: true,
    featured: true,
    badges: ['Rank Booster', 'Fast Track'],
    tags: ['AIR1Formulas', 'Derivatives', 'Portfolio'],
    bestFor: ['Rank aspirants wanting step-by-step ICAI presentation secrets for practical numericals'],
    availability: 'Available',
    booksIncluded: 'Concept Book + Question Bank + Formula Sheet',
    language: 'Hinglish',
    totalHours: 180,
    createdAt: '2026-01-15T10:00:00.000Z',
    updatedAt: '2026-02-27T10:00:00.000Z',
  },
  {
    courseId: 'crs_final_audit_kapil',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    subject: 'Advanced Auditing & Professional Ethics',
    facultyId: 'fac_kapil_goyal',
    facultyName: 'CA Kapil Goyal',
    courseName: 'CA Final Audit Master Batch with SAs & Code of Ethics',
    level: 'CA Final',
    mode: 'Pen Drive',
    attempt: 'Nov 2026',
    views: '1.5 Views',
    validity: '12 Months',
    mrp: 10500,
    partnerPrice: 7999,
    discountAmount: 2501,
    discountPercentage: 24,
    courseType: 'Regular',
    description: 'Special emphasis on keywords, mnemonics, Standard of Auditing flowcharts, and answer writing presentation techniques.',
    imageUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: false,
    badges: ['Conceptual Focus'],
    tags: ['SAs', 'CodeOfEthics', 'DroneNotes'],
    bestFor: ['Students struggling with theoretical retention in Standards on Auditing'],
    availability: 'Available',
    booksIncluded: 'Audit Drone Book + MCQs Practice Manual',
    language: 'Hinglish',
    totalHours: 160,
    createdAt: '2026-01-18T10:00:00.000Z',
    updatedAt: '2026-02-24T12:00:00.000Z',
  },
  {
    courseId: 'crs_final_idt_vishal',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    subject: 'Indirect Tax Laws (GST & Customs)',
    facultyId: 'fac_vishal_bhattad',
    facultyName: 'CA Vishal Bhattad',
    courseName: 'CA Final IDT Super 50 Visual Regular Batch',
    level: 'CA Final',
    mode: 'Google Drive',
    attempt: 'May 2026 / Nov 2026',
    views: '1.8 Views',
    validity: '12 Months',
    mrp: 13000,
    partnerPrice: 9999,
    discountAmount: 3001,
    discountPercentage: 23,
    courseType: 'Regular',
    description: 'Master GST & Customs with famous 3D animated charts, case digests, and chapter-wise mock test series.',
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    badges: ['Most Popular', 'Recommended'],
    tags: ['GSTSpecialist', 'VisualLearning', '3DCharts'],
    bestFor: ['Visual learners who need deep GST case law analysis and real-world compliance insights'],
    availability: 'Available',
    booksIncluded: 'Color Chart Book + Questionnaire + Multi-Color Digest',
    language: 'Hinglish',
    totalHours: 210,
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-02-28T09:00:00.000Z',
  },
  {
    courseId: 'crs_inter_tax_bb',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    subject: 'Taxation (Income Tax + GST)',
    facultyId: 'fac_bhanwar_borana',
    facultyName: 'CA Bhanwar Borana (BB Sir)',
    courseName: 'CA Intermediate Taxation Regular Exam-Oriented Batch',
    level: 'CA Intermediate',
    mode: 'Google Drive',
    attempt: 'Sept 2026 / Jan 2027',
    views: '1.8 Views',
    validity: '9 Months',
    mrp: 11000,
    partnerPrice: 8499,
    discountAmount: 2501,
    discountPercentage: 23,
    courseType: 'Regular',
    description: '100% updated with Finance Act 2025, interactive concept notes, practical computing sessions, and test series.',
    imageUrl: 'https://images.unsplash.com/photo-1554224154-26032ffc0d07?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    booksIncluded: 'Inter Compact + Inter Questioner',
    language: 'Hinglish',
    totalHours: 190,
    createdAt: '2026-01-22T10:00:00.000Z',
    updatedAt: '2026-02-28T11:00:00.000Z',
  },
  {
    courseId: 'crs_inter_law_shubham',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    subject: 'Corporate & Other Laws',
    facultyId: 'fac_shubham_singhal',
    facultyName: 'CA Shubham Singhal',
    courseName: 'CA Inter Law Ultimate Solution Regular Batch',
    level: 'CA Intermediate',
    mode: 'Mobile App',
    attempt: 'Sept 2026 / Jan 2027',
    views: '2.0 Views',
    validity: '6 Months',
    mrp: 8500,
    partnerPrice: 6299,
    discountAmount: 2201,
    discountPercentage: 26,
    courseType: 'Regular',
    description: 'The acclaimed Ultimate Solution batch with memory storybooks, section-wise charts, and daily answer writing drills.',
    imageUrl: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    booksIncluded: 'The Ultimate Solution Book + Question Bank',
    language: 'Hinglish',
    totalHours: 140,
    createdAt: '2026-01-25T10:00:00.000Z',
    updatedAt: '2026-02-28T12:00:00.000Z',
  },
  {
    courseId: 'crs_inter_cost_swapnil',
    providerId: 'prov_swapnil',
    providerName: 'Swapnil Patni Classes (SPC)',
    subject: 'Cost and Management Accounting',
    facultyId: 'fac_swapnil_patni',
    facultyName: 'CA Swapnil Patni',
    courseName: 'CA Inter Costing Masterclass Batch',
    level: 'CA Intermediate',
    mode: 'Google Drive',
    attempt: 'Sept 2026 / Jan 2027',
    views: '1.5 Views',
    validity: '12 Months',
    mrp: 9500,
    partnerPrice: 7199,
    discountAmount: 2301,
    discountPercentage: 24,
    courseType: 'Regular',
    description: 'High energy conceptual lectures covering Standard Costing, Marginal Costing, and Budgets with 400+ practical problems.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: false,
    booksIncluded: 'Costing Magic Book Volume 1 & 2',
    language: 'Hinglish',
    totalHours: 165,
    createdAt: '2026-01-28T10:00:00.000Z',
    updatedAt: '2026-02-26T15:00:00.000Z',
  },
  {
    courseId: 'crs_found_math_swapnil',
    providerId: 'prov_swapnil',
    providerName: 'Swapnil Patni Classes (SPC)',
    subject: 'Quantitative Aptitude (Maths, Stats & LR)',
    facultyId: 'fac_swapnil_patni',
    facultyName: 'CA Swapnil Patni',
    courseName: 'CA Foundation Quantitative Aptitude Super Booster',
    level: 'CA Foundation',
    mode: 'Google Drive',
    attempt: 'June 2026 / Dec 2026',
    views: '2.0 Views',
    validity: '6 Months',
    mrp: 6500,
    partnerPrice: 4799,
    discountAmount: 1701,
    discountPercentage: 26,
    courseType: 'Regular',
    description: 'Calculator shortcuts, Logical Reasoning tricks, and Statistics formulas made crystal clear for non-maths students.',
    imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: false,
    booksIncluded: 'SPC Math Trick Book + 1500 MCQ Bank',
    language: 'Hinglish',
    totalHours: 120,
    createdAt: '2026-01-30T10:00:00.000Z',
    updatedAt: '2026-02-25T11:00:00.000Z',
  },
  {
    courseId: 'crs_found_law_shubham',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    subject: 'Business Laws',
    facultyId: 'fac_shubham_singhal',
    facultyName: 'CA Shubham Singhal',
    courseName: 'CA Foundation Business Laws Foundation Prodigy Batch',
    level: 'CA Foundation',
    mode: 'Mobile App',
    attempt: 'June 2026 / Dec 2026',
    views: '1.8 Views',
    validity: '6 Months',
    mrp: 5500,
    partnerPrice: 3999,
    discountAmount: 1501,
    discountPercentage: 27,
    courseType: 'Regular',
    description: 'Indian Regulatory Framework, Contract Act, Sale of Goods Act, and Companies Act with animated mnemonic diagrams.',
    imageUrl: 'https://images.unsplash.com/photo-1450133064473-71024230f91b?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    booksIncluded: 'Foundation Law Summary + Practice Book',
    language: 'Hinglish',
    totalHours: 95,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-28T13:00:00.000Z',
  }
];

export const SEED_COMBOS: Combo[] = [
  {
    comboId: 'cmb_final_grp1_power',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA + BB Virtuals',
    facultyId: 'fac_praveen_sharma',
    facultyName: 'CA Praveen Sharma & CA Atul Agarwal',
    comboName: 'CA Final Group 1 Power Combo (FR + AFM + Audit)',
    level: 'CA Final',
    includedCourses: [
      'Financial Reporting (CA Praveen Sharma)',
      'Advanced Financial Management (CA Atul Agarwal)',
      'Advanced Auditing & Ethics (CA Kapil Goyal)'
    ],
    subjects: ['Financial Reporting', 'Advanced Financial Management', 'Advanced Auditing'],
    mode: 'Google Drive',
    attempt: 'May 2026 / Nov 2026',
    views: '1.8 Views',
    validity: '12 Months',
    mrp: 36000,
    partnerPrice: 26999,
    discountAmount: 9001,
    discountPercentage: 25,
    description: 'Complete CA Final Group 1 preparation package from India’s foremost faculty panel with hardcopy books delivered to your doorstep.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    badges: ['Most Popular', 'Best Value', 'Recommended'],
    tags: ['Group1Full', 'HardcopyBooksSet', 'ExamReady'],
    bestFor: ['Students targeting CA Final Group 1 single-attempt clearance with complete study material'],
    availability: 'Available',
    booksIncluded: 'Complete 10-Book Physical Hardcopy Bundle',
    language: 'Hinglish',
    createdAt: '2026-01-20T10:00:00.000Z',
    updatedAt: '2026-02-28T10:00:00.000Z',
  },
  {
    comboId: 'cmb_final_tax_duo',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals + VSmart Academy',
    facultyId: 'fac_bhanwar_borana',
    facultyName: 'CA Bhanwar Borana & CA Vishal Bhattad',
    comboName: 'CA Final Direct Tax + Indirect Tax Super Combo (DT + IDT)',
    level: 'CA Final',
    includedCourses: [
      'Direct Tax Laws (CA Bhanwar Borana)',
      'Indirect Tax Laws (CA Vishal Bhattad)'
    ],
    subjects: ['Direct Tax Laws', 'Indirect Tax Laws (GST & Customs)'],
    mode: 'Google Drive',
    attempt: 'Nov 2026 / May 2027',
    views: '1.8 Views',
    validity: '12 Months',
    mrp: 26500,
    partnerPrice: 19499,
    discountAmount: 7001,
    discountPercentage: 26,
    description: 'The legendary "BB + VB" taxation combo. Total tax mastery covering all amendments, case laws, and visual summary charts.',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    badges: ['Best Seller', 'Biggest Discount', 'Popular Faculty'],
    tags: ['TaxationMasters', 'DTandIDT', 'CompactWallCharts'],
    bestFor: ['Students preparing for both Direct and Indirect Tax papers under Finance Act 2025'],
    availability: 'Available',
    booksIncluded: 'Compact Books + Color GST Charts + 2 Question Compilers',
    language: 'Hinglish',
    createdAt: '2026-01-22T10:00:00.000Z',
    updatedAt: '2026-02-28T14:00:00.000Z',
  },
  {
    comboId: 'cmb_final_both_grp_allstar',
    providerId: 'prov_vsmart',
    providerName: 'Multi-Academy Partner Syndicate',
    facultyId: 'fac_praveen_sharma',
    facultyName: 'Praveen Sharma, BB Sir, Vishal Bhattad, Kapil Goyal & Atul Agarwal',
    comboName: 'CA Final Both Groups Complete All-Star Mega Combo',
    level: 'CA Final',
    includedCourses: [
      'Financial Reporting (FR)',
      'Advanced Financial Management (AFM)',
      'Advanced Auditing & Ethics (Audit)',
      'Direct Tax Laws & Int. Tax (DT)',
      'Indirect Tax Laws (IDT)'
    ],
    subjects: ['FR', 'AFM', 'Audit', 'DT', 'IDT'],
    mode: 'Google Drive',
    attempt: 'May 2027 / Nov 2027',
    views: '2.0 Views',
    validity: '18 Months',
    mrp: 62500,
    partnerPrice: 44999,
    discountAmount: 17501,
    discountPercentage: 28,
    description: 'The ultimate one-stop solution for CA Final Both Groups. Highest partner savings guaranteed with zero-compromise faculty selection.',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    booksIncluded: 'Comprehensive 18-Volume Library + Full Mock Test Series',
    language: 'Hinglish',
    createdAt: '2026-01-25T10:00:00.000Z',
    updatedAt: '2026-02-28T15:00:00.000Z',
  },
  {
    comboId: 'cmb_inter_grp1_trio',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy + SPC',
    facultyId: 'fac_shubham_singhal',
    facultyName: 'CA Shubham Singhal, CA BB Sir & CA Swapnil Patni',
    comboName: 'CA Inter Group 1 Ranker Combo (Adv Acc + Law + Tax)',
    level: 'CA Intermediate',
    includedCourses: [
      'Advanced Accounting (Aldine / VSmart)',
      'Corporate & Other Laws (CA Shubham Singhal)',
      'Taxation: Income Tax & GST (CA Bhanwar Borana)'
    ],
    subjects: ['Advanced Accounting', 'Corporate Laws', 'Taxation'],
    mode: 'Google Drive',
    attempt: 'Sept 2026 / Jan 2027',
    views: '1.8 Views',
    validity: '12 Months',
    mrp: 29000,
    partnerPrice: 21499,
    discountAmount: 7501,
    discountPercentage: 26,
    description: 'All 3 subjects of CA Intermediate Group 1 prepared in structured sync with comprehensive test evaluation and doubt support.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
    active: true,
    featured: true,
    booksIncluded: 'Set of 9 Hardcopy Textbooks and Practice Compilers',
    language: 'Hinglish',
    createdAt: '2026-01-26T10:00:00.000Z',
    updatedAt: '2026-02-28T16:00:00.000Z',
  }
];

export const SEED_ORDERS: Order[] = [
  {
    orderId: 'ORD-2026-881',
    studentId: 'std_demo_1',
    studentName: 'Aditya Agarwal',
    studentEmail: 'adityaagarwal113@gmail.com',
    studentMobile: '+91 98765 43210',
    items: [
      {
        itemId: 'crs_final_fr_ps',
        productId: 'crs_final_fr_ps',
        providerId: 'prov_aldine',
        itemType: 'course',
        title: 'CA Final Financial Reporting Regular Comprehensive Batch',
        subject: 'Financial Reporting (FR)',
        facultyName: 'CA Praveen Sharma',
        level: 'CA Final',
        mode: 'Google Drive',
        attempt: 'May 2026 / Nov 2026',
        views: '1.5 Views',
        validity: '12 Months',
        mrp: 14500,
        partnerPrice: 11999,
      }
    ],
    checkoutInfo: {
      subject: 'Financial Reporting (FR)',
      faculty: 'CA Praveen Sharma',
      course: 'CA Final Financial Reporting Regular Comprehensive Batch',
      level: 'CA Final',
      mode: 'Google Drive',
      fullName: 'Aditya Agarwal',
      attempt: 'May 2026',
      email: 'adityaagarwal113@gmail.com',
      mobile: '+91 98765 43210',
      shippingAddress: 'Flat 402, Shanti Heights, Laxmi Nagar',
      landmark: 'Near Metro Pillar 38',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      pinCode: '110092',
      viewsAndValidity: '1.5 Views | 12 Months',
      mrp: 14500,
      partnerPrice: 11999,
      orderNotes: 'Please dispatch books via DTDC express.'
    },
    totalMrp: 14500,
    totalPartnerPrice: 11999,
    totalSavings: 2501,
    status: 'Dispatched',
    licenseKey: 'ALD-FR-2026-X889-V1',
    trackingNumber: 'DTDC-DL-8829104',
    courierPartner: 'DTDC Express Air',
    dispatchDate: '2026-02-27T10:30:00.000Z',
    providerNotes: 'Player download link and drive link dispatched to email. Books shipped.',
    createdAt: '2026-02-26T14:22:00.000Z',
    updatedAt: '2026-02-27T11:00:00.000Z',
  },
  {
    orderId: 'ORD-2026-882',
    studentId: 'std_demo_1',
    studentName: 'Aditya Agarwal',
    studentEmail: 'adityaagarwal113@gmail.com',
    studentMobile: '+91 98765 43210',
    items: [
      {
        itemId: 'cmb_final_tax_duo',
        productId: 'cmb_final_tax_duo',
        providerId: 'prov_bb',
        itemType: 'combo',
        title: 'CA Final Direct Tax + Indirect Tax Super Combo (DT + IDT)',
        subject: 'Direct Tax Laws & Indirect Tax Laws',
        facultyName: 'CA Bhanwar Borana & CA Vishal Bhattad',
        level: 'CA Final',
        mode: 'Google Drive',
        attempt: 'Nov 2026 / May 2027',
        views: '1.8 Views',
        validity: '12 Months',
        mrp: 26500,
        partnerPrice: 19499,
      }
    ],
    checkoutInfo: {
      subject: 'DT + IDT',
      faculty: 'CA Bhanwar Borana & CA Vishal Bhattad',
      course: 'CA Final Direct Tax + Indirect Tax Super Combo',
      level: 'CA Final',
      mode: 'Google Drive',
      fullName: 'Aditya Agarwal',
      attempt: 'Nov 2026',
      email: 'adityaagarwal113@gmail.com',
      mobile: '+91 98765 43210',
      shippingAddress: 'Flat 402, Shanti Heights, Laxmi Nagar',
      landmark: 'Near Metro Pillar 38',
      city: 'New Delhi',
      state: 'Delhi',
      country: 'India',
      pinCode: '110092',
      viewsAndValidity: '1.8 Views | 12 Months',
      mrp: 26500,
      partnerPrice: 19499,
      orderNotes: 'First phase prototype demo order.'
    },
    totalMrp: 26500,
    totalPartnerPrice: 19499,
    totalSavings: 7001,
    status: 'Key Sent',
    licenseKey: 'BB-VB-TAX-COMBO-9921',
    trackingNumber: 'BLUEDART-883199',
    courierPartner: 'BlueDart Surface',
    dispatchDate: '2026-02-28T09:15:00.000Z',
    providerNotes: 'Keys sent via email. Parcel packing underway.',
    createdAt: '2026-02-27T10:00:00.000Z',
    updatedAt: '2026-02-28T09:30:00.000Z'
  }
];

export const SEED_COUPONS: import('../types').Coupon[] = [
  {
    couponId: 'cpn_cachub500',
    couponCode: 'CACHUB500',
    discountType: 'FIXED',
    discountValue: 500,
    minimumOrderValue: 4000,
    validFrom: '2026-01-01T00:00:00.000Z',
    validUntil: '2026-12-31T23:59:59.000Z',
    usageLimit: 1000,
    usedCount: 142,
    perUserLimit: 2,
    active: true,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-02-15T12:00:00.000Z',
  },
  {
    couponId: 'cpn_ranker10',
    couponCode: 'RANKER10',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minimumOrderValue: 8000,
    maximumDiscount: 2000,
    validFrom: '2026-01-01T00:00:00.000Z',
    validUntil: '2026-12-31T23:59:59.000Z',
    usageLimit: 500,
    usedCount: 88,
    perUserLimit: 1,
    active: true,
    createdAt: '2026-01-10T10:00:00.000Z',
    updatedAt: '2026-02-20T10:00:00.000Z',
  },
  {
    couponId: 'cpn_combo1500',
    couponCode: 'COMBO1500',
    discountType: 'FIXED',
    discountValue: 1500,
    minimumOrderValue: 18000,
    validFrom: '2026-02-01T00:00:00.000Z',
    validUntil: '2026-12-31T23:59:59.000Z',
    usageLimit: 300,
    usedCount: 45,
    perUserLimit: 1,
    active: true,
    createdAt: '2026-02-01T10:00:00.000Z',
    updatedAt: '2026-02-25T10:00:00.000Z',
  }
];

export const SEED_REVIEWS: import('../types').CourseReview[] = [
  {
    reviewId: 'rev_1',
    studentId: 'std_demo_1',
    studentName: 'Aditya Agarwal',
    studentEmail: 'adityaagarwal113@gmail.com',
    productId: 'crs_final_fr_ps',
    productTitle: 'CA Final Financial Reporting Regular Comprehensive Batch',
    orderId: 'ORD-2026-881',
    rating: 5,
    title: 'Unmatched Conceptual Depth by Praveen Sharma Sir!',
    comment: 'Praveen Sharma Sir is truly the Godfather of Accounts. Every Ind AS question was dissected with full logical reasoning. The books provided are top notch and video player works smoothly.',
    isVerifiedPurchase: true,
    status: 'APPROVED',
    createdAt: '2026-02-28T10:00:00.000Z',
  },
  {
    reviewId: 'rev_2',
    studentId: 'std_demo_2',
    studentName: 'Priya Sharma (AIR 14)',
    studentEmail: 'priya.air@gmail.com',
    productId: 'crs_final_dt_bb',
    productTitle: 'CA Final Direct Tax & Int. Tax (DT) Regular Batch',
    orderId: 'ORD-2026-870',
    rating: 5,
    title: 'BB Sir makes Direct Tax super easy and fun!',
    comment: 'Compact charts and memory codes helped me retain all Section limits and case laws effortlessly. Scored 74 marks in DT thanks to BB Virtuals.',
    isVerifiedPurchase: true,
    status: 'APPROVED',
    createdAt: '2026-02-24T14:30:00.000Z',
  },
  {
    reviewId: 'rev_3',
    studentId: 'std_demo_3',
    studentName: 'Rohan Mehra',
    studentEmail: 'rohan.mehra@gmail.com',
    productId: 'cmb_final_tax_duo',
    productTitle: 'CA Final Direct Tax + Indirect Tax Super Combo (DT + IDT)',
    orderId: 'ORD-2026-865',
    rating: 5,
    title: 'Best combo purchase for CA Final Tax!',
    comment: 'Saved nearly ₹7,000 buying this combo on CA Course Hub. Dispatched on time and keys arrived within 4 hours. Highly recommended!',
    isVerifiedPurchase: true,
    status: 'APPROVED',
    createdAt: '2026-02-20T11:15:00.000Z',
  }
];

export const SEED_REFERRALS: import('../types').ReferralRecord[] = [
  {
    referralId: 'ref_101',
    referralCode: 'ADITYA123',
    referrerStudentId: 'std_demo_1',
    referrerName: 'Aditya Agarwal',
    newStudentId: 'std_demo_4',
    newStudentName: 'Kavita Joshi',
    orderId: 'ORD-2026-850',
    orderAmount: 11999,
    rewardAmount: 500,
    status: 'REWARDED',
    createdAt: '2026-02-18T10:00:00.000Z',
    updatedAt: '2026-02-20T12:00:00.000Z',
  },
  {
    referralId: 'ref_102',
    referralCode: 'ADITYA123',
    referrerStudentId: 'std_demo_1',
    referrerName: 'Aditya Agarwal',
    newStudentId: 'std_demo_5',
    newStudentName: 'Manish Verma',
    orderId: 'ORD-2026-855',
    orderAmount: 19499,
    rewardAmount: 500,
    status: 'QUALIFIED',
    createdAt: '2026-02-25T15:00:00.000Z',
    updatedAt: '2026-02-26T16:00:00.000Z',
  }
];

export const DEFAULT_MARKETPLACE_SETTINGS: import('../types').MarketplaceSettings = {
  websiteName: 'CA Course Hub',
  marketplaceName: 'CA Course Hub',
  logoText: 'CA COURSE HUB',
  tagline: "India's #1 CA Video Lectures Marketplace with Authorized Partner Pricing",
  contactEmail: 'support@cacoursehub.in',
  supportEmail: 'support@cacoursehub.in',
  supportPhone: '+91 98765 43210',
  whatsappNumber: '+91 98765 43210',
  upiId: 'cacoursehub@okhdfcbank',
  merchantName: 'CA COURSE HUB PVT LTD',
  defaultCountry: 'India',
  currency: 'INR',
  currencySymbol: '₹',
  paymentExpiryMinutes: 30,
  upiSettings: {
    upiId: 'cacoursehub@okhdfcbank',
    merchantName: 'CA COURSE HUB PVT LTD',
    autoVerifyMockUPI: true,
    qrCodeEnabled: true,
  },
  notificationSettings: {
    emailAlertsOnOrder: true,
    smsAlertsOnKeyDispatch: true,
    whatsappOrderUpdates: true,
  },
  referralSettings: {
    referrerReward: 500,
    newStudentDiscount: 300,
    minimumOrderValue: 3000,
    rewardEligibility: 'On Order Confirmation & Key Activation',
    maxRewardsPerUser: 10,
    expiryDays: 90,
    enabled: true,
  },
  enableCouponEngine: true,
  autoApproveReviews: false,
  notifyAdminOnNewOrder: true,
  notifyProviderOnAssignment: true,
};

export const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann_1',
    text: 'Official Partner Discounts Available on Selected CA Final & Inter Batches',
    link: 'all-courses',
    linkText: 'Explore Offers',
    active: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
    priority: 1,
    badge: 'PARTNER DISCOUNT',
    targetPage: PageView.ALL_COURSES,
    targetParams: { discountOnly: true }
  },
  {
    id: 'ann_2',
    text: 'New May 2027 & Nov 2026 Batches now live with updated ICAI New Scheme Books',
    link: 'all-courses',
    linkText: 'View Batches',
    active: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
    priority: 2,
    badge: 'NEW BATCHES',
    targetPage: PageView.ALL_COURSES,
    targetParams: { attempt: 'May 2027' }
  },
  {
    id: 'ann_3',
    text: 'Save up to 40% with Authorized Faculty Combo Packages (FR + AFM + DT + Audit)',
    link: 'combos',
    linkText: 'Explore Combos',
    active: true,
    startDate: '2026-01-01T00:00:00.000Z',
    endDate: '2026-12-31T23:59:59.000Z',
    priority: 3,
    badge: 'MEGA COMBOS',
    targetPage: PageView.COMBOS
  }
];

export const SEED_CATEGORIES: MarketplaceCategory[] = [
  {
    id: 'cat_final',
    name: 'CA Final',
    slug: 'ca-final',
    level: 'CA Final',
    itemType: 'all',
    description: 'Comprehensive regular, fastrack and combo video lectures for CA Final Group 1 & Group 2.',
    badge: 'POPULAR',
    active: true,
    order: 1
  },
  {
    id: 'cat_inter',
    name: 'CA Intermediate',
    slug: 'ca-intermediate',
    level: 'CA Intermediate',
    itemType: 'all',
    description: 'Ranker-mentored full batches for CA Inter Group 1 & Group 2 with hardcopy notes.',
    badge: 'TRENDING',
    active: true,
    order: 2
  },
  {
    id: 'cat_foundation',
    name: 'CA Foundation',
    slug: 'ca-foundation',
    level: 'CA Foundation',
    itemType: 'all',
    description: 'Solid conceptual foundation modules for Accounting, Quantitative, Law and Economics.',
    active: true,
    order: 3
  },
  {
    id: 'cat_combos',
    name: 'Combo Bundles',
    slug: 'combos',
    itemType: 'combo',
    description: 'High-saving multi-subject packages curated by top faculties across India.',
    badge: 'SAVE UP TO 40%',
    active: true,
    order: 4
  },
  {
    id: 'cat_test_series',
    name: 'Test Series',
    slug: 'test-series',
    itemType: 'test-series',
    description: 'ICAI pattern evaluated test papers, chapter-wise mock tests, and mentor feedback.',
    active: true,
    order: 5
  },
  {
    id: 'cat_books',
    name: 'Books & Compilers',
    slug: 'books',
    itemType: 'books',
    description: 'Author-printed concept books, scanners, MCQ digesters, and chart revisions.',
    active: true,
    order: 6
  },
  {
    id: 'cat_offers',
    name: 'Special Offers',
    slug: 'offers',
    itemType: 'offers',
    description: 'Limited-time institutional subsidies and partner promotional discounts.',
    badge: 'DEALS',
    active: true,
    order: 7
  }
];

export const SEED_SUBJECTS: SubjectConfig[] = [
  {
    id: 'sub_fr',
    name: 'Financial Reporting (FR)',
    code: 'FR',
    level: 'CA Final',
    featured: true,
    order: 1,
    description: 'Ind AS, Consolidated Financial Statements & Business Combinations'
  },
  {
    id: 'sub_afm',
    name: 'Advanced Financial Management (AFM)',
    code: 'AFM',
    level: 'CA Final',
    featured: true,
    order: 2,
    description: 'Forex, Portfolio Management, Derivatives & Security Valuation'
  },
  {
    id: 'sub_audit_final',
    name: 'Advanced Auditing & Assurance',
    code: 'AUDIT',
    level: 'CA Final',
    featured: true,
    order: 3,
    description: 'Standards on Auditing (SAs), Professional Ethics & Special Audits'
  },
  {
    id: 'sub_dt',
    name: 'Direct Tax Laws & International Taxation',
    code: 'DT',
    level: 'CA Final',
    featured: true,
    order: 4,
    description: 'Corporate Tax, Transfer Pricing, NR Taxation & Case Laws'
  },
  {
    id: 'sub_idt',
    name: 'Indirect Tax Laws (GST & Customs)',
    code: 'IDT',
    level: 'CA Final',
    featured: true,
    order: 5,
    description: 'GST Act, Input Tax Credit, Customs Law & Foreign Trade Policy'
  },
  {
    id: 'sub_adv_acc',
    name: 'Advanced Accounting',
    code: 'ACC',
    level: 'CA Intermediate',
    featured: true,
    order: 6,
    description: 'AS Applications, Company Accounts & Amalgamation'
  },
  {
    id: 'sub_law_inter',
    name: 'Corporate and Other Laws',
    code: 'LAW',
    level: 'CA Intermediate',
    featured: true,
    order: 7,
    description: 'Companies Act 2013, LLP Act & General Clauses Act'
  },
  {
    id: 'sub_tax_inter',
    name: 'Taxation (Income Tax & GST)',
    code: 'TAX',
    level: 'CA Intermediate',
    featured: true,
    order: 8,
    description: 'Five Heads of Income, Deductions & GST Fundamentals'
  },
  {
    id: 'sub_costing_inter',
    name: 'Cost and Management Accounting',
    code: 'COST',
    level: 'CA Intermediate',
    featured: true,
    order: 9,
    description: 'Standard Costing, Marginal Costing, Budgetary Control'
  },
  {
    id: 'sub_audit_inter',
    name: 'Auditing and Ethics',
    code: 'AUDIT_INTER',
    level: 'CA Intermediate',
    featured: true,
    order: 10,
    description: 'Audit Sampling, Internal Control, Bank Audit & SAs'
  },
  {
    id: 'sub_fm_sm',
    name: 'Financial Management & Strategic Management',
    code: 'FM_SM',
    level: 'CA Intermediate',
    featured: true,
    order: 11,
    description: 'Capital Structure, Working Capital, Strategic Decision Making'
  }
];

export const SEED_HERO_BANNER: HeroBannerConfig = {
  id: 'hero_default',
  headline: 'Find the Right CA Course at the Right Price',
  subheading: 'Compare faculties, courses, validity, views and partner prices — all in one place.',
  primaryCtaText: 'Explore Courses',
  primaryCtaPage: PageView.ALL_COURSES,
  secondaryCtaText: 'Explore Combos',
  secondaryCtaPage: PageView.COMBOS,
  bannerTag: "India's Authorized CA Marketplace",
  imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
  active: true
};

export const SEED_UPDATES: UpdateItem[] = [
  {
    id: 'upd_1',
    title: 'ICAI Exam Schedule Announced for May 2027 & Nov 2026 Attempts',
    slug: 'icai-exam-schedule-may-2027-nov-2026',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    shortDescription: 'Key dates, online exam form submission deadlines, correction window dates, and syllabus guidelines for CA Final, Inter & Foundation.',
    content: `The Institute of Chartered Accountants of India (ICAI) has officially released the schedule and guidelines for the upcoming examination cycles.

### Key Highlights for Aspirants:
- **CA Final Group 1 & 2**: Commencing from the first week with alternate-day paper intervals.
- **CA Intermediate**: Synchronized testing window across India and overseas centers.
- **Form Submission Windows**: Online examination forms must be submitted through the Self Service Portal (SSP).
- **Revision Modules**: Top faculties have started releasing updated RTP (Revision Test Paper) and MTP series.

Make sure to verify your student SSP portal credentials in advance and plan your lecture completion milestones accordingly.`,
    category: 'Exam Announcements',
    publishedDate: '2026-08-20',
    author: 'CA Editorial Board',
    seoTitle: 'ICAI Exam Schedule 2026-2027 - Key Dates & Guidelines',
    seoDescription: 'Complete ICAI timetable, form submission deadlines, and attempt preparation strategy for CA Final, Inter, and Foundation.',
    status: 'PUBLISHED',
    featured: true,
    tags: ['ICAI', 'Exam Dates', 'CA Final', 'CA Inter'],
    createdAt: '2026-08-20T10:00:00.000Z'
  },
  {
    id: 'upd_2',
    title: 'CA Final New Syllabus: Transition Guidelines & Paper 6 Multi-Disciplinary Case Studies',
    slug: 'ca-final-new-syllabus-transition-guidelines',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    shortDescription: 'In-depth breakdown of Self-Paced Online Modules (SPOM) Set A & Set B, mandatory case analysis, and paper weightage updates.',
    content: `With the full adoption of the ICAI New Scheme of Education and Training, CA Final students are focusing on structural preparation across the 6 core papers.

### What has changed:
1. **Self-Paced Online Modules (SPOM)**: Complete Set A (Corporate Laws) and Set B (Strategic Cost Management) before appearing for the final exam.
2. **Integrated Business Solutions (IBS - Paper 6)**: Open-book multidisciplinary case studies combining FR, AFM, Audit, DT, and IDT concepts.
3. **30% Mandatory MCQ Weightage**: Analytical application MCQs without negative marking in main subjects.

Review our subject bundles designed specifically for the new syllabus blueprint.`,
    category: 'CA Education Updates',
    publishedDate: '2026-08-15',
    author: 'Prof. R. Mehta',
    seoTitle: 'CA Final New Scheme Syllabus & SPOM Guide',
    seoDescription: 'Master the CA Final New Syllabus 6 papers structure and SPOM test requirements.',
    status: 'PUBLISHED',
    featured: true,
    tags: ['New Syllabus', 'SPOM', 'CA Final', 'IBS Paper 6'],
    createdAt: '2026-08-15T12:00:00.000Z'
  },
  {
    id: 'upd_3',
    title: 'New Fastrack Batches Released for Upcoming Nov / May Attempts',
    slug: 'fastrack-batches-nov-may-attempts',
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=80',
    shortDescription: 'VSmart, Aldine, BB Virtuals, and SPC have launched exam-oriented Fastrack video packages with 100% question coverage.',
    content: `For repeaters and students seeking comprehensive revision in under 120-140 hours per subject, premier faculties have rolled out fast-track batches.

### Highlights:
- **Direct Tax by CA Bhanwar Borana**: 110 Hours compact batch including amendment booklet and Compact 5.0 book.
- **Financial Reporting by CA Praveen Sharma / CA Ajay Agarwal**: High-yield Ind AS question banks.
- **Indirect Tax by CA Vishal Bhattad**: Chart-driven GST & Customs booster series.

All batches are available in Google Drive, Pen Drive, and Android Mobile App modes on CA Course Hub with instant partner discounts.`,
    category: 'Batch Announcements',
    publishedDate: '2026-08-10',
    author: 'Marketplace Operations',
    seoTitle: 'CA Fastrack Batches - Top Faculties Discount Packages',
    seoDescription: 'Get newly updated fastrack video lectures for CA Final and Intermediate with hardcopy notes.',
    status: 'PUBLISHED',
    featured: false,
    tags: ['Fastrack', 'Batch Launch', 'Discounts'],
    createdAt: '2026-08-10T08:00:00.000Z'
  },
  {
    id: 'upd_4',
    title: 'Finance Act Direct Tax Amendments: Applicability & Assessment Year Notes',
    slug: 'direct-tax-amendments-applicability-notes',
    imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80',
    shortDescription: 'Detailed review of latest tax slab revisions, capital gains restructuring, and Section 115BAC default regime nuances.',
    content: `Direct Tax for upcoming CA examinations incorporates significant changes introduced by the recent Finance Act.

### Key Sections Impacted:
- **Capital Gains Taxation**: Revised rates and holding period alignments for listed and unlisted assets.
- **Corporate Minimum Alternate Tax (MAT)**: Clarifications on buyback provisions and dividend distribution.
- **Transfer Pricing & Safe Harbour Rules**: Enhanced thresholds for domestic related-party transactions.

Students enrolling in DT Regular and Revision batches via CA Course Hub automatically receive free supplementary PDF amendment handouts.`,
    category: 'CA Education Updates',
    publishedDate: '2026-08-01',
    author: 'CA Bhanwar Borana Team',
    seoTitle: 'Direct Tax Amendments Guide for CA Final & Inter',
    seoDescription: 'Summary of Finance Act direct tax amendments applicable for upcoming CA attempts.',
    status: 'PUBLISHED',
    featured: false,
    tags: ['Direct Tax', 'Amendments', 'Finance Act'],
    createdAt: '2026-08-01T09:00:00.000Z'
  },
  {
    id: 'upd_5',
    title: 'CA Course Hub UPI Express Verification & Instant Serial Key Tracking Live',
    slug: 'upi-express-verification-instant-key-tracking',
    imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&auto=format&fit=crop&q=80',
    shortDescription: 'Faster UTR matching, automated SMS/WhatsApp alerts, and real-time courier tracking integration for physical study material.',
    content: `We are excited to announce our upgraded Order Tracking and Verification pipeline on CA Course Hub:

### What’s New:
1. **Express UTR Verification**: Automated 12-digit transaction matching directly generates your order invoice.
2. **Provider Sync Status**: See live updates when your details are forwarded to Aldine, VSmart, or BB Virtuals.
3. **Dispatch Tracking**: Integrated tracking links for DTDC, Blue Dart, and Speed Post dispatches.
4. **License Key Wallet**: Easily copy serial activation keys and player download URLs directly from your student dashboard.`,
    category: 'Platform Announcements',
    publishedDate: '2026-07-28',
    author: 'Tech & Product Desk',
    seoTitle: 'CA Course Hub Order Tracking & Key Wallet Upgraded',
    seoDescription: 'Experience instant UTR verification and transparent dispatch tracking on CA Course Hub.',
    status: 'PUBLISHED',
    featured: false,
    tags: ['Platform Update', 'Order Tracking', 'UPI'],
    createdAt: '2026-07-28T14:00:00.000Z'
  }
];

export const SEED_RESOURCES: ResourceArticle[] = [
  {
    id: 'res_1',
    title: 'How to Choose the Right CA Final Faculty for Financial Reporting & Direct Tax',
    slug: 'how-to-choose-ca-final-faculty-fr-dt',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80',
    summary: 'A balanced comparison framework comparing teaching style, conceptual depth, question bank volume, and book quality.',
    content: `Choosing the right faculty for CA Final is one of the most critical decisions in your preparation journey.

### 1. Financial Reporting (FR)
- **CA Praveen Sharma (Aldine CA)**: Ideal for students wanting extensive in-class problem solving, step-by-step logic, and comprehensive coverage of complex Ind AS (Ind AS 115, Ind AS 116, Business Combinations).
- **CA Ajay Agarwal (Air1CA)**: Highly structured, formula-driven, exam-centric approach with compact notes and high-scoring question summaries.
- **CA Aakash Kandoi**: Popular for memory revision charts and rapid question solving.

### 2. Direct Tax (DT)
- **CA Bhanwar Borana (BB Sir)**: Renowned for making intricate tax laws intuitive using memory codes, compact summary charts, and practical case studies.
- **CA Vijay Sarda (VSmart)**: Thorough analysis of judicial rulings and structured corporate tax modules.

### Key Factors to Evaluate:
1. **Teaching Pace vs. Your Foundation**: If you need basic concepts brushed up, prefer detailed regular batches.
2. **Book & Question Bank Quality**: Ensure the faculty provides a separate handwritten summary book and past RTP/MTP compiler.
3. **Query Resolution Mechanism**: Check whether the provider offers dedicated Telegram / portal doubt resolution.`,
    category: 'Faculty Comparison',
    level: 'CA Final',
    readTimeMinutes: 7,
    author: 'Ranker Advisory Panel',
    publishedDate: '2026-08-18',
    status: 'PUBLISHED',
    featured: true,
    tags: ['Faculty Comparison', 'CA Final', 'FR', 'DT'],
    createdAt: '2026-08-18T10:00:00.000Z'
  },
  {
    id: 'res_2',
    title: 'The 9-Month CA Final Both Groups Study Plan & Revision Milestones',
    slug: '9-month-ca-final-both-groups-study-plan',
    imageUrl: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80',
    summary: 'A step-by-step timeline breaking down lecture viewing, first-pass revision, self-paced modules, and mock exam cycles.',
    content: `Clearing both groups of CA Final requires disciplined time allocation between watching video lectures and active problem practice.

### Month 1 to Month 4: Lecture Completion Phase
- Target 2 subjects simultaneously (1 practical + 1 theory/tax).
- Dedicated slot: 6 hours of lectures daily (1.3x speed recommended).
- Dedicate 1.5 hours daily for evening self-review of same-day classroom questions.

### Month 5: SPOM Modules & Second Subject Pair
- Clear SPOM Set A & Set B during this month.
- Finish Remaining Group 2 subjects (IDT & Multi-Disciplinary Case Studies).

### Month 6 to Month 7: First Comprehensive Revision
- Solve every question from ICAI Study Material, RTPs of last 4 attempts, and faculty compilers without looking at answers.
- Prepare your own 1-day-before-exam (LDR) index and formula sheets.

### Month 8 to Month 9: Mock Tests & LDR Mastery
- Attempt at least 2 full 100-mark mock test papers for each subject under strict 3-hour exam conditions.
- Focus on presentation, section numbers, and step-wise calculations.`,
    category: 'Study Guides',
    level: 'CA Final',
    readTimeMinutes: 9,
    author: 'CA Ranker Mentors',
    publishedDate: '2026-08-12',
    status: 'PUBLISHED',
    featured: true,
    tags: ['Study Plan', 'Both Groups', 'Revision', 'Timetable'],
    createdAt: '2026-08-12T11:00:00.000Z'
  },
  {
    id: 'res_3',
    title: 'Google Drive vs Pen Drive vs Mobile App: Which Course Mode is Best for You?',
    slug: 'google-drive-vs-pen-drive-vs-mobile-app-course-mode-guide',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80',
    summary: 'Comprehensive comparison of downloading bandwidth, storage requirements, hardware compatibility, and portability.',
    content: `Choosing the right delivery mode ensures uninterrupted viewing and prevents technical roadblocks.

### 1. Google Drive Mode (Most Popular & Cost-Effective)
- **Pros**: Lowest price; lectures can be downloaded sequentially; save money on physical pen drive costs.
- **Requirements**: Stable broadband (approx 60-80 GB data per subject) and Windows Laptop / PC.

### 2. Pen Drive Mode
- **Pros**: Plug-and-play; zero internet required for watching; ideal for students with limited or metered Wi-Fi.
- **Requirements**: USB 3.0 port on Windows laptop; delivered physically along with books.

### 3. Android Mobile App Mode
- **Pros**: Highest portability; watch on phone or tablet during commutes or library sessions; offline encrypted download option in app.
- **Requirements**: Android 8.0+ smartphone/tablet with at least 4GB RAM.

Compare prices on CA Course Hub where Google Drive mode saves an additional ₹1,000 to ₹2,500 on average compared to physical pen drives.`,
    category: 'Buying Guides',
    level: 'All',
    readTimeMinutes: 5,
    author: 'Technical Support Team',
    publishedDate: '2026-08-05',
    status: 'PUBLISHED',
    featured: false,
    tags: ['Course Mode', 'Google Drive', 'Pen Drive', 'App'],
    createdAt: '2026-08-05T09:00:00.000Z'
  },
  {
    id: 'res_4',
    title: 'CA Intermediate Group 1 Strategy: Scoring 70+ in Advanced Accounting and Tax',
    slug: 'ca-inter-group-1-high-scoring-strategy',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80',
    summary: 'Proven techniques for mastering Accounting Standards, practical question formats, GST working notes, and Section citations.',
    content: `Scoring an exemption in Group 1 builds a strong buffer for your overall aggregate.

### Accounting Standards (AS) Mastery:
- State the name and number of the Accounting Standard.
- Quote the core principle in 2 sentences.
- Connect the principle directly to facts of the given question.
- Conclude with a clear numerical figure or disclosure requirement.

### Taxation Strategy:
- Master Total Income computations with all alternative tax regimes (Section 115BAC).
- Always show clear GST Input Tax Credit (ITC) utilization order working notes.`,
    category: 'Attempt Preparation',
    level: 'CA Intermediate',
    readTimeMinutes: 6,
    author: 'CA Ankit Gupta',
    publishedDate: '2026-07-25',
    status: 'PUBLISHED',
    featured: false,
    tags: ['CA Inter', 'Exemption', 'Accounting', 'Taxation'],
    createdAt: '2026-07-25T14:00:00.000Z'
  }
];

export const SEED_TRUST_POINTS: TrustPoint[] = [
  {
    id: 'tp_1',
    title: '100% Authorized Partner Offers',
    subtitle: 'Direct partnerships with VSmart, Aldine, BB Virtuals, Swapnil Patni, and leading educators across India.',
    icon: 'ShieldCheck',
    order: 1,
    active: true
  },
  {
    id: 'tp_2',
    title: 'Genuine Verified Courses',
    subtitle: 'Official encrypted software players, official LMS serial keys, and original publisher-printed books.',
    icon: 'CheckCircle',
    order: 2,
    active: true
  },
  {
    id: 'tp_3',
    title: 'Competitive Partner Pricing',
    subtitle: 'Exclusive student discounts, multi-subject combo savings, and transparent partner coupon codes.',
    icon: 'Tag',
    order: 3,
    active: true
  },
  {
    id: 'tp_4',
    title: 'Secure Payment Options',
    subtitle: 'Direct UPI transfer with 12-digit UTR express verification, QR scan, and net banking protection.',
    icon: 'Lock',
    order: 4,
    active: true
  },
  {
    id: 'tp_5',
    title: 'Transparent Order Tracking',
    subtitle: 'Track your order lifecycle from payment confirmation to provider handover and physical book courier dispatch.',
    icon: 'Truck',
    order: 5,
    active: true
  },
  {
    id: 'tp_6',
    title: 'Dedicated CA Student Support',
    subtitle: 'Pre-purchase faculty guidance, attempt compatibility verification, and activation troubleshooting.',
    icon: 'Headphones',
    order: 6,
    active: true
  }
];

export const SEED_HOW_IT_WORKS: HowItWorksStep[] = [
  {
    stepNumber: 1,
    title: 'Find Your Course',
    description: 'Filter by CA Level (Final, Inter, Foundation), subject, faculty, mode (Google Drive/Pen Drive/App), and target exam attempt.',
    icon: 'Search',
    active: true
  },
  {
    stepNumber: 2,
    title: 'Compare Options',
    description: 'Side-by-side comparison of hours, views (1.5x, 1.8x, 2.0x), validity (6M, 9M, 12M, Till Exam), and included book editions.',
    icon: 'SlidersHorizontal',
    active: true
  },
  {
    stepNumber: 3,
    title: 'Get Partner Price',
    description: 'Unlock authorized institute discount codes and combo bundle savings automatically applied at checkout.',
    icon: 'BadgePercent',
    active: true
  },
  {
    stepNumber: 4,
    title: 'Place Order',
    description: 'Select your preferred delivery mode and specify your shipping address for hardcopy study material.',
    icon: 'ShoppingCart',
    active: true
  },
  {
    stepNumber: 5,
    title: 'Pay Securely',
    description: 'Complete seamless payment via verified UPI QR, enter your 12-digit UTR reference number for express confirmation.',
    icon: 'QrCode',
    active: true
  },
  {
    stepNumber: 6,
    title: 'Track Order',
    description: 'Receive real-time timeline milestones as your order is confirmed, assigned to the provider, and dispatched.',
    icon: 'MapPin',
    active: true
  },
  {
    stepNumber: 7,
    title: 'Get Course Access',
    description: 'Receive your serial key, video player download link, and tracking ID in your student dashboard and email.',
    icon: 'KeyRound',
    active: true
  }
];

export const SEED_TESTIMONIALS: StudentTestimonial[] = [
  {
    id: 'test_1',
    studentName: 'Rohan Deshmukh',
    role: 'CA Finalist (AIR 14 Candidate)',
    rank: 'AIR 14',
    courseName: 'CA Final Direct Tax Regular Batch - CA Bhanwar Borana',
    rating: 5,
    comment: 'Saved ₹2,800 through CA Course Hub partner pricing. The serial key activation took less than 24 hours and the Compact 5.0 book was delivered in pristine condition.',
    verifiedPurchase: true,
    status: 'APPROVED',
    featured: true,
    order: 1,
    createdAt: '2026-07-14T10:00:00.000Z'
  },
  {
    id: 'test_2',
    studentName: 'Pooja Agarwal',
    role: 'CA Inter Both Groups Cleared',
    courseName: 'CA Inter Both Groups Super Combo - VSmart & Aldine',
    rating: 5,
    comment: 'Buying the 6-subject combo saved me almost ₹9,500 compared to individual purchases. Having all serial keys and tracking numbers in one dashboard made life so simple!',
    verifiedPurchase: true,
    status: 'APPROVED',
    featured: true,
    order: 2,
    createdAt: '2026-07-20T11:30:00.000Z'
  },
  {
    id: 'test_3',
    studentName: 'Aditya Singhania',
    role: 'CA Finalist',
    courseName: 'Financial Reporting (FR) Regular - CA Praveen Sharma',
    rating: 5,
    comment: 'Genuine Aldine serial key with immediate Google Drive folder access. The UTR verification was approved within minutes. Highly recommended for all CA students.',
    verifiedPurchase: true,
    status: 'APPROVED',
    featured: true,
    order: 3,
    createdAt: '2026-07-28T09:15:00.000Z'
  },
  {
    id: 'test_4',
    studentName: 'Megha Sharma',
    role: 'CA Foundation Student',
    courseName: 'CA Foundation Complete 4-Subject Combo',
    rating: 5,
    comment: 'The faculty guidance and attempt filters helped me choose the exact batch for May attempt without any confusion. Support team on WhatsApp was super responsive.',
    verifiedPurchase: true,
    status: 'APPROVED',
    featured: true,
    order: 4,
    createdAt: '2026-08-05T14:40:00.000Z'
  }
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: 'faq_1',
    category: 'Courses',
    question: 'Are all courses sold on CA Course Hub 100% genuine and authorized?',
    answer: 'Yes, absolutely. CA Course Hub is an authorized distributor partnered directly with premier academies (VSmart, Aldine, BB Virtuals, SPC, etc.). All serial activation keys, video players, and hardcopy study materials originate directly from the faculty institutions.',
    order: 1,
    active: true
  },
  {
    id: 'faq_2',
    category: 'Payment',
    question: 'How does payment and UTR verification work on CA Course Hub?',
    answer: 'You can pay using any standard UPI app (Google Pay, PhonePe, Paytm, BHIM, Cred) by scanning the displayed merchant QR code. After completing the payment, enter your 12-digit UPI Transaction ID (UTR). Our automated ledger matches your UTR and confirms your order.',
    order: 2,
    active: true
  },
  {
    id: 'faq_3',
    category: 'Activation',
    question: 'How and when will I receive my course activation serial key?',
    answer: 'Once your payment is confirmed, your order is automatically forwarded to the partner academy. For Google Drive / App courses, your activation serial key and download link will be available in your student dashboard and sent to your registered email within 12 to 24 business hours.',
    order: 3,
    active: true
  },
  {
    id: 'faq_4',
    category: 'Validity',
    question: 'What is the difference between Views (e.g. 1.5x, 2.0x) and Validity (e.g. 9 Months)?',
    answer: 'Validity is the calendar duration (e.g. 6 Months or Till Exam) during which your serial key remains active. Views specify total playtime duration (e.g., 1.5 Views on a 100-minute lecture allows 150 minutes of playback, meaning you can pause, rewind, or re-watch portions freely).',
    order: 4,
    active: true
  },
  {
    id: 'faq_5',
    category: 'Orders',
    question: 'When will physical books and notes be delivered?',
    answer: 'Physical books are dispatched directly via partner courier services (DTDC, Blue Dart, Speed Post) within 24-48 hours of order confirmation. You will receive an SMS and live tracking number inside your "Track Order" page.',
    order: 5,
    active: true
  },
  {
    id: 'faq_6',
    category: 'Discounts',
    question: 'How do coupon codes and referral discounts apply?',
    answer: 'You can enter active promo coupon codes at checkout. Referral links and student codes automatically reduce the payable amount for eligible courses. All discounts calculate transparently against the verified partner price without hidden charges.',
    order: 6,
    active: true
  },
  {
    id: 'faq_7',
    category: 'Refunds',
    question: 'What is the refund and cancellation policy?',
    answer: 'Since video course serial keys are single-use cryptographically encrypted licenses generated uniquely for your device, cancellations are subject to provider confirmation before key generation. Please review our comprehensive Refund Policy page for exact timelines.',
    order: 7,
    active: true
  },
  {
    id: 'faq_8',
    category: 'Provider',
    question: 'Can I switch from Google Drive mode to Pen Drive mode after ordering?',
    answer: 'If your order has not yet been processed by the provider academy, you can contact our student support desk to request a mode upgrade or delivery address change.',
    order: 8,
    active: true
  }
];

export const SEED_PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'off_1',
    title: 'Grand CA Final Ranker Discount',
    subtitle: 'Extra ₹1,500 off on all CA Final Group 1 & 2 full subject combos.',
    discountText: 'SAVE UP TO 35%',
    targetLevel: 'CA Final',
    targetType: 'combo',
    startDate: '2026-08-01',
    endDate: '2026-10-30',
    active: true,
    priority: 1,
    bannerUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&auto=format&fit=crop&q=80',
    ctaText: 'View Final Combos',
    ctaPage: PageView.COMBOS,
    ctaParams: { level: 'CA Final' }
  },
  {
    id: 'off_2',
    title: 'CA Intermediate Early Bird Batch Offers',
    subtitle: 'Free hardcopy summary charts with select Fastrack and Regular accounting batches.',
    discountText: 'FREE BOOKS + 25% OFF',
    targetLevel: 'CA Intermediate',
    targetType: 'course',
    startDate: '2026-08-01',
    endDate: '2026-11-15',
    active: true,
    priority: 2,
    bannerUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1200&auto=format&fit=crop&q=80',
    ctaText: 'Explore Inter Courses',
    ctaPage: PageView.ALL_COURSES,
    ctaParams: { level: 'CA Intermediate' }
  }
];

export const SEED_HOMEPAGE_SECTIONS: HomepageSectionConfig[] = [
  { id: 'sec_announcements', type: 'announcements', enabled: true, order: 1, heading: 'Announcements' },
  { id: 'sec_hero', type: 'hero', enabled: true, order: 2, heading: 'Hero Banner' },
  { id: 'sec_categories', type: 'categories', enabled: true, order: 3, heading: 'Quick Categories' },
  { id: 'sec_subjects', type: 'subjects', enabled: true, order: 4, heading: 'Explore by Subject Paper' },
  { id: 'sec_featured', type: 'featured_courses', enabled: true, order: 5, heading: 'Featured Lectures & Masterclasses', subtitle: 'Handpicked lectures from India’s foremost faculties' },
  { id: 'sec_popular', type: 'popular_courses', enabled: true, order: 6, heading: 'Most Popular Courses', subtitle: 'Top enrolled lectures chosen by thousands of CA students' },
  { id: 'sec_combos', type: 'combos', enabled: true, order: 7, heading: 'Top Group Combos & Bundles', subtitle: 'Maximize your savings with integrated multi-faculty packages' },
  { id: 'sec_price_drops', type: 'price_drops', enabled: true, order: 8, heading: 'Biggest Partner Savings & Price Drops', subtitle: 'Time-limited institutional subsidies and deals' },
  { id: 'sec_faculties', type: 'faculties', enabled: true, order: 9, heading: 'India’s Top CA Faculty Mentors', subtitle: 'Learn directly from certified ranker mentors and industry experts' },
  { id: 'sec_providers', type: 'providers', enabled: true, order: 10, heading: 'Authorized Partner Academies', subtitle: 'Official nationwide learning institutions with verified track records' },
  { id: 'sec_latest_updates', type: 'latest_updates', enabled: true, order: 11, heading: 'Latest Updates & Notifications', subtitle: 'Exam timetables, batch announcements, and ICAI curriculum updates' },
  { id: 'sec_resources', type: 'resources', enabled: true, order: 12, heading: 'CA Resources & Study Guides', subtitle: 'Free expert roadmaps, faculty comparisons, and attempt strategies' },
  { id: 'sec_trust', type: 'trust', enabled: true, order: 13, heading: 'Why Choose CA Course Hub?', subtitle: 'India’s most trusted authorized marketplace for Chartered Accountancy lectures' },
  { id: 'sec_how_it_works', type: 'how_it_works', enabled: true, order: 14, heading: 'How It Works', subtitle: 'From discovering the right lecture to official serial key activation in 7 simple steps' },
  { id: 'sec_testimonials', type: 'testimonials', enabled: true, order: 15, heading: 'What CA Students Say', subtitle: 'Real feedback and score results from verified student purchasers' },
  { id: 'sec_faq', type: 'faq', enabled: true, order: 16, heading: 'Frequently Asked Questions', subtitle: 'Everything you need to know about courses, payments, validity, and serial keys' },
  { id: 'sec_support_cta', type: 'support_cta', enabled: true, order: 17, heading: 'Need Help Choosing a Course?', subtitle: 'Our CA student advisory desk is ready to guide you on faculty selection, attempt planning, and course modes.' },
  { id: 'sec_newsletter', type: 'newsletter', enabled: true, order: 18, heading: 'Stay Updated with CA Course Hub', subtitle: 'Get verified batch announcements, coupon codes, and ICAI exam alerts directly to your inbox.' }
];

export const SEED_LEGAL_PAGES: LegalPageContent[] = [
  {
    slug: 'about',
    title: 'About CA Course Hub',
    lastUpdated: '2026-08-01',
    content: `## Welcome to CA Course Hub

CA Course Hub is India’s dedicated, authorized online marketplace for Chartered Accountancy aspirants preparing for **CA Foundation**, **CA Intermediate**, and **CA Final** examinations under the ICAI New Scheme of Education.

### Our Mission
Navigating dozens of faculty websites, calculating complex combo prices, and ensuring serial key authenticity has historically been overwhelming for CA students. CA Course Hub solves this by providing:

1. **100% Authorized Distribution**: Direct partnerships with premier training academies including VSmart Academy, Aldine CA, BB Virtuals, Swapnil Patni Classes, and independent faculty mentors.
2. **Transparent Price Comparison**: Compare hours, validity periods (6M, 9M, 12M, Till Exam), view limits (1.5x, 1.8x, 2.0x), and delivery modes (Google Drive, Pen Drive, Android App) side-by-side.
3. **Verified Partner Discounts**: Student-friendly prices, multi-subject combo savings, and transparent coupon engines.
4. **Order Tracking & Key Management**: Centralized dashboard to track payment verification, book dispatches, and software licenses.`
  },
  {
    slug: 'terms',
    title: 'Terms and Conditions',
    lastUpdated: '2026-08-01',
    content: `## Terms of Service

Please read these Terms and Conditions carefully before using the CA Course Hub platform.

### 1. Platform Nature
CA Course Hub acts as an authorized marketplace and technology intermediary connecting students with verified coaching academies and faculty content providers.

### 2. User Accounts & Identity
When creating an account or placing an order, you agree to provide truthful, accurate, and current information regarding your student identity, exam attempt, and shipping address.

### 3. Intellectual Property & Single-User Software Licensing
Video lectures, encrypted players, PDF documents, and physical study materials provided by partner academies are protected by copyright laws. Each purchased serial key is cryptographically bound for single-device, non-commercial educational use by the registered student only. Screen recording, unauthorized sharing, reverse engineering, or resale is strictly prohibited.

### 4. Pricing and Availability
All prices, partner discounts, and stock availability are maintained in sync with faculty partner catalogs. We reserve the right to correct typographical pricing discrepancies prior to fulfillment.`
  },
  {
    slug: 'privacy',
    title: 'Privacy Policy',
    lastUpdated: '2026-08-01',
    content: `## Privacy Policy

Your privacy is paramount. This policy outlines how CA Course Hub collects, utilizes, and protects your personal information.

### Information We Collect:
- **Personal Identity**: Name, email address, phone number, and city.
- **Academic Profile**: Target CA level (Foundation, Intermediate, Final) and exam attempt date.
- **Order & Shipping**: Physical delivery address for textbook shipments and 12-digit UTR payment transaction references.

### How We Use Your Information:
- To verify your payment and generate official invoices.
- To transmit necessary enrollment data to the authorized academy (e.g. VSmart, Aldine, BB Virtuals) for serial key generation.
- To transmit courier dispatch details to trusted logistics partners.
- We **never** sell or monetize your personal information to unverified third parties.`
  },
  {
    slug: 'refund-policy',
    title: 'Refund & Return Policy',
    lastUpdated: '2026-08-01',
    content: `## Refund and Return Policy

Because educational video licenses represent personalized single-use cryptographic serial keys and physical textbooks undergo bespoke printing, our refund policy follows clear guidelines:

### 1. Digital Video Lectures & Software Licenses
- Once an encrypted serial key has been issued by the partner academy and emailed or displayed in the student dashboard, digital courses are non-refundable.
- If a technical incompatibility arises, our technical team and the respective academy support desk will provide complete remote assistance to configure the playback software on supported Windows or Android hardware.

### 2. Damaged or Defective Physical Study Materials
- If you receive physical books with printing defects, missing pages, or shipping damage, report the issue within 48 hours of delivery with photographic evidence. A replacement set will be dispatched at no extra cost.

### 3. Orders Cancelled Prior to Processing
- Orders cancelled before being forwarded to the provider academy for key generation or book packaging are eligible for a 100% refund processed back to the original source within 3-5 business days.`
  },
  {
    slug: 'cancellation-policy',
    title: 'Cancellation Policy',
    lastUpdated: '2026-08-01',
    content: `## Cancellation Policy

### Requesting Cancellation:
- To request an order cancellation, navigate to your Student Dashboard or contact our Student Support Desk within 2 hours of payment submission.
- Once an order status advances to "Sent to Provider" or "Course Activated", cancellation cannot be processed automatically due to external institute key generation lock-in.`
  },
  {
    slug: 'contact',
    title: 'Contact & Student Support',
    lastUpdated: '2026-08-01',
    content: `## Need Assistance? We are here to help!

Whether you need guidance on faculty selection, have queries regarding exam attempt validity, or need help tracking your lecture shipment, reach out through our official channels:

- **WhatsApp Student Desk**: +91 98765 43210 (Mon-Sat, 9:30 AM to 7:00 PM IST)
- **Support Email**: support@cacoursehub.com
- **Partner Inquiries**: partners@cacoursehub.com
- **Office Location**: Connaught Place, New Delhi, 110001, India`
  }
];

export const SEED_SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 'tkt_101',
    ticketNumber: 'TKT-1042',
    studentId: 'std_demo_1',
    studentName: 'Aditya Agarwal',
    studentEmail: 'adityaagarwal113@gmail.com',
    studentPhone: '+91 98765 43210',
    orderId: 'ORD-2026-881',
    category: 'Course Activation',
    priority: 'HIGH',
    status: 'IN_PROGRESS',
    subject: 'Need help with DT Google Drive folder access permission',
    description: 'I received the serial key for CA Final DT by CA Bhanwar Borana, but the Google Drive lecture folder requests access when clicking from my Gmail.',
    assignedAdminId: 'adm_1',
    assignedAdminName: 'Aditya (Super Admin)',
    createdAt: '2026-08-28T10:30:00.000Z',
    updatedAt: '2026-08-29T14:20:00.000Z',
    messages: [
      {
        id: 'msg_101_1',
        senderId: 'std_demo_1',
        senderName: 'Aditya Agarwal',
        senderRole: 'student',
        message: 'Hi Support Team, I purchased the DT regular batch yesterday. The Google Drive folder link in my dashboard is asking for permission approval.',
        timestamp: '2026-08-28T10:30:00.000Z'
      },
      {
        id: 'msg_101_2',
        senderId: 'adm_1',
        senderName: 'Operations Lead',
        senderRole: 'admin',
        message: 'Checked BB Virtuals permissions server. White-listing email manually right now.',
        isInternalNote: true,
        timestamp: '2026-08-28T11:15:00.000Z'
      },
      {
        id: 'msg_101_3',
        senderId: 'adm_1',
        senderName: 'CA Course Hub Support',
        senderRole: 'support',
        message: 'Hello Aditya, BB Virtuals license server has granted direct view permissions for adityaagarwal113@gmail.com. Please refresh the drive link in your student dashboard.',
        timestamp: '2026-08-28T11:45:00.000Z'
      }
    ]
  },
  {
    id: 'tkt_102',
    ticketNumber: 'TKT-1043',
    studentId: 'std_demo_2',
    studentName: 'Pooja Agarwal',
    studentEmail: 'pooja.agarwal99@gmail.com',
    studentPhone: '+91 98111 22334',
    orderId: 'ORD-2026-882',
    category: 'Payment',
    priority: 'MEDIUM',
    status: 'RESOLVED',
    subject: 'UTR submitted for CA Inter Combo - confirmation timeline',
    description: 'Submitted UTR 523901928301 for CA Inter Super Combo. Inquiring about verification time.',
    assignedAdminId: 'adm_2',
    assignedAdminName: 'Rohan Sharma (Order Manager)',
    createdAt: '2026-08-26T09:00:00.000Z',
    updatedAt: '2026-08-26T10:15:00.000Z',
    resolvedAt: '2026-08-26T10:15:00.000Z',
    messages: [
      {
        id: 'msg_102_1',
        senderId: 'std_demo_2',
        senderName: 'Pooja Agarwal',
        senderRole: 'student',
        message: 'Hi team, I made payment via Google Pay and entered UTR. When will my serial key be generated?',
        timestamp: '2026-08-26T09:00:00.000Z'
      },
      {
        id: 'msg_102_2',
        senderId: 'adm_2',
        senderName: 'CA Course Hub Support',
        senderRole: 'support',
        message: 'Hi Pooja, your UTR has been verified successfully! Order is confirmed and forwarded to VSmart Academy. Tracking details sent to your phone.',
        timestamp: '2026-08-26T10:15:00.000Z'
      }
    ]
  },
  {
    id: 'tkt_103',
    ticketNumber: 'TKT-1044',
    studentId: 'std_demo_3',
    studentName: 'Vikram Mehta',
    studentEmail: 'vikram.mehta.ca@gmail.com',
    studentPhone: '+91 97234 56789',
    category: 'Course Information',
    priority: 'LOW',
    status: 'OPEN',
    subject: 'Query regarding CA Final AFM batch applicable attempt',
    description: 'Looking to purchase AFM by CA Ajay Agarwal. Will this batch include the latest amendments for May 2027 attempt?',
    createdAt: '2026-08-30T16:00:00.000Z',
    updatedAt: '2026-08-30T16:00:00.000Z',
    messages: [
      {
        id: 'msg_103_1',
        senderId: 'std_demo_3',
        senderName: 'Vikram Mehta',
        senderRole: 'student',
        message: 'Hello, I want to take AFM for May 2027 attempt. Does the current regular batch cover all 2026 and 2027 new exam pattern questions?',
        timestamp: '2026-08-30T16:00:00.000Z'
      }
    ]
  }
];

export const SEED_REFUND_REQUESTS: RefundRequest[] = [
  {
    id: 'ref_1',
    orderId: 'ORD-2026-880',
    studentId: 'std_demo_4',
    studentName: 'Rahul Verma',
    studentEmail: 'rahul.verma@example.com',
    studentPhone: '+91 98450 12345',
    amount: 6500,
    reason: 'Accidental double payment via UPI. Second transaction UTR submitted.',
    status: 'COMPLETED',
    bankDetailsOrUpi: 'rahulverma@okaxis',
    adminNotes: 'Duplicate payment verified with bank statement. Processed full refund.',
    refundReference: 'REF_UPI_992810',
    requestedAt: '2026-08-20T11:00:00.000Z',
    updatedAt: '2026-08-21T15:30:00.000Z',
    processedAt: '2026-08-21T15:30:00.000Z'
  },
  {
    id: 'ref_2',
    orderId: 'ORD-2026-879',
    studentId: 'std_demo_5',
    studentName: 'Sneha Kulkarni',
    studentEmail: 'sneha.k@example.com',
    studentPhone: '+91 99200 44556',
    amount: 11000,
    reason: 'Selected CA Intermediate combo instead of CA Final by mistake before keys were generated.',
    status: 'APPROVED',
    bankDetailsOrUpi: 'sneha@okhdfcbank',
    adminNotes: 'Requested within 1 hour before provider forwarding. Approved for source refund.',
    requestedAt: '2026-08-29T18:20:00.000Z',
    updatedAt: '2026-08-30T10:00:00.000Z'
  },
  {
    id: 'ref_3',
    orderId: 'ORD-2026-875',
    studentId: 'std_demo_6',
    studentName: 'Anand Nair',
    studentEmail: 'anand.nair@example.com',
    studentPhone: '+91 98700 11223',
    amount: 8500,
    reason: 'Changed mind after receiving serial key and activating software.',
    status: 'REJECTED',
    rejectedReason: 'As per platform policy, digital licenses activated on player software cannot be refunded.',
    adminNotes: 'License activated on Windows machine on 2026-08-15. Rejected as per policy.',
    requestedAt: '2026-08-18T14:00:00.000Z',
    updatedAt: '2026-08-19T09:30:00.000Z'
  }
];

export const SEED_ADMIN_USERS: AdminUser[] = [
  {
    id: 'adm_1',
    name: 'Aditya Agarwal',
    email: 'admin@cacoursehub.in',
    role: 'SUPER_ADMIN',
    phone: '+91 98765 43210',
    active: true,
    lastLoginAt: '2026-08-31T09:00:00.000Z',
    createdAt: '2026-01-01T00:00:00.000Z',
    permissions: ['ALL']
  },
  {
    id: 'adm_2',
    name: 'Rohan Sharma',
    email: 'rohan.orders@cacoursehub.in',
    role: 'ORDER_MANAGER',
    phone: '+91 98111 99887',
    active: true,
    lastLoginAt: '2026-08-31T08:30:00.000Z',
    createdAt: '2026-02-15T00:00:00.000Z',
    permissions: ['orders.manage', 'payments.verify', 'refunds.process', 'fulfillment.update']
  },
  {
    id: 'adm_3',
    name: 'Kavita Joshi',
    email: 'kavita.content@cacoursehub.in',
    role: 'CONTENT_MANAGER',
    phone: '+91 98222 33445',
    active: true,
    lastLoginAt: '2026-08-30T17:15:00.000Z',
    createdAt: '2026-03-01T00:00:00.000Z',
    permissions: ['courses.manage', 'combos.manage', 'faculties.manage', 'homepage.manage', 'updates.manage', 'seo.manage']
  },
  {
    id: 'adm_4',
    name: 'Siddharth Patel',
    email: 'siddharth.providers@cacoursehub.in',
    role: 'PROVIDER_MANAGER',
    phone: '+91 98333 44556',
    active: true,
    lastLoginAt: '2026-08-30T14:45:00.000Z',
    createdAt: '2026-03-10T00:00:00.000Z',
    permissions: ['providers.manage', 'provider_orders.view', 'catalogue.sync']
  },
  {
    id: 'adm_5',
    name: 'Neha Kapoor',
    email: 'neha.support@cacoursehub.in',
    role: 'SUPPORT_MANAGER',
    phone: '+91 98444 55667',
    active: true,
    lastLoginAt: '2026-08-31T09:05:00.000Z',
    createdAt: '2026-04-01T00:00:00.000Z',
    permissions: ['tickets.manage', 'reviews.moderate', 'students.communicate']
  },
  {
    id: 'adm_6',
    name: 'Gaurav Jain',
    email: 'gaurav.finance@cacoursehub.in',
    role: 'FINANCE_MANAGER',
    phone: '+91 98555 66778',
    active: true,
    lastLoginAt: '2026-08-30T19:00:00.000Z',
    createdAt: '2026-04-15T00:00:00.000Z',
    permissions: ['finance.view', 'settlements.manage', 'margins.view', 'reports.export']
  }
];

export const SEED_PROVIDER_SETTLEMENTS: ProviderSettlementRecord[] = [
  {
    id: 'set_1',
    providerId: 'prov_vsmart',
    providerName: 'VSmart Academy',
    period: 'August 2026 (W1-W3)',
    orderCount: 42,
    grossSales: 385000,
    providerCost: 327250,
    marketplaceCommission: 57750,
    amountDue: 327250,
    amountPaid: 300000,
    pendingAmount: 27250,
    status: 'PARTIALLY_PAID',
    settledAt: '2026-08-25T12:00:00.000Z',
    paymentReference: 'NEFT_VSMART_882910',
    notes: 'Advance settlement disbursed via NEFT on 25th Aug. Remaining to be settled with month-end ledger.'
  },
  {
    id: 'set_2',
    providerId: 'prov_aldine',
    providerName: 'Aldine CA',
    period: 'August 2026 (W1-W3)',
    orderCount: 28,
    grossSales: 294000,
    providerCost: 249900,
    marketplaceCommission: 44100,
    amountDue: 249900,
    amountPaid: 249900,
    pendingAmount: 0,
    status: 'SETTLED',
    settledAt: '2026-08-26T16:30:00.000Z',
    paymentReference: 'RTGS_ALDINE_994812',
    notes: 'Full cycle settlement completed for 28 fulfilled CA Final FR & Audit batches.'
  },
  {
    id: 'set_3',
    providerId: 'prov_bbvirtus',
    providerName: 'BB Virtuals',
    period: 'August 2026 (W1-W3)',
    orderCount: 35,
    grossSales: 315000,
    providerCost: 267750,
    marketplaceCommission: 47250,
    amountDue: 267750,
    amountPaid: 200000,
    pendingAmount: 67750,
    status: 'PARTIALLY_PAID',
    settledAt: '2026-08-27T14:00:00.000Z',
    paymentReference: 'NEFT_BBV_110294',
    notes: 'Interim settlement for DT regular batches.'
  },
  {
    id: 'set_4',
    providerId: 'prov_spc',
    providerName: 'Swapnil Patni Classes (SPC)',
    period: 'August 2026 (W1-W3)',
    orderCount: 19,
    grossSales: 165000,
    providerCost: 140250,
    marketplaceCommission: 24750,
    amountDue: 140250,
    amountPaid: 0,
    pendingAmount: 140250,
    status: 'PENDING',
    notes: 'Invoice generated. Pending finance approval for scheduled batch payout on 1st Sept.'
  }
];

export const SEED_BANNERS: BannerItem[] = [
  {
    id: 'ban_1',
    title: 'ICAI New Scheme 2026 Batches Launched',
    subtitle: 'Get up to 30% guaranteed institutional discount on all CA Final & Inter video lectures with authorized serial key dispatch.',
    imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1600&q=80',
    mobileImageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80',
    ctaText: 'Explore All Batches',
    targetPage: PageView.ALL_COURSES,
    targetParams: {},
    badgeText: 'LIMITED PERIOD OFFER',
    targetLevel: 'All',
    startDate: '2026-08-01',
    endDate: '2026-09-30',
    priority: 1,
    active: true,
    position: 'hero',
    createdAt: '2026-08-01T00:00:00.000Z'
  },
  {
    id: 'ban_2',
    title: 'CA Final Group 1 & 2 Combos • Save Extra ₹5,000',
    subtitle: 'Combine FR + AFM + Audit or DT + IDT with top educators and receive free physical companion books delivered to your door.',
    imageUrl: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=1600&q=80',
    ctaText: 'View Group Combos',
    targetPage: PageView.COMBOS,
    targetParams: { level: 'CA Final' },
    badgeText: 'MULTI-SUBJECT SAVINGS',
    targetLevel: 'CA Final',
    startDate: '2026-08-10',
    endDate: '2026-09-15',
    priority: 2,
    active: true,
    position: 'promo_strip',
    createdAt: '2026-08-10T00:00:00.000Z'
  },
  {
    id: 'ban_3',
    title: 'Need Guidance Choosing the Right Faculty?',
    subtitle: 'Speak with our academic counselors for unbiased advice on syllabus hours, views, validity, and exam attempt strategy.',
    imageUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1600&q=80',
    ctaText: 'Book Free Counseling',
    targetPage: PageView.NEED_HELP,
    badgeText: '1-ON-1 ACADEMIC DESK',
    targetLevel: 'All',
    startDate: '2026-08-01',
    endDate: '2026-12-31',
    priority: 3,
    active: true,
    position: 'footer',
    createdAt: '2026-08-01T00:00:00.000Z'
  }
];

export const SEED_SEO_CONFIGS: SeoConfig[] = [
  {
    id: 'seo_home',
    pageKey: 'home',
    seoTitle: 'CA Course Hub - Buy CA Final, Inter & Foundation Courses at Partner Prices',
    metaDescription: 'India’s authorized CA lecture marketplace. Compare top faculties (Praveen Sharma, Bhanwar Borana, Vishal Bhattad, etc.), views, validity, and combos with fast order tracking.',
    canonicalUrl: 'https://cacoursehub.com',
    ogTitle: 'CA Course Hub - Authorized CA Lecture Marketplace',
    ogDescription: 'Save up to 30% on CA Foundation, Intermediate, and Final video classes from top faculty academies with genuine serial keys and fast book delivery.'
  },
  {
    id: 'seo_all_courses',
    pageKey: 'all-courses',
    seoTitle: 'All CA Courses - Compare Faculty, Validity, Mode & Prices | CA Course Hub',
    metaDescription: 'Browse 100+ verified CA Final, Inter, and Foundation video courses. Filter by faculty, attempt, Google Drive, Pen Drive, and get partner discounts.'
  },
  {
    id: 'seo_combos',
    pageKey: 'combos',
    seoTitle: 'CA Group Combos & Multi-Subject Bundles | Big Savings | CA Course Hub',
    metaDescription: 'Best CA Final and Intermediate subject bundles and group combos. Save extra with multi-faculty packages.'
  },
  {
    id: 'seo_updates',
    pageKey: 'updates',
    seoTitle: 'Latest CA Updates, ICAI Exam Dates & Batch Announcements | CA Course Hub',
    metaDescription: 'Stay updated with official ICAI exam schedules, timetable releases, new syllabus guidelines, and newly launched fast-track batches.'
  },
  {
    id: 'seo_resources',
    pageKey: 'resources',
    seoTitle: 'CA Resources, Study Guides & Faculty Comparisons | CA Course Hub',
    metaDescription: 'Free expert study roadmaps, faculty comparison guides, attempt planning advice, and scoring tips for CA students.'
  }
];

export const SEED_NAVIGATION_CONFIG: NavigationConfig = {
  headerLinks: [
    { id: 'nav_home', label: 'Home', link: '/', page: PageView.HOME, order: 1, active: true },
    { id: 'nav_courses', label: 'All Courses', link: '/courses', page: PageView.ALL_COURSES, order: 2, active: true },
    { id: 'nav_combos', label: 'Combos', link: '/combos', page: PageView.COMBOS, badge: 'Hot Deals', order: 3, active: true },
    { id: 'nav_faculties', label: 'Faculties', link: '/faculty', page: PageView.FACULTY, order: 4, active: true },
    { id: 'nav_offers', label: 'Offers', link: '/offers', page: PageView.OFFERS, badge: 'Coupons', order: 5, active: true },
    { id: 'nav_updates', label: 'Updates', link: '/updates', page: PageView.UPDATES, order: 6, active: true },
    { id: 'nav_resources', label: 'Free Resources', link: '/resources', page: PageView.RESOURCES, order: 7, active: true },
    { id: 'nav_help', label: 'Need Help?', link: '/need-help', page: PageView.NEED_HELP, order: 8, active: true }
  ],
  footerLinks: [
    {
      sectionTitle: 'Courses by Level',
      items: [
        { id: 'fl_final', label: 'CA Final Video Lectures', link: '/courses?level=CA+Final', page: PageView.ALL_COURSES, params: { level: 'CA Final' }, order: 1, active: true },
        { id: 'fl_inter', label: 'CA Intermediate Batches', link: '/courses?level=CA+Intermediate', page: PageView.ALL_COURSES, params: { level: 'CA Intermediate' }, order: 2, active: true },
        { id: 'fl_found', label: 'CA Foundation Classes', link: '/courses?level=CA+Foundation', page: PageView.ALL_COURSES, params: { level: 'CA Foundation' }, order: 3, active: true },
        { id: 'fl_combos', label: 'Both Groups Mega Combos', link: '/combos', page: PageView.COMBOS, order: 4, active: true }
      ]
    },
    {
      sectionTitle: 'Student Services',
      items: [
        { id: 'fl_track', label: 'Track Order & Key Dispatch', link: '/my-orders', page: PageView.MY_ORDERS, order: 1, active: true },
        { id: 'fl_compare', label: 'Faculty Comparison Tool', link: '/compare', page: PageView.COMPARE, order: 2, active: true },
        { id: 'fl_support', label: 'Student Support Desk', link: '/support', page: PageView.SUPPORT, order: 3, active: true },
        { id: 'fl_offers', label: 'Student Discount Coupons', link: '/offers', page: PageView.OFFERS, order: 4, active: true },
        { id: 'fl_guidance', label: 'Free Faculty Counseling', link: '/need-help', page: PageView.NEED_HELP, order: 5, active: true }
      ]
    },
    {
      sectionTitle: 'Legal & Policies',
      items: [
        { id: 'fl_terms', label: 'Terms of Service', link: '/terms', page: PageView.TERMS, order: 1, active: true },
        { id: 'fl_privacy', label: 'Privacy Policy', link: '/privacy', page: PageView.PRIVACY, order: 2, active: true },
        { id: 'fl_refund', label: 'Refund & Return Policy', link: '/refund-policy', page: PageView.REFUND_POLICY, order: 3, active: true },
        { id: 'fl_dispatch', label: 'Book Dispatch & Tracking Policy', link: '/dispatch-policy', page: PageView.DISPATCH_POLICY, order: 4, active: true },
        { id: 'fl_about', label: 'About CA Course Hub', link: '/about', page: PageView.ABOUT, order: 5, active: true }
      ]
    }
  ]
};





