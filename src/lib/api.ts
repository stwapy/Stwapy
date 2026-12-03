/**
 * STWAPY WEB API CLIENT
 * Connects to Stwapy Central Control Plane & State Gateway (Port 4000)
 * Operated by Stwapy Technologies Pvt LTD
 */

const CENTRAL_API_BASE = process.env.NEXT_PUBLIC_CENTRAL_API_URL || 'http://localhost:4000/api/v1';

export type UserAccountType = 'INSTITUTE_STUDENT' | 'STUDENT' | 'NORMAL_USER';
export type UserVerificationStatus = 'AUTO_VERIFIED' | 'VERIFIED' | 'PENDING' | 'REJECTED' | 'NOT_APPLICABLE';

export interface User {
  id: string;
  email: string;
  phone?: string;
  alternatePhone?: string;
  address?: string;
  fullName: string;
  avatarUrl?: string;
  role: 'STUDENT' | 'STATE_ADMIN' | 'SUPER_ADMIN';
  accountType?: UserAccountType;
  collegeName?: string;
  collegeIdNumber?: string;
  idCardImageUrl?: string;
  verificationStatus?: UserVerificationStatus;
  rejectionReason?: string;
  canSell?: boolean;
  profileComplete?: boolean;
  status: 'ACTIVE' | 'SUSPENDED';
  primaryState: string;
  createdAt: string;
}

import { ALL_COLLEGE_NAMES, ALL_ODISHA_COLLEGES } from '@/data/colleges';

// Known College Domains Mapping for Instant Auto-Detection
export const KNOWN_CAMPUS_DOMAINS: Record<string, string> = {
  'pmec.ac.in': 'Parala Maharaja Engineering College, Berhampur',
  'kiit.ac.in': 'KIIT University, Bhubaneswar',
  'iter.ac.in': 'ITER, Siksha O Anusandhan, Bhubaneswar',
  'soa.ac.in': 'ITER, Siksha O Anusandhan, Bhubaneswar',
  'outr.ac.in': 'Odisha University of Technology and Research (OUTR), Bhubaneswar',
  'cet.edu.in': 'Odisha University of Technology and Research (OUTR), Bhubaneswar',
  'vssut.ac.in': 'Veer Surendra Sai University of Technology (VSSUT), Burla',
  'nitrkl.ac.in': 'National Institute of Technology (NIT), Rourkela',
  'scbmch.in': 'SCB Medical College & Hospital, Cuttack',
  'iitbbs.ac.in': 'Indian Institute of Technology (IIT), Bhubaneswar',
  'aiimsbhubaneswar.edu.in': 'AIIMS Bhubaneswar',
  'ravenshawuniversity.ac.in': 'Ravenshaw University, Cuttack',
  'utkaluniversity.ac.in': 'Utkal University, Bhubaneswar',
  'silicon.ac.in': 'Silicon University, Bhubaneswar',
  'cgu-odisha.ac.in': 'C.V. Raman Global University, Bhubaneswar',
  'gita.edu.in': 'GITA Autonomous College, Bhubaneswar',
  'gcekjr.ac.in': 'Government College of Engineering, Keonjhar',
  'gcekbpatna.ac.in': 'Government College of Engineering, Kalahandi',
  'igitsarang.ac.in': 'Indira Gandhi Institute of Technology, Sarang',
  'iiit-bh.ac.in': 'IIIT Bhubaneswar',
  'driems.ac.in': 'DRIEMS University, Cuttack',
  'nist.edu': 'NIST University, Berhampur',
  'cutm.ac.in': 'Centurion University of Technology and Management',
  'xim.edu.in': 'XIM University, Bhubaneswar',
  'bgu.ac.in': 'Birla Global University, Bhubaneswar',
  'srisriuniversity.edu.in': 'Sri Sri University, Cuttack',
  'abit-edu.in': 'Ajay Binay Institute of Technology, Cuttack',
  'bietbhadrak.ac.in': 'Bhadrak Institute of Engineering and Technology',
  'trident.ac.in': 'Trident Academy of Technology, Bhubaneswar',
  'mkcgmch.org': 'MKCG Medical College and Hospital, Berhampur',
  'vimsar.ac.in': 'VIMSAR, Burla, Sambalpur',
  'nluo.ac.in': 'National Law University Odisha, Cuttack',
};

// 286 Deduplicated Colleges List
export const CAMPUS_INSTITUTIONS_LIST: string[] = ALL_COLLEGE_NAMES;
export { ALL_ODISHA_COLLEGES };

export const COLLEGE_DOMAIN_EXTENSIONS = [
  '.edu',
  '.ac.in',
  '.edu.in',
  '.college',
  '.university',
  '.school',
  '.institute',
  '.academy',
  '.res.in',
];

/**
 * Checks whether an email address belongs to an academic / college / educational domain.
 * Recognizes .edu, .ac.in, .edu.in, .college, .university, .school, .institute, .academy, and known campuses.
 */
export function isInstituteEmail(email: string): boolean {
  if (!email || !email.includes('@')) return false;
  const domain = email.split('@')[1].toLowerCase().trim();
  
  // Exclude common public non-educational email providers
  const publicProviders = [
    'gmail.com',
    'yahoo.com',
    'outlook.com',
    'hotmail.com',
    'icloud.com',
    'proton.me',
    'protonmail.com',
    'zoho.com',
    'rediffmail.com',
    'aol.com',
    'mail.com',
    'ymail.com',
    'live.com',
  ];
  if (publicProviders.includes(domain)) return false;

  // Check known college domain mapping
  if (KNOWN_CAMPUS_DOMAINS[domain]) return true;

  // Check all standard and generic educational extensions
  for (const ext of COLLEGE_DOMAIN_EXTENSIONS) {
    if (domain.endsWith(ext) || domain.includes(`${ext}.`)) {
      return true;
    }
  }

  return false;
}

/**
 * Resolves college name from academic domain email:
 * 1. Checks KNOWN_CAMPUS_DOMAINS and registered domains
 * 2. Checks if a similar college name or acronym exists in the 286 colleges list
 * 3. If not listed and no similar college name found, adds/returns domain prefix uppercase (e.g. pmec.ac.in -> PMEC)
 */
export function detectCollegeFromEmail(email: string): string {
  if (!email || !email.includes('@')) return '';
  const domain = email.split('@')[1].toLowerCase().trim();
  const domainPrefix = domain.split('.')[0].trim().toLowerCase();
  
  if (KNOWN_CAMPUS_DOMAINS[domain]) {
    return KNOWN_CAMPUS_DOMAINS[domain];
  }

  // 1. Check in comprehensive Odisha colleges database direct domains
  const match = ALL_ODISHA_COLLEGES.find(c => c.domains && c.domains.some(d => d.toLowerCase() === domain));
  if (match) {
    return match.name;
  }

  // 2. Acronym and similar college name check against 286 colleges
  const KNOWN_ACRONYMS: Record<string, string> = {
    'pmec': 'Parala Maharaja Engineering College',
    'kiit': 'Kalinga Institute of Industrial Technology',
    'nitrkl': 'National Institute of Technology',
    'nit': 'National Institute of Technology',
    'iitbbs': 'Indian Institute of Technology',
    'iit': 'Indian Institute of Technology',
    'vssut': 'Veer Surendra Sai University of Technology',
    'outr': 'Odisha University of Technology and Research',
    'cet': 'Odisha University of Technology and Research',
    'igit': 'Indira Gandhi Institute of Technology',
    'igitsarang': 'Indira Gandhi Institute of Technology',
    'iiit-bh': 'International Institute of Information Technology',
    'iiit': 'International Institute of Information Technology',
    'soa': "Siksha 'O' Anusandhan",
    'iter': "Siksha 'O' Anusandhan",
    'cvrce': 'C. V. Raman Global University',
    'cgu': 'C. V. Raman Global University',
    'cvraman': 'C. V. Raman Global University',
    'silicon': 'Silicon University',
    'gita': 'Gandhi Institute for Technological Advancement',
    'gec': 'Gandhi Engineering College',
    'nist': 'NIST University',
    'giet': 'GIET University',
    'cutm': 'Centurion University of Technology and Management',
    'xim': 'XIM University',
    'bgu': 'Birla Global University',
    'srisriuniversity': 'Sri Sri University',
    'ravenshaw': 'Ravenshaw University',
    'ravenshawuniversity': 'Ravenshaw University',
    'utkal': 'Utkal University',
    'utkaluniversity': 'Utkal University',
    'rdwu': "Rama Devi Women's University",
    'rdwuniversity': "Rama Devi Women's University",
    'suniv': 'Sambalpur University',
    'buodisha': 'Berhampur University',
    'fmuniversity': 'Fakir Mohan Autonomous College',
    'fmu': 'Fakir Mohan Autonomous College',
    'gcekjr': 'Government College of Engineering, Keonjhar',
    'gcek': 'Government College of Engineering',
    'gcekbpatna': 'Government College of Engineering, Kalahandi',
    'aiimsbhubaneswar': 'All India Institute of Medical Sciences',
    'aiims': 'All India Institute of Medical Sciences',
    'scbmch': 'SCB Medical College and Hospital',
    'scb': 'SCB Medical College and Hospital',
    'mkcgmch': 'Maharaja Krishna Chandra Gajapati Medical College',
    'mkcg': 'Maharaja Krishna Chandra Gajapati Medical College',
    'vimsar': 'Veer Surendra Sai Institute of Medical Sciences',
    'nluo': 'National Law University Odisha',
    'ouat': 'Odisha University of Agriculture and Technology',
    'cipet': 'Central Institute of Petrochemicals Engineering and Technology',
    'trident': 'Trident Academy of Technology',
    'rec': 'Raajdhani Engineering College',
    'siet': 'Synergy Institute of Engineering and Technology',
    'kist': 'Konark Institute of Science and Technology',
    'abit': 'Ajay Binay Institute of Technology'
  };

  if (KNOWN_ACRONYMS[domainPrefix]) {
    const target = KNOWN_ACRONYMS[domainPrefix].toLowerCase();
    const found = ALL_ODISHA_COLLEGES.find(c => c.name.toLowerCase().includes(target) || c.shortName.toLowerCase().includes(target));
    if (found) return found.name;
  }

  // 3. ShortName match
  const byShortName = ALL_ODISHA_COLLEGES.find(c => {
    const sn = (c.shortName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return sn === domainPrefix;
  });
  if (byShortName) return byShortName.name;

  // 4. Computed Acronym
  for (const c of ALL_ODISHA_COLLEGES) {
    const words = c.name
      .replace(/[^a-zA-Z0-9\s]/g, '')
      .split(/\s+/)
      .filter(w => !['of', 'and', 'the', 'in', 'at', 'for', 'to'].includes(w.toLowerCase()));
    const acronym = words.map(w => w[0]).join('').toLowerCase();
    if (acronym && acronym === domainPrefix) {
      return c.name;
    }
    if (domainPrefix.length > acronym.length && domainPrefix.startsWith(acronym)) {
      return c.name;
    }
  }

  // 5. Significant word containment (e.g. ravenshaw in Ravenshaw University)
  if (domainPrefix.length >= 4) {
    const byWord = ALL_ODISHA_COLLEGES.find(c => {
      const cleanName = c.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return cleanName.includes(domainPrefix) || domainPrefix.includes(cleanName);
    });
    if (byWord) return byWord.name;
  }

  // 6. IF NOT LISTED and no similar college found -> fallback to domain prefix uppercase (e.g. pmec.ac.in -> PMEC)
  return domainPrefix.toUpperCase();
}


export interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerEmail: string;
  sellerPhone?: string;
  sellerVerificationStatus: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';
  title: string;
  description: string;
  price: number;
  isNegotiable: boolean;
  condition: 'NEW' | 'LIKE_NEW' | 'GOOD' | 'FAIR' | 'FOR_PARTS';
  categoryId: string;
  categoryName: string;
  stateCode: string;
  district: string;
  city: string;
  institutionId?: string;
  institutionName?: string;
  meetingArea: string;
  status: 'ACTIVE' | 'PENDING_MODERATION' | 'RESERVED' | 'SOLD' | 'PAUSED' | 'REJECTED';
  images: { id: string; url: string; isPrimary: boolean; order: number }[];
  viewCount: number;
  isFavoritedByMe?: boolean;
  moderationNotes?: string;
  isSponsored?: boolean;
  boostPlanId?: string;
  boostPlanLabel?: string;
  boostAmountPaid?: number;
  boostStartedAt?: string;
  boostExpiresAt?: string;
  listingFeePaid?: number;
  listingFeeSlabName?: string;
  nonRefundableAccepted?: boolean;
  createdAt: string;
}

export interface ListingFeeSlab {
  id: string;
  name: string;
  minPrice: number;
  maxPrice: number;
  fee: number;
  isActive: boolean;
  description: string;
  updatedAt?: string;
}

export interface BoostPlan {
  id: string;
  name: string;
  durationHours: number;
  durationLabel: string;
  price: number;
  isActive: boolean;
  isRefundable: false;
  badgeText: string;
  description: string;
  updatedAt?: string;
}

export interface BusinessConfig {
  feeSlabs: ListingFeeSlab[];
  boostPlans: BoostPlan[];
  policy: {
    isRefundable: false;
    summary: string;
    deliverySupported: false;
    contactModel: string;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  subcategories: { id: string; name: string; slug: string }[];
}

export interface District {
  id: string;
  name: string;
  headquarter: string;
  majorCities: string[];
}

export interface Institution {
  id: string;
  name: string;
  shortName: string;
  district: string;
  city: string;
  type: string;
  address: string;
}

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 'cat-books',
    name: 'Books & Notes',
    slug: 'books-notes',
    description: 'Engineering textbooks, semester notes, and reference guides',
    icon: 'BookOpen',
    subcategories: [
      { id: 'sub-engg', name: 'Engineering Textbooks', slug: 'engineering' },
      { id: 'sub-notes', name: 'Handwritten Notes', slug: 'notes' },
    ],
  },
  {
    id: 'cat-stationery',
    name: 'Calculators & Kits',
    slug: 'calculators-kits',
    description: 'Casio calculators, mini drafters, instruments and geometry kits',
    icon: 'Wrench',
    subcategories: [
      { id: 'sub-calc', name: 'Scientific Calculators', slug: 'calculators' },
      { id: 'sub-drafter', name: 'Mini Drafters', slug: 'mini-drafters' },
    ],
  },
  {
    id: 'cat-vehicles',
    name: 'Bicycles & Cycles',
    slug: 'bicycles-cycles',
    description: 'Campus commute bicycles, mountain bikes, and accessories',
    icon: 'Bike',
    subcategories: [
      { id: 'sub-gear', name: 'Gear Bicycles', slug: 'gear-cycles' },
      { id: 'sub-single', name: 'Standard Commuter', slug: 'commuter-cycles' },
    ],
  },
  {
    id: 'cat-electronics',
    name: 'Laptops & Gadgets',
    slug: 'laptops-electronics',
    description: 'Coding laptops, monitors, PC components, and study tablets',
    icon: 'Laptop',
    subcategories: [
      { id: 'sub-laptops', name: 'Laptops', slug: 'laptops' },
      { id: 'sub-monitors', name: 'Monitors & Screens', slug: 'monitors' },
    ],
  },
  {
    id: 'cat-hostel',
    name: 'Hostel & Living',
    slug: 'hostel-living',
    description: 'Room air coolers, electric kettles, extension boards, and study lamps',
    icon: 'Home',
    subcategories: [
      { id: 'sub-coolers', name: 'Room Air Coolers', slug: 'coolers' },
      { id: 'sub-kettles', name: 'Electric Kettles', slug: 'kettles' },
    ],
  },
  {
    id: 'cat-furniture',
    name: 'Study Furniture',
    slug: 'study-furniture',
    description: 'Ergonomic study chairs, foldable study tables, and book racks',
    icon: 'Armchair',
    subcategories: [
      { id: 'sub-chairs', name: 'Study Chairs', slug: 'chairs' },
      { id: 'sub-tables', name: 'Foldable Study Desks', slug: 'desks' },
    ],
  },
  {
    id: 'cat-medical',
    name: 'Medical & Lab Gear',
    slug: 'medical-lab',
    description: 'Stethoscopes, dissection boxes, lab coats, and bone sets',
    icon: 'FlaskConical',
    subcategories: [
      { id: 'sub-stetho', name: 'Stethoscopes', slug: 'stethoscopes' },
      { id: 'sub-apron', name: 'Lab Coats & Aprons', slug: 'aprons' },
    ],
  },
  {
    id: 'cat-gadgets',
    name: 'Audio & Peripherals',
    slug: 'audio-gadgets',
    description: 'Wireless headphones, Bluetooth speakers, keyboards, and mice',
    icon: 'Music',
    subcategories: [
      { id: 'sub-headphones', name: 'Headphones', slug: 'headphones' },
      { id: 'sub-keyboards', name: 'Keyboards & Mice', slug: 'keyboards' },
    ],
  },
];

export const FALLBACK_DISTRICTS: District[] = [
  { id: 'dist-khordha', name: 'Khordha', headquarter: 'Bhubaneswar', majorCities: ['Bhubaneswar', 'Jatni', 'Khurda'] },
  { id: 'dist-cuttack', name: 'Cuttack', headquarter: 'Cuttack', majorCities: ['Cuttack', 'Choudwar', 'Athagarh'] },
  { id: 'dist-sambalpur', name: 'Sambalpur', headquarter: 'Sambalpur', majorCities: ['Sambalpur', 'Burla', 'Hirakud'] },
  { id: 'dist-sundargarh', name: 'Sundargarh', headquarter: 'Sundargarh', majorCities: ['Rourkela', 'Sundargarh', 'Rajgangpur'] },
  { id: 'dist-ganjam', name: 'Ganjam', headquarter: 'Chhatrapur', majorCities: ['Berhampur', 'Gopalpur', 'Chhatrapur'] },
  { id: 'dist-puri', name: 'Puri', headquarter: 'Puri', majorCities: ['Puri', 'Konark', 'Pipili'] },
];

export const FALLBACK_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-kiit',
    name: 'KIIT University',
    shortName: 'KIIT Bhubaneswar',
    district: 'Khordha',
    city: 'Bhubaneswar',
    type: 'Deemed University',
    address: 'Patia, Bhubaneswar, Odisha 751024',
  },
  {
    id: 'inst-outr',
    name: 'Odisha University of Technology and Research (OUTR)',
    shortName: 'OUTR Bhubaneswar',
    district: 'Khordha',
    city: 'Bhubaneswar',
    type: 'State University',
    address: 'Ghatikia, Mahalaxmi Vihar, Bhubaneswar, Odisha 751029',
  },
  {
    id: 'inst-iter',
    name: 'ITER, Siksha O Anusandhan (SOA)',
    shortName: 'ITER / SOA Bhubaneswar',
    district: 'Khordha',
    city: 'Bhubaneswar',
    type: 'Deemed University',
    address: 'Jagamara, Khandagiri, Bhubaneswar, Odisha 751030',
  },
  {
    id: 'inst-vssut',
    name: 'Veer Surendra Sai University of Technology (VSSUT)',
    shortName: 'VSSUT Burla',
    district: 'Sambalpur',
    city: 'Burla',
    type: 'State University',
    address: 'Burla, Sambalpur, Odisha 768018',
  },
  {
    id: 'inst-iitbbs',
    name: 'Indian Institute of Technology (IIT) Bhubaneswar',
    shortName: 'IIT Bhubaneswar',
    district: 'Khordha',
    city: 'Jatni / Bhubaneswar',
    type: 'Institute of National Importance',
    address: 'Argul, Jatni, Odisha 752050',
  },
  {
    id: 'inst-nitr',
    name: 'National Institute of Technology (NIT) Rourkela',
    shortName: 'NIT Rourkela',
    district: 'Sundargarh',
    city: 'Rourkela',
    type: 'Institute of National Importance',
    address: 'Sector 1, Rourkela, Odisha 769008',
  },
  {
    id: 'inst-scb',
    name: 'SCB Medical College & Hospital',
    shortName: 'SCB Medical Cuttack',
    district: 'Cuttack',
    city: 'Cuttack',
    type: 'Government Medical College',
    address: 'Manglabag, Cuttack, Odisha 753007',
  },
  {
    id: 'inst-aiims',
    name: 'All India Institute of Medical Sciences (AIIMS) Bhubaneswar',
    shortName: 'AIIMS Bhubaneswar',
    district: 'Khordha',
    city: 'Bhubaneswar',
    type: 'Institute of National Importance',
    address: 'Sijua, Patrapada, Bhubaneswar, Odisha 751019',
  },
];

export interface Conversation {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage?: string;
  buyerId: string;
  buyerName: string;
  buyerPhone?: string;
  sellerId: string;
  sellerName: string;
  sellerPhone?: string;
  lastMessageSnippet?: string;
  lastMessageTimestamp?: string;
  unreadCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  sellerId: string;
  title: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  productTitle?: string;
  productImage?: string;
  unitPrice?: number;
  totalPrice?: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  buyerId: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  totalAmount: number;
  paymentMethod: 'CASH_ON_DELIVERY' | 'UPI_ON_PICKUP' | 'ONLINE_UPI' | string;
  paymentStatus: 'PENDING' | 'PAID' | 'REFUNDED' | string;
  orderStatus: 'CONFIRMED' | 'PROCESSING' | 'READY_FOR_PICKUP' | 'COMPLETED' | 'CANCELLED' | string;
  status?: string;
  pickupPoint: string;
  institutionName?: string;
  deliveryOtp?: string;
  deliveryType?: 'PICKUP' | 'STANDARD_DELIVERY' | 'SUPERFAST_DELIVERY' | string;
  deliveryFee?: number;
  platformFee?: number;
  partialAdvanceAmount?: number;
  remainingCashAmount?: number;
  estimatedDelivery?: string;
  deliveryAddress?: {
    recipientName?: string;
    streetAddress?: string;
    city?: string;
    stateCode?: string;
    pincode?: string;
    hostelOrRoom?: string;
  };
  notes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

// Token storage helpers
export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('stwapy_token');
};

export const setToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('stwapy_token', token);
  }
};

export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('stwapy_token');
    localStorage.removeItem('stwapy_user');
  }
};

export const getStoredUser = (): User | null => {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('stwapy_user');
  return user ? JSON.parse(user) : null;
};

export const setStoredUser = (user: User): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('stwapy_user', JSON.stringify(user));
  }
};

async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['authorization'] = `Bearer ${token}`;
  }

  const url = `${CENTRAL_API_BASE}${path}`;
  const res = await fetch(url, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

export const api = {
  // Auth
  async login(email: string, password: string) {
    const res: any = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (res.data?.tokens?.accessToken) {
      setToken(res.data.tokens.accessToken);
      setStoredUser(res.data.user);
    }
    return res.data;
  },

  async register(data: { email: string; password: string; fullName: string; phone?: string; primaryState?: string }) {
    const res: any = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (res.data?.tokens?.accessToken) {
      setToken(res.data.tokens.accessToken);
      setStoredUser(res.data.user);
    }
    return res.data;
  },

  async syncFirebaseUser(firebaseData: {
    email: string;
    fullName?: string;
    avatarUrl?: string;
    firebaseUid: string;
    primaryState?: string;
  }) {
    const res: any = await apiFetch('/auth/firebase-sync', {
      method: 'POST',
      body: JSON.stringify(firebaseData),
    });
    if (res.data?.tokens?.accessToken) {
      setToken(res.data.tokens.accessToken);
      setStoredUser(res.data.user);
    }
    return res.data;
  },

  async getMe(): Promise<{ user: User; memberships: any[] }> {
    const res: any = await apiFetch('/auth/me');
    if (res.data?.user) {
      setStoredUser(res.data.user);
    }
    return res.data;
  },

  logout() {
    removeToken();
  },

  // State Registry
  async getStates() {
    const res: any = await apiFetch('/states');
    return res.data;
  },

  // Odisha Marketplace (routed via Central Gateway /api/v1/odisha/*)
  async getListings(params: Record<string, string | number | undefined> = {}): Promise<Listing[]> {
    try {
      const query = new URLSearchParams();
      Object.entries(params).forEach(([key, val]) => {
        if (val !== undefined && val !== '') query.append(key, String(val));
      });
      const qs = query.toString() ? `?${query.toString()}` : '';
      const res: any = await apiFetch(`/odisha/listings${qs}`);
      return Array.isArray(res?.data) ? res.data : [];
    } catch (err) {
      console.error('Failed to load listings from backend:', err);
      return [];
    }
  },

  async getListingById(id: string): Promise<(Listing & { sellerOtherListings: Listing[] }) | null> {
    try {
      const res: any = await apiFetch(`/odisha/listings/${id}`);
      return res?.data || null;
    } catch {
      return null;
    }
  },

  async createListing(listingData: any): Promise<Listing & { receipt?: any }> {
    const res: any = await apiFetch('/odisha/listings', {
      method: 'POST',
      body: JSON.stringify(listingData),
    });
    if (!res?.data) {
      throw new Error(res?.message || 'Failed to publish listing');
    }
    return Object.assign(res.data, { receipt: res.receipt });
  },

  async boostListing(
    listingId: string,
    payload: { planId: string; paymentMethod?: string; nonRefundableAccepted: boolean }
  ): Promise<{ listing: Listing; transaction: any }> {
    const res: any = await apiFetch(`/odisha/listings/${listingId}/boost`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return { listing: res.data, transaction: res.transaction };
  },

  async getBusinessConfig(): Promise<BusinessConfig> {
    const res: any = await apiFetch('/odisha/business/config');
    return res.data;
  },

  async updateListing(id: string, updates: any): Promise<Listing> {
    const res: any = await apiFetch(`/odisha/listings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
    return res.data;
  },

  async updateListingStatus(id: string, status: string): Promise<Listing> {
    const res: any = await apiFetch(`/odisha/listings/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  async deleteListing(id: string) {
    return apiFetch(`/odisha/listings/${id}`, { method: 'DELETE' });
  },

  async getMyListings(): Promise<Listing[]> {
    try {
      const res: any = await apiFetch('/odisha/my-listings');
      return Array.isArray(res?.data) ? res.data : [];
    } catch (err) {
      console.error('Failed to load my listings:', err);
      return [];
    }
  },

  // Categories & Metadata
  async getCategories(): Promise<Category[]> {
    try {
      const res: any = await apiFetch('/odisha/categories');
      if (Array.isArray(res?.data) && res.data.length > 0) return res.data;
    } catch {}
    return FALLBACK_CATEGORIES;
  },

  // Locations & Colleges
  async getDistricts(): Promise<District[]> {
    try {
      const res: any = await apiFetch('/odisha/locations/districts');
      if (Array.isArray(res?.data) && res.data.length > 0) return res.data;
    } catch {}
    return FALLBACK_DISTRICTS;
  },

  async getInstitutions(district?: string): Promise<Institution[]> {
    try {
      const qs = district ? `?district=${encodeURIComponent(district)}` : '';
      const res: any = await apiFetch(`/odisha/locations/institutions${qs}`);
      if (Array.isArray(res?.data) && res.data.length > 0) return res.data;
    } catch {}
    if (district) {
      return FALLBACK_INSTITUTIONS.filter(
        (i) => i.district.toLowerCase() === district.toLowerCase()
      );
    }
    return FALLBACK_INSTITUTIONS;
  },

  // Favorites
  async getFavorites(): Promise<Listing[]> {
    const res: any = await apiFetch('/odisha/favorites');
    return res.data;
  },

  async toggleFavorite(listingId: string): Promise<{ isFavorited: boolean }> {
    const res: any = await apiFetch('/odisha/favorites', {
      method: 'POST',
      body: JSON.stringify({ listingId }),
    });
    return res.data;
  },

  // Buyer-Seller Messaging
  async getConversations(): Promise<Conversation[]> {
    const res: any = await apiFetch('/odisha/conversations');
    return res.data;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const res: any = await apiFetch(`/odisha/conversations/${conversationId}/messages`);
    return res.data;
  },

  async sendMessage(data: { conversationId?: string; listingId?: string; content: string; buyerPhone?: string }) {
    const res: any = await apiFetch('/odisha/conversations/messages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  // Student Verification
  async getVerificationStatus() {
    const res: any = await apiFetch('/odisha/verification/status');
    return res.data;
  },

  async submitVerification(data: {
    institutionName: string;
    enrollmentNumber: string;
    idCardUrl: string;
    degree?: string;
    yearOfStudy?: number;
  }) {
    const res: any = await apiFetch('/odisha/verification/submit', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  // Reports
  async submitReport(data: { targetType: string; targetId: string; reason: string; details?: string }) {
    return apiFetch('/odisha/reports', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Orders (retained only for historical record lookup)
  async createOrder(orderData: any): Promise<Order> {
    const res: any = await apiFetch('/odisha/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
    return res.data;
  },

  async getMyOrders(): Promise<Order[]> {
    try {
      const res: any = await apiFetch('/odisha/orders/my-orders');
      return Array.isArray(res?.data) ? res.data : [];
    } catch {
      return [];
    }
  },

  async getReceivedOrders(): Promise<Order[]> {
    try {
      const res: any = await apiFetch('/odisha/orders/received-orders');
      return Array.isArray(res?.data) ? res.data : [];
    } catch {
      return [];
    }
  },

  async updateOrderStatus(orderId: string, status: string): Promise<Order> {
    const res: any = await apiFetch(`/odisha/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data;
  },

  // Odisha State Admin
  async getOdishaAdminAnalytics() {
    const res: any = await apiFetch('/odisha/admin/analytics');
    return res.data;
  },

  async getOdishaPendingListings(): Promise<Listing[]> {
    const res: any = await apiFetch('/odisha/admin/listings/pending');
    return res.data;
  },

  async moderateListing(id: string, status: 'ACTIVE' | 'REJECTED', notes?: string) {
    return apiFetch(`/odisha/admin/listings/${id}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status, moderationNotes: notes }),
    });
  },

  async getOdishaPendingVerifications() {
    const res: any = await apiFetch('/odisha/admin/verifications');
    return res.data;
  },

  async reviewVerification(id: string, status: 'VERIFIED' | 'REJECTED', notes?: string) {
    return apiFetch(`/odisha/admin/verifications/${id}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reviewNotes: notes }),
    });
  },

  async getOdishaReports() {
    const res: any = await apiFetch('/odisha/admin/reports');
    return res.data;
  },

  async resolveReport(id: string, actionTaken: string) {
    return apiFetch(`/odisha/admin/reports/${id}/resolve`, {
      method: 'PATCH',
      body: JSON.stringify({ actionTaken }),
    });
  },

  // Central Super-Admin
  async getCentralAnalytics() {
    const res: any = await apiFetch('/admin/analytics');
    return res.data;
  },

  async getCentralHealth() {
    const res: any = await apiFetch('/admin/health');
    return res.data;
  },

  async getCentralUsers(search?: string) {
    const qs = search ? `?search=${encodeURIComponent(search)}` : '';
    const res: any = await apiFetch(`/admin/users${qs}`);
    return res.data;
  },

  async updateUserRole(userId: string, role: string, stateCode?: string) {
    return apiFetch(`/admin/users/${userId}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role, stateCode }),
    });
  },

  async updateUserStatus(userId: string, status: string) {
    return apiFetch(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async getColleges(query?: { search?: string; district?: string; type?: string; limit?: number }) {
    const params = new URLSearchParams();
    if (query?.search) params.append('search', query.search);
    if (query?.district) params.append('district', query.district);
    if (query?.type) params.append('type', query.type);
    if (query?.limit) params.append('limit', String(query.limit));
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiFetch(`/colleges${qs}`);
  },

  async detectCollege(email: string) {
    return apiFetch('/colleges/detect', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  async submitOtherCollege(data: {
    collegeName: string;
    collegeAddress: string;
    district?: string;
    registrationNo: string;
    idCardUrl: string;
    studentName?: string;
  }) {
    return apiFetch('/colleges/submit-other', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

/**
 * Direct Campus Chat Validator:
 * Allows buyers and sellers to discuss price, campus meetup spots, and share direct phone numbers.
 */
export function validateNegotiationMessage(content: string): { isValid: boolean; error?: string } {
  if (!content) return { isValid: true };
  if (content.length > 2000) {
    return { isValid: false, error: 'Message cannot exceed 2000 characters.' };
  }
  return { isValid: true };
}

