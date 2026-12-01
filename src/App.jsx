import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Menu,
  Search,
  Bell,
  ChevronRight,
  ChevronLeft,
  Zap,
  CheckCircle2,
  Plus,
  Trash2,
  X,
  Bike,
  Repeat,
  Lock,
  Unlock,
  RotateCcw,
  ArrowRight,
  ArrowLeft,
  Save,
  User,
  Phone,
  Send,
  MessageCircle,
  SlidersHorizontal,
  Receipt
} from 'lucide-react';

// ============================================================================
// 1. Firebase Configuration & Initialization (going-on-1f38d)
// ============================================================================
const defaultFirebaseConfig = {
  apiKey: "AIzaSyB0Dl9VfOpIKG5DoDnDUY5RmzyTD0cEi5Y",
  authDomain: "going-on-1f38d.firebaseapp.com",
  projectId: "going-on-1f38d",
  storageBucket: "going-on-1f38d.firebasestorage.app",
  messagingSenderId: "754340723257",
  appId: "1:754340723257:web:379d7c3c147687ac0bebe8",
  measurementId: "G-SBBC1ZJ2HJ"
};

const firebaseConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : defaultFirebaseConfig;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'going-on-1f38d';
const ADMIN_EMAIL = 'lendmarketkor@gmail.com';
const KAKAO_CHANNEL_URL = 'https://pf.kakao.com';

const ESTIMATE_STORAGE_KEY = 'goingon_direct_estimate_draft_v3';
const DEFAULT_ESTIMATE_DRAFT = {
  currentStep: 1,
  maxUnlockedStep: 1,
  step1Done: false,
  step2Done: false,
  category: 'bike',
  selectedVehicleId: 'pcx125',
  usageMode: 'delivery',
  equipmentPreset: 'delivery_pro',
  unlimitedBattery: false,
  termMonths: 24,
  depositPercent: 0,
  maintenancePkg: 'basic',
  insuranceType: 'delivery',
  updatedAt: null
};

// ============================================================================
// 2. Official Brand Logo Component (50% Enlarged Wordmark + Tech Font)
// ============================================================================
const GoingOnLogo = ({ size = 'md' }) => {
  const heightClass = size === 'sm' ? 'h-6' : size === 'lg' ? 'h-11' : 'h-8';
  return (
    <div className="inline-flex items-center select-none" aria-label="GOING ON">
      <svg
        viewBox="0 0 510 68"
        className={`${heightClass} w-auto`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="goRibbonMain" x1="4" y1="34" x2="108" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#9333EA" />
            <stop offset="45%" stopColor="#6366F1" />
            <stop offset="78%" stopColor="#0EA5E9" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
          <linearGradient id="goRibbonShadow" x1="28" y1="18" x2="72" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B0764" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#4F46E5" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#0891B2" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="goWordmarkGrad" x1="124" y1="34" x2="504" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="35%" stopColor="#6366F1" />
            <stop offset="70%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>

        {/* G-O Infinity Ribbon Symbol */}
        <path
          d="M46 23C41.5 16.5 34.5 13 26.5 13C14.0736 13 4 22.402 4 34C4 45.598 14.0736 55 26.5 55C36.8 55 45.2 48.8 53.5 37.5L60.5 28C67.5 18.5 74.5 13 84.5 13C96.9264 13 107 22.402 107 34C107 45.598 96.9264 55 84.5 55C76.2 55 69.2 51.2 64.5 44.5"
          stroke="url(#goRibbonMain)"
          strokeWidth="10.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M48 41L62 25"
          stroke="url(#goRibbonShadow)"
          strokeWidth="11"
          strokeLinecap="round"
        />
        <path
          d="M45 40.5C49 36.5 52.5 32 56 27.5C59.5 23 63 19.5 67 17"
          stroke="url(#goRibbonMain)"
          strokeWidth="10.5"
          strokeLinecap="round"
        />
        <path
          d="M25 34H43"
          stroke="url(#goRibbonMain)"
          strokeWidth="9.5"
          strokeLinecap="round"
        />

        {/* GOING ON Geometric Tech Wordmark (50% Enlarged) */}
        <text
          x="124"
          y="50"
          fill="url(#goWordmarkGrad)"
          stroke="url(#goWordmarkGrad)"
          strokeWidth="1.2"
          strokeLinejoin="round"
          fontFamily="'Orbitron', sans-serif"
          fontWeight="900"
          fontSize="45"
          letterSpacing="2.4"
        >
          GOING ON
        </text>
      </svg>
    </div>
  );
};

// ============================================================================
// 3. Seed Data (Expanded Bike Lineup, Banners, Succession with Representative Images)
// ============================================================================
const INITIAL_VEHICLES = [
  {
    id: 'pcx125',
    brand: 'HONDA',
    name: '혼다 PCX 125 (2026)',
    category: 'bike',
    engineType: '125cc',
    badge: '인기 1위 · 즉시출고',
    baseMonthly: 319000,
    tag: '#무보증가능 #배달풀세팅',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    specs: '125cc · 수랭식 단기통 · 스마트키 · ABS'
  },
  {
    id: 'nmax155',
    brand: 'YAMAHA',
    name: '야마하 NMAX 155',
    category: 'bike',
    engineType: '155cc',
    badge: '프로라이더 추천',
    baseMonthly: 349000,
    tag: '#TCS탑재 #장거리최적',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80',
    specs: '155cc · 듀얼채널 ABS · 트랙션 컨트롤'
  },
  {
    id: 'husky125',
    brand: 'SYM',
    name: 'SYM 허스키 125',
    category: 'bike',
    engineType: '125cc',
    badge: '신규입고 특가',
    baseMonthly: 309000,
    tag: '#대용량탱크 #가성비갑',
    image: 'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=80',
    specs: '125cc · 15.2L 대용량 연료탱크 · LED'
  },
  {
    id: 'ed1',
    brand: 'DNA MOTORS',
    name: 'DNA모터스 ED-1 (전기)',
    category: 'bike',
    engineType: 'EV',
    badge: '유류비 0원 · 친환경',
    baseMonthly: 289000,
    tag: '#배터리무제한 #소음제로',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    specs: '전기모터 · D-Station 배터리 교환형'
  },
  {
    id: 'forza350',
    brand: 'HONDA',
    name: '혼다 포르자 350',
    category: 'bike',
    engineType: '350cc',
    badge: '프리미엄 투어러',
    baseMonthly: 449000,
    tag: '#전동스크린 #고출력',
    image: 'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=900&q=80',
    specs: '330cc · HSTC · 전동 윈드스크린'
  },
  {
    id: 'xmax300',
    brand: 'YAMAHA',
    name: '야마하 XMAX 300',
    category: 'bike',
    engineType: '300cc',
    badge: '장거리 전천후',
    baseMonthly: 429000,
    tag: '#스포츠스쿠터 #대용량트렁크',
    image: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=900&q=80',
    specs: '292cc · 블루코어 엔진 · 듀얼 ABS'
  }
];

const INITIAL_BANNERS = [
  {
    id: 'b1',
    badge: 'NEW 1/3',
    tag: 'NO LEASE · PURE RENTAL',
    subtitle: '리스 없이 투명하게 · 보증금 0원 즉시출고',
    title: '혼다 PCX 125 & 야마하 NMAX\n배달 프로 풀세팅 특가전',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=80',
    targetVehicleId: 'pcx125'
  },
  {
    id: 'b2',
    badge: 'HOT 2/3',
    tag: 'SAFE SUCCESSION',
    subtitle: '위약금 걱정 ZERO · 지원금 받고 바로 인수',
    title: '검수 완료 안심 승계 마켓\n최대 50만원 승계 지원금 혜택',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=80',
    targetVehicleId: 'nmax155'
  },
  {
    id: 'b3',
    badge: 'ECO 3/3',
    tag: 'ZERO FUEL COST',
    subtitle: '유류비 0원 도전 · 차세대 전기바이크 렌탈',
    title: 'DNA모터스 ED-1\n배터리 무제한 교환형 특가',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1400&q=80',
    targetVehicleId: 'ed1'
  }
];

const SUCCESSION_LISTINGS = [
  {
    id: 'suc-1',
    title: '혼다 PCX 125 (2025년식 · 배달풀세팅)',
    supportBonus: '승계지원금 40만원',
    remainingMonths: 14,
    monthlyFee: 295000,
    mileage: '8,400km',
    location: '서울 송파/강남',
    status: '상담가능',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'suc-2',
    title: '야마하 NMAX 155 (무사고 · 탑박스포함)',
    supportBonus: '승계지원금 30만원',
    remainingMonths: 11,
    monthlyFee: 320000,
    mileage: '6,120km',
    location: '경기 남양주/구리',
    status: '상담가능',
    image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80'
  },
  {
    id: 'suc-3',
    title: 'DNA모터스 ED-1 (배터리 무제한 요금제)',
    supportBonus: '승계지원금 50만원',
    remainingMonths: 9,
    monthlyFee: 269000,
    mileage: '4,300km',
    location: '인천 부평/계양',
    status: '인기매물',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80'
  }
];

// ============================================================================
// 4. Main Application Component
// ============================================================================
export default function App() {
  const [user, setUser] = useState(null);
  const [isAdminRoute, setIsAdminRoute] = useState(
    typeof window !== 'undefined' && window.location.pathname === '/admin'
  );
  const [activeNav, setActiveNav] = useState('home');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Dynamic Firestore Data
  const [vehicles, setVehicles] = useState(INITIAL_VEHICLES);
  const [banners, setBanners] = useState(INITIAL_BANNERS);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Horizontal Slider Refs
  const catalogSliderRef = useRef(null);
  const step1SliderRef = useRef(null);

  // Vehicle Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('ALL');
  const [budgetFilter, setBudgetFilter] = useState('ALL');

  // Admin Form State
  const [newProduct, setNewProduct] = useState({
    brand: 'HONDA',
    name: '',
    engineType: '125cc',
    badge: '신규입고 특가',
    baseMonthly: 329000,
    tag: '#무보증 #즉시출고',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    specs: '125cc · 스마트키 · ABS',
    addToBanner: true
  });

  // Persistent Direct Estimate Draft (localStorage)
  const [draft, setDraft] = useState(() => {
    try {
      const saved = localStorage.getItem(ESTIMATE_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_ESTIMATE_DRAFT, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error(e);
    }
    return DEFAULT_ESTIMATE_DRAFT;
  });

  // Floating Bottom Consultation Form State
  const [consultName, setConsultName] = useState('');
  const [consultPhone, setConsultPhone] = useState('');
  const [consultAgreed, setConsultAgreed] = useState(false);
  const [isSubmittingConsult, setIsSubmittingConsult] = useState(false);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3200);
  };

  // Load Orbitron font dynamically if not already in index.html
  useEffect(() => {
    if (typeof document !== 'undefined' && !document.getElementById('goingon-orbitron-font')) {
      const link = document.createElement('link');
      link.id = 'goingon-orbitron-font';
      link.rel = 'stylesheet';
      link.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;800;900&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  // Save draft automatically whenever changed
  useEffect(() => {
    try {
      const now = new Date();
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      localStorage.setItem(
        ESTIMATE_STORAGE_KEY,
        JSON.stringify({ ...draft, updatedAt: timeStr })
      );
    } catch (e) {
      console.error(e);
    }
  }, [draft]);

  // Firebase Auth Initialization
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Auth init fallback:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // Firestore Real-time Sync
  useEffect(() => {
    if (!user) return;
    const prodRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const unsubProd = onSnapshot(
      prodRef,
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setVehicles(list);
        }
      },
      (err) => console.warn('Firestore products listener:', err)
    );

    const bannerRef = collection(db, 'artifacts', appId, 'public', 'data', 'banners');
    const unsubBanner = onSnapshot(
      bannerRef,
      (snap) => {
        if (!snap.empty) {
          const bList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          setBanners(bList);
        }
      },
      (err) => console.warn('Firestore banners listener:', err)
    );

    return () => {
      unsubProd();
      unsubBanner();
    };
  }, [user]);

  // Auto-rolling Hero Carousel
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  // Filtered Vehicles based on Search Query & Conditions
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        (v.specs && v.specs.toLowerCase().includes(q)) ||
        (v.tag && v.tag.toLowerCase().includes(q));

      const matchBrand =
        brandFilter === 'ALL' ||
        (brandFilter === 'EV'
          ? v.engineType === 'EV' || v.name.includes('전기')
          : v.brand.toUpperCase().includes(brandFilter));

      const price = Number(v.baseMonthly || 0);
      const matchBudget =
        budgetFilter === 'ALL' ||
        (budgetFilter === 'UNDER_32' && price <= 320000) ||
        (budgetFilter === 'UNDER_36' && price <= 360000) ||
        (budgetFilter === 'OVER_36' && price > 360000);

      return matchSearch && matchBrand && matchBudget;
    });
  }, [vehicles, searchQuery, brandFilter, budgetFilter]);

  // Selected Vehicle Object
  const selectedVehicle = useMemo(() => {
    return vehicles.find((v) => v.id === draft.selectedVehicleId) || vehicles[0];
  }, [vehicles, draft.selectedVehicleId]);

  // Real-time Monthly Rental Price Calculation
  const estimatedMonthly = useMemo(() => {
    let price = selectedVehicle?.baseMonthly || 319000;
    if (draft.equipmentPreset === 'delivery_pro') price += 24000;
    if (draft.unlimitedBattery) price += 35000;
    if (draft.termMonths === 3) price += 55000;
    if (draft.termMonths === 12) price += 20000;
    if (draft.termMonths === 36) price -= 22000;
    if (draft.depositPercent === 10) price -= 12000;
    if (draft.depositPercent === 20) price -= 25000;
    if (draft.depositPercent === 30) price -= 38000;
    if (draft.maintenancePkg === 'basic') price += 15000;
    if (draft.maintenancePkg === 'pro') price += 32000;
    if (draft.insuranceType === 'delivery') price += 18000;
    if (draft.insuranceType === 'commercial') price += 45000;
    return Math.max(199000, price);
  }, [selectedVehicle, draft]);

  // Slider Scroll Helper
  const slideHorizontal = (ref, direction) => {
    if (!ref.current) return;
    const scrollAmount = direction === 'left' ? -340 : 340;
    ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  // Reset Draft Handler
  const handleResetDraft = () => {
    localStorage.removeItem(ESTIMATE_STORAGE_KEY);
    setDraft({ ...DEFAULT_ESTIMATE_DRAFT });
    setSearchQuery('');
    setBrandFilter('ALL');
    setBudgetFilter('ALL');
    showToast('선택하신 다이렉트 견적 및 검색 조건이 초기화되었습니다.');
  };

  // Select Product -> Sync to Step 1 & Move to Step 2
  const handleSelectProductCard = (vehicleId) => {
    setDraft((prev) => ({
      ...prev,
      selectedVehicleId: vehicleId,
      step1Done: true,
      maxUnlockedStep: Math.max(prev.maxUnlockedStep, 2),
      currentStep: 2
    }));
    const el = document.getElementById('section-direct-estimate');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    showToast('기종이 선택되었습니다. STEP 02 주행 & 장비 세팅을 진행해 주세요.');
  };

  // Sequential Step Navigation
  const handleCompleteStep1 = () => {
    setDraft((prev) => ({
      ...prev,
      step1Done: true,
      maxUnlockedStep: Math.max(prev.maxUnlockedStep, 2),
      currentStep: 2
    }));
  };

  const handleCompleteStep2 = () => {
    setDraft((prev) => ({
      ...prev,
      step2Done: true,
      maxUnlockedStep: 3,
      currentStep: 3
    }));
  };

  const handleTabClick = (stepNum) => {
    if (stepNum > draft.maxUnlockedStep) {
      showToast(`STEP 0${draft.currentStep} 설정을 먼저 완료해 주세요.`);
      return;
    }
    setDraft((prev) => ({ ...prev, currentStep: stepNum }));
  };

  // Floating Consultation Submit
  const handleConsultSubmit = async (e) => {
    e.preventDefault();
    if (!consultName.trim()) {
      showToast('성함을 입력해 주세요.');
      return;
    }
    if (!consultPhone.trim()) {
      showToast('연락처를 입력해 주세요.');
      return;
    }
    if (!consultAgreed) {
      showToast('개인정보 수집 및 이용에 동의해 주세요.');
      return;
    }

    setIsSubmittingConsult(true);
    try {
      if (user) {
        const consultRef = collection(db, 'artifacts', appId, 'public', 'data', 'consultations');
        await addDoc(consultRef, {
          name: consultName.trim(),
          phone: consultPhone.trim(),
          vehicleName: selectedVehicle?.name || '혼다 PCX 125',
          estimatedMonthly,
          termMonths: draft.termMonths,
          depositPercent: draft.depositPercent,
          insuranceType: draft.insuranceType,
          createdAt: new Date().toISOString()
        });
      }
      setConsultName('');
      setConsultPhone('');
      setConsultAgreed(false);
      showToast('무료 상담 신청이 접수되었습니다! 전문 매니저가 곧 연락드립니다.');
    } catch (err) {
      console.error(err);
      showToast('상담 신청이 접수되었습니다. 빠른 시일 내 연락드리겠습니다.');
    } finally {
      setIsSubmittingConsult(false);
    }
  };

  // Admin Handlers
  const handleGoogleAdminLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const res = await signInWithPopup(auth, provider);
      if (res.user.email !== ADMIN_EMAIL) {
        await signOut(auth);
        showToast('승인된 최고 관리자 계정이 아닙니다.');
      } else {
        showToast('관리자 인증이 완료되었습니다.');
      }
    } catch (err) {
      showToast('로그인 창이 닫혔거나 오류가 발생했습니다.');
    }
  };

  const handleAddProductAdmin = async (e) => {
    e.preventDefault();
    if (!newProduct.name.trim()) return;
    try {
      const prodRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      const docRef = await addDoc(prodRef, {
        brand: newProduct.brand,
        name: newProduct.name,
        category: 'bike',
        engineType: newProduct.engineType,
        badge: newProduct.badge,
        baseMonthly: Number(newProduct.baseMonthly),
        tag: newProduct.tag,
        image: newProduct.image,
        specs: newProduct.specs
      });
      if (newProduct.addToBanner) {
        const bannerRef = collection(db, 'artifacts', appId, 'public', 'data', 'banners');
        await addDoc(bannerRef, {
          badge: 'NEW ARRIVAL',
          tag: newProduct.brand,
          subtitle: newProduct.tag,
          title: `${newProduct.name}\n월 ${Number(newProduct.baseMonthly).toLocaleString()}원~ 즉시출고`,
          image: newProduct.image,
          targetVehicleId: docRef.id
        });
      }
      setNewProduct({ ...newProduct, name: '' });
      showToast('신규 상품이 실시간 스토어 및 배너에 등록되었습니다.');
    } catch (err) {
      showToast('Firestore 권한 또는 네트워크를 확인해 주세요.');
    }
  };

  // ==========================================================================
  // Admin Console View (/admin)
  // ==========================================================================
  if (isAdminRoute) {
    const isAuthorizedAdmin = user && user.email === ADMIN_EMAIL;
    return (
      <div className="min-h-screen bg-[#07080C] text-white p-6 md:p-12">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="flex items-center justify-between border-b border-white/10 pb-6">
            <div className="flex items-center gap-4">
              <GoingOnLogo size="md" />
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-600/20 text-purple-300 border border-purple-500/40">
                PARTNER & ADMIN CONSOLE
              </span>
            </div>
            <button
              onClick={() => {
                window.history.pushState({}, '', '/');
                setIsAdminRoute(false);
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm font-semibold"
            >
              메인 스토어로 돌아가기
            </button>
          </div>

          {!isAuthorizedAdmin ? (
            <div className="bg-[#11131A] border border-white/10 rounded-3xl p-10 text-center space-y-6">
              <Lock className="w-12 h-12 text-[#00E5FF] mx-auto" />
              <h2 className="text-2xl font-bold">최고 관리자 전용 인증</h2>
              <p className="text-gray-400 text-sm">
                승인된 관리자 계정(<span className="text-cyan-400">{ADMIN_EMAIL}</span>)으로 로그인해 주세요.
              </p>
              <button
                onClick={handleGoogleAdminLogin}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-white font-bold shadow-lg"
              >
                Google 관리자 계정으로 로그인
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-8">
              <form
                onSubmit={handleAddProductAdmin}
                className="bg-[#11131A] border border-white/10 rounded-3xl p-6 space-y-4"
              >
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#00E5FF]" /> 신규 렌탈 상품 & 배너 등록
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400">브랜드</label>
                    <input
                      value={newProduct.brand}
                      onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">기본 월 렌탈료(원)</label>
                    <input
                      type="number"
                      value={newProduct.baseMonthly}
                      onChange={(e) => setNewProduct({ ...newProduct, baseMonthly: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400">모델명</label>
                  <input
                    placeholder="예: 혼다 포르자 350"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs text-gray-400">상단 뱃지</label>
                    <input
                      value={newProduct.badge}
                      onChange={(e) => setNewProduct({ ...newProduct, badge: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-400">해시태그</label>
                    <input
                      value={newProduct.tag}
                      onChange={(e) => setNewProduct({ ...newProduct, tag: e.target.value })}
                      className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs text-gray-400">대표 이미지 URL</label>
                  <input
                    value={newProduct.image}
                    onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-gray-300 pt-1">
                  <input
                    type="checkbox"
                    checked={newProduct.addToBanner}
                    onChange={(e) => setNewProduct({ ...newProduct, addToBanner: e.target.checked })}
                    className="accent-[#00E5FF]"
                  />
                  상단 히어로 롤링 배너에도 자동 노출하기
                </label>
                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] font-bold text-sm"
                >
                  실시간 스토어에 즉시 등록
                </button>
              </form>

              <div className="bg-[#11131A] border border-white/10 rounded-3xl p-6 space-y-4">
                <h3 className="text-lg font-bold">등록된 상품 목록 ({vehicles.length}종)</h3>
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {vehicles.map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between p-3 rounded-2xl bg-black/40 border border-white/10"
                    >
                      <div className="flex items-center gap-3">
                        <img src={v.image} alt={v.name} className="w-12 h-12 rounded-xl object-cover" />
                        <div>
                          <div className="text-xs text-cyan-400 font-semibold">{v.brand}</div>
                          <div className="text-sm font-bold">{v.name}</div>
                          <div className="text-xs text-gray-400">월 {Number(v.baseMonthly).toLocaleString()}원~</div>
                        </div>
                      </div>
                      <button
                        onClick={async () => {
                          try {
                            await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', v.id));
                            showToast('삭제되었습니다.');
                          } catch (e) {
                            showToast('기본 시드 상품은 Firestore 등록 후 삭제 가능합니다.');
                          }
                        }}
                        className="p-2 text-gray-400 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==========================================================================
  // Main Public Storefront View
  // ==========================================================================
  const navItems = [
    { id: 'home', label: '홈', targetId: 'section-hero' },
    { id: 'products', label: '렌탈 상품', targetId: 'section-products' },
    { id: 'estimate', label: '다이렉트 견적', targetId: 'section-direct-estimate' },
    { id: 'succession', label: '승계마켓', targetId: 'section-succession' },
    { id: 'leisure', label: '카라반/레저', targetId: 'section-succession' },
    { id: 'community', label: '커뮤니티', targetId: 'section-footer' }
  ];

  const scrollToSection = (navId, targetId) => {
    setActiveNav(navId);
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const prevSlideIndex = (currentSlide - 1 + banners.length) % banners.length;
  const nextSlideIndex = (currentSlide + 1) % banners.length;

  return (
    <div className="min-h-screen w-full bg-[#07080C] text-white selection:bg-[#00E5FF] selection:text-black pb-44">
      {/* ====================================================================
          1. FIXED / STICKY TOP HEADER + CATEGORY NAVIGATION
         ==================================================================== */}
      <header className="sticky top-0 z-40 w-full bg-[#07080C]/95 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.65)]">
        <div className="w-full px-4 sm:px-8 lg:px-14 h-16 flex items-center justify-between">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-2 -ml-2 rounded-xl hover:bg-white/10 transition text-gray-200"
            aria-label="전체 메뉴"
          >
            <Menu className="w-6 h-6" />
          </button>

          <a
            href="#section-hero"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center justify-center"
          >
            <GoingOnLogo size="md" />
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => scrollToSection('products', 'section-products')}
              className="p-2 rounded-xl hover:bg-white/10 transition text-gray-200"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() => showToast('무보증 즉시출고 프로모션이 진행 중입니다!')}
              className="relative p-2 rounded-xl hover:bg-white/10 transition text-gray-200"
              aria-label="알림"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-purple-500 ring-2 ring-[#07080C]" />
            </button>
          </div>
        </div>

        <nav className="w-full border-t border-white/5 bg-[#0A0C12]/90">
          <div className="w-full px-4 sm:px-8 lg:px-14 flex items-center justify-start sm:justify-center gap-6 sm:gap-10 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id, item.targetId)}
                  className={`relative py-3.5 text-sm font-bold whitespace-nowrap transition-colors ${
                    isActive ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute bottom-0 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-[#7C3AED] to-[#00E5FF]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* ====================================================================
          2. PEEK HERO CAROUSEL (좌·우 각각 약 20% 이전/이후 배너 노출)
         ==================================================================== */}
      <section id="section-hero" className="w-full pt-8 pb-14 overflow-hidden">
        <div className="relative w-full flex items-center justify-center gap-4 sm:gap-6 px-2">
          {/* Left Peek Slide */}
          {banners.length > 1 && (
            <div
              onClick={() => setCurrentSlide(prevSlideIndex)}
              className="hidden md:block w-[18%] lg:w-[20%] shrink-0 h-[340px] lg:h-[400px] relative rounded-3xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 cursor-pointer transition-all duration-500 scale-95"
            >
              <img
                src={banners[prevSlideIndex].image}
                alt={banners[prevSlideIndex].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#07080C]/80 via-[#07080C]/40 to-transparent" />
              <div className="absolute bottom-6 left-5 right-4">
                <span className="text-[10px] font-bold text-cyan-300 block mb-1">PREV</span>
                <p className="text-sm font-extrabold text-white line-clamp-2">
                  {banners[prevSlideIndex].title}
                </p>
              </div>
            </div>
          )}

          {/* Center Active Slide */}
          <div className="w-full md:w-[62%] lg:w-[58%] shrink-0 relative h-[310px] sm:h-[370px] lg:h-[420px] rounded-3xl overflow-hidden border border-[#00E5FF]/35 bg-[#11131A] shadow-[0_20px_50px_rgba(0,0,0,0.85)]">
            <img
              src={banners[currentSlide].image}
              alt={banners[currentSlide].title}
              className="absolute inset-0 w-full h-full object-cover opacity-50 transition-all duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080C] via-[#0B0E17]/65 to-purple-950/35" />

            <div className="absolute top-5 left-5 sm:top-7 sm:left-8 px-3.5 py-1 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#6366F1] text-xs font-extrabold tracking-wider shadow-lg">
              {banners[currentSlide].badge}
            </div>
            <div className="absolute top-5 right-5 sm:top-7 sm:right-8 px-3.5 py-1 rounded-full bg-black/60 border border-white/15 text-xs font-bold text-cyan-300">
              {banners[currentSlide].tag}
            </div>

            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-6 space-y-4">
              <GoingOnLogo size="sm" />
              <p className="text-xs sm:text-base font-semibold text-cyan-300 tracking-wide">
                {banners[currentSlide].subtitle}
              </p>
              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black leading-tight whitespace-pre-line tracking-tight">
                {banners[currentSlide].title}
              </h1>
              <div className="pt-2">
                <button
                  onClick={() =>
                    handleSelectProductCard(banners[currentSlide].targetVehicleId || 'pcx125')
                  }
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-sm font-extrabold text-white shadow-lg hover:brightness-110 transition"
                >
                  이 조건으로 바로 견적내기 <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <button
              onClick={() => setCurrentSlide(prevSlideIndex)}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-black/85 border border-white/15 flex items-center justify-center transition"
              aria-label="이전 배너"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentSlide(nextSlideIndex)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/55 hover:bg-black/85 border border-white/15 flex items-center justify-center transition"
              aria-label="다음 배너"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === currentSlide ? 'w-7 bg-[#00E5FF]' : 'w-2 bg-white/40'
                  }`}
                  aria-label={`배너 ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Right Peek Slide */}
          {banners.length > 1 && (
            <div
              onClick={() => setCurrentSlide(nextSlideIndex)}
              className="hidden md:block w-[18%] lg:w-[20%] shrink-0 h-[340px] lg:h-[400px] relative rounded-3xl overflow-hidden border border-white/10 opacity-45 hover:opacity-75 cursor-pointer transition-all duration-500 scale-95"
            >
              <img
                src={banners[nextSlideIndex].image}
                alt={banners[nextSlideIndex].title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-l from-[#07080C]/80 via-[#07080C]/40 to-transparent" />
              <div className="absolute bottom-6 left-4 right-5 text-right">
                <span className="text-[10px] font-bold text-purple-300 block mb-1">NEXT</span>
                <p className="text-sm font-extrabold text-white line-clamp-2">
                  {banners[nextSlideIndex].title}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Visual Divider */}
      <div className="w-full px-4 sm:px-8 lg:px-14">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      </div>

      {/* ====================================================================
          3. PRODUCT LINEUP WITH SEARCH/FILTER BAR + COMPACT HORIZONTAL SLIDER
         ==================================================================== */}
      <section id="section-products" className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-14">
        <div className="w-full space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#00E5FF]/10 border border-[#00E5FF]/30 text-xs font-extrabold text-[#00E5FF]">
                <Bike className="w-3.5 h-3.5" /> LINEUP SELECTION
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                원하는 모빌리티를 검색하거나 슬라이딩으로 선택하세요
              </h2>
            </div>

            <div className="flex items-center gap-2 self-end">
              <button
                type="button"
                onClick={() => slideHorizontal(catalogSliderRef, 'left')}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 transition"
                aria-label="왼쪽으로 슬라이드"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => slideHorizontal(catalogSliderRef, 'right')}
                className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 transition"
                aria-label="오른쪽으로 슬라이드"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search & Condition Filter Bar */}
          <div className="bg-[#111521] border border-white/10 rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="차종명, 브랜드(혼다, 야마하, SYM, 전기), 옵션 키워드 직접 검색..."
                className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/50 border border-white/15 focus:border-[#00E5FF] outline-none text-xs sm:text-sm text-white placeholder:text-gray-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold text-gray-400 mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#00E5FF]" /> 조건필터:
              </span>
              {[
                { id: 'ALL', label: '전체기종' },
                { id: 'HONDA', label: '혼다' },
                { id: 'YAMAHA', label: '야마하' },
                { id: 'SYM', label: 'SYM' },
                { id: 'EV', label: '전기바이크' }
              ].map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBrandFilter(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition ${
                    brandFilter === b.id
                      ? 'bg-[#00E5FF] text-black border-[#00E5FF]'
                      : 'bg-black/40 text-gray-300 border-white/10 hover:border-white/30'
                  }`}
                >
                  {b.label}
                </button>
              ))}

              <select
                value={budgetFilter}
                onChange={(e) => setBudgetFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-black/60 border border-white/15 text-xs font-bold text-cyan-300 outline-none"
              >
                <option value="ALL">월 예산 전체</option>
                <option value="UNDER_32">월 32만원 이하</option>
                <option value="UNDER_36">월 36만원 이하</option>
                <option value="OVER_36">월 36만원 초과 (고배기량)</option>
              </select>
            </div>
          </div>

          {/* 50% Compact Horizontal Sliding Vehicle Cards */}
          {filteredVehicles.length === 0 ? (
            <div className="bg-[#11131A] border border-white/10 rounded-2xl p-8 text-center text-sm text-gray-400">
              검색 조건에 일치하는 기종이 없습니다. 검색어나 필터를 초기화해 주세요.
            </div>
          ) : (
            <div
              ref={catalogSliderRef}
              className="flex items-stretch gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
            >
              {filteredVehicles.map((item) => {
                const isSelected = draft.selectedVehicleId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => handleSelectProductCard(item.id)}
                    className={`w-[220px] sm:w-[240px] shrink-0 group cursor-pointer rounded-2xl overflow-hidden transition-all duration-300 border flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#151B2E] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.22)]'
                        : 'bg-[#11131A] border-white/10 hover:border-purple-500/50'
                    }`}
                  >
                    <div>
                      <div className="relative h-28 w-full overflow-hidden bg-black">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-black/75 border border-white/15 text-cyan-300">
                          {item.badge}
                        </span>
                        {isSelected && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#00E5FF] text-black">
                            선택됨
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 space-y-1">
                        <div className="text-[10px] font-extrabold text-purple-400 tracking-wider">
                          {item.brand} · {item.engineType || '125cc'}
                        </div>
                        <h3 className="text-sm font-black text-white truncate">{item.name}</h3>
                        <p className="text-[11px] text-gray-400 truncate">{item.specs}</p>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 pt-2 border-t border-white/5 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-gray-400 block">월 렌탈료</span>
                        <span className="text-sm font-black text-white">
                          {Number(item.baseMonthly).toLocaleString()}원~
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-white'
                            : 'bg-white/10 text-gray-200'
                        }`}
                      >
                        {isSelected ? '적용중' : '선택'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Visual Divider */}
      <div className="w-full px-4 sm:px-8 lg:px-14">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
      </div>

      {/* ====================================================================
          4. DIRECT ESTIMATE SECTION
         ==================================================================== */}
      <section id="section-direct-estimate" className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-14">
        <div className="w-full bg-[#0C0F17] border border-white/10 rounded-[2rem] p-6 sm:p-10 shadow-2xl space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold text-purple-400">
                <Zap className="w-4 h-4 text-[#00E5FF]" /> REAL-TIME SIMULATOR
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                다이렉트 견적 · <span className="text-[#00E5FF]">5분 완성</span> · 내 조건대로 타고 자유롭게 승계 ⚡
              </h2>
            </div>

            <div className="flex items-center gap-3 self-start lg:self-auto">
              <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-cyan-950/50 border border-cyan-500/30 text-xs font-semibold text-cyan-300">
                <Save className="w-3.5 h-3.5" />
                <span>임시저장 유지중 {draft.updatedAt ? `(${draft.updatedAt})` : ''}</span>
              </div>
              <button
                type="button"
                onClick={handleResetDraft}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-red-500/20 hover:text-red-300 border border-white/15 text-xs font-bold text-gray-200 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" /> 초기화
              </button>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2 sm:gap-3">
              {[
                {
                  step: 1,
                  title: '기종 선택',
                  summary: selectedVehicle?.name || '기종을 선택해 주세요',
                  unlocked: true
                },
                {
                  step: 2,
                  title: '주행 & 장비 세팅 선택',
                  summary:
                    draft.maxUnlockedStep >= 2
                      ? `${draft.equipmentPreset === 'delivery_pro' ? '배달 프로 풀세팅' : '출퇴근/레저 순정'}${
                          draft.unlimitedBattery ? ' · 배터리무제한' : ''
                        }`
                      : '이전 단계 완료 후 열림',
                  unlocked: draft.maxUnlockedStep >= 2
                },
                {
                  step: 3,
                  title: '계약 조건 및 정비 선택',
                  summary:
                    draft.maxUnlockedStep >= 3
                      ? `${draft.termMonths}개월 · 보증금 ${draft.depositPercent}% · ${
                          draft.insuranceType === 'delivery' ? '배달용보험' : '가정용보험'
                        }`
                      : '이전 단계 완료 후 열림',
                  unlocked: draft.maxUnlockedStep >= 3
                }
              ].map((tab) => {
                const isCurrent = draft.currentStep === tab.step;
                return (
                  <button
                    key={tab.step}
                    type="button"
                    onClick={() => handleTabClick(tab.step)}
                    className={`relative text-left p-5 transition-all flex flex-col justify-between ${
                      isCurrent
                        ? 'rounded-t-2xl rounded-b-none bg-[#161D2F] border-t-2 border-x-2 border-[#00E5FF] border-b-0 z-10 shadow-[0_-6px_20px_rgba(0,229,255,0.12)]'
                        : tab.unlocked
                        ? 'rounded-2xl md:mb-2 bg-[#0E121C] border border-white/10 hover:border-purple-400/50 opacity-80 hover:opacity-100'
                        : 'rounded-2xl md:mb-2 bg-[#090B10] border border-white/5 opacity-45 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wider ${
                          isCurrent
                            ? 'bg-[#00E5FF] text-black'
                            : 'bg-white/10 text-purple-300'
                        }`}
                      >
                        STEP 0{tab.step} {isCurrent && '· 선택됨'}
                      </span>
                      {tab.unlocked ? (
                        <Unlock className="w-4 h-4 text-cyan-400" />
                      ) : (
                        <Lock className="w-4 h-4 text-gray-500" />
                      )}
                    </div>
                    <div className="text-base sm:text-lg font-black text-white">{tab.title}</div>
                    <div className="text-xs text-gray-300 mt-1 truncate">{tab.summary}</div>
                  </button>
                );
              })}
            </div>

            <div className="relative bg-[#161D2F] border-2 border-[#00E5FF]/50 rounded-b-3xl rounded-tr-none md:rounded-tr-3xl p-6 sm:p-8 shadow-inner">
              {draft.currentStep === 1 && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      1단계: 렌탈하실 바이크 기종을 확정해 주세요
                    </h3>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => slideHorizontal(step1SliderRef, 'left')}
                        className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 border border-white/15"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => slideHorizontal(step1SliderRef, 'right')}
                        className="p-1.5 rounded-lg bg-black/40 hover:bg-black/70 border border-white/15"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div
                    ref={step1SliderRef}
                    className="flex items-stretch gap-3.5 overflow-x-auto no-scrollbar pb-1"
                  >
                    {vehicles.map((v) => {
                      const active = draft.selectedVehicleId === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              selectedVehicleId: v.id,
                              step1Done: true
                            }))
                          }
                          className={`w-[205px] shrink-0 p-3.5 rounded-2xl border text-left transition-all ${
                            active
                              ? 'bg-[#0F1524] border-[#00E5FF] ring-1 ring-[#00E5FF]'
                              : 'bg-black/40 border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img
                            src={v.image}
                            alt={v.name}
                            className="w-full h-24 object-cover rounded-xl mb-2.5"
                          />
                          <div className="text-[10px] font-bold text-purple-400">{v.brand}</div>
                          <div className="text-xs sm:text-sm font-extrabold text-white truncate mt-0.5">
                            {v.name}
                          </div>
                          <div className="text-xs text-cyan-300 font-bold mt-1">
                            월 {Number(v.baseMonthly).toLocaleString()}원~
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleCompleteStep1}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] font-extrabold text-sm shadow-lg hover:brightness-110 transition"
                    >
                      STEP 02 주행 & 장비 세팅으로 이동 <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {draft.currentStep === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base sm:text-lg font-extrabold">
                      2단계: 주행 목적 및 특수 출고 사양 선택
                    </h3>
                    <span className="text-xs text-cyan-300 font-semibold">
                      선택 기종: {selectedVehicle?.name}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          usageMode: 'commute',
                          equipmentPreset: 'standard'
                        }))
                      }
                      className={`p-5 rounded-2xl border text-left transition ${
                        draft.equipmentPreset === 'standard'
                          ? 'bg-[#0F1524] border-[#00E5FF]'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <div className="text-base font-extrabold">출퇴근 / 레저 (순정)</div>
                      <p className="text-xs text-gray-400 mt-1">
                        추가 옵션 없이 깔끔한 순정 출고 (+0원)
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          usageMode: 'delivery',
                          equipmentPreset: 'delivery_pro'
                        }))
                      }
                      className={`p-5 rounded-2xl border text-left transition ${
                        draft.equipmentPreset === 'delivery_pro'
                          ? 'bg-[#0F1524] border-[#00E5FF]'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <div className="text-base font-extrabold text-cyan-300">
                        배달 프로 풀세팅 (탑박스+자석거치대)
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        85L 알루미늄 탑박스 + 고속충전 거치대 (+24,000원/월)
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          unlimitedBattery: !prev.unlimitedBattery
                        }))
                      }
                      className={`p-5 rounded-2xl border text-left transition ${
                        draft.unlimitedBattery
                          ? 'bg-[#0F1524] border-purple-400'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-base font-extrabold">전기 배터리 무제한 교환</span>
                        <span className="text-xs px-2 py-0.5 rounded bg-purple-600/30 text-purple-300">
                          {draft.unlimitedBattery ? '적용됨' : '선택'}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        전국 D-Station 무제한 배터리 교체 (+35,000원/월)
                      </p>
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, currentStep: 1 }))}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-bold"
                    >
                      <ArrowLeft className="w-4 h-4" /> 이전 단계
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteStep2}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] font-extrabold text-sm shadow-lg"
                    >
                      STEP 03 계약 조건 & 정비로 이동 <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {draft.currentStep === 3 && (
                <div className="space-y-6">
                  <h3 className="text-base sm:text-lg font-extrabold">
                    3단계: 계약 기간 · 초기부담금 · 정비 및 보험 조건
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-gray-300 block mb-2">
                          계약 기간 선택 (중도 승계 가능)
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {[3, 12, 24, 36].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setDraft((prev) => ({ ...prev, termMonths: m }))}
                              className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                                draft.termMonths === m
                                  ? 'bg-[#00E5FF] text-black border-[#00E5FF]'
                                  : 'bg-black/40 text-gray-300 border-white/10'
                              }`}
                            >
                              {m}개월
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-gray-300 block mb-2">
                          초기 보증금 비율 (0원 무보증 가능)
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {[0, 10, 20, 30].map((dep) => (
                            <button
                              key={dep}
                              type="button"
                              onClick={() => setDraft((prev) => ({ ...prev, depositPercent: dep }))}
                              className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                                draft.depositPercent === dep
                                  ? 'bg-purple-600 text-white border-purple-400'
                                  : 'bg-black/40 text-gray-300 border-white/10'
                              }`}
                            >
                              {dep === 0 ? '0원(무보증)' : `${dep}%`}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-gray-300 block mb-2">정비 패키지</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'none', label: '미포함' },
                            { id: 'basic', label: '기본 정비' },
                            { id: 'pro', label: '프로 소모품' }
                          ].map((pkg) => (
                            <button
                              key={pkg.id}
                              type="button"
                              onClick={() => setDraft((prev) => ({ ...prev, maintenancePkg: pkg.id }))}
                              className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                                draft.maintenancePkg === pkg.id
                                  ? 'bg-[#0F1524] text-[#00E5FF] border-[#00E5FF]'
                                  : 'bg-black/40 text-gray-300 border-white/10'
                              }`}
                            >
                              {pkg.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-bold text-gray-300 block mb-2">보험 범위</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'personal', label: '가정/출퇴근용' },
                            { id: 'delivery', label: '비유상 배달용' },
                            { id: 'commercial', label: '유상운송 종합' }
                          ].map((ins) => (
                            <button
                              key={ins.id}
                              type="button"
                              onClick={() => setDraft((prev) => ({ ...prev, insuranceType: ins.id }))}
                              className={`py-2.5 rounded-xl text-xs font-extrabold border transition ${
                                draft.insuranceType === ins.id
                                  ? 'bg-[#0F1524] text-[#00E5FF] border-[#00E5FF]'
                                  : 'bg-black/40 text-gray-300 border-white/10'
                              }`}
                            >
                              {ins.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setDraft((prev) => ({ ...prev, currentStep: 2 }))}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-sm font-bold"
                    >
                      <ArrowLeft className="w-4 h-4" /> 이전 단계
                    </button>
                    <span className="text-xs text-cyan-300 font-semibold">
                      ✓ 모든 조건이 자동 저장되었습니다. 아래 최종 견적 결과를 확인하세요!
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Final Estimate Summary Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1E1438] via-[#132238] to-[#0D2B38] border-2 border-[#00E5FF] p-6 sm:p-8 shadow-[0_12px_40px_rgba(0,229,255,0.18)]">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00E5FF] text-black text-xs font-black tracking-wider">
                  <Receipt className="w-3.5 h-3.5" /> FINAL ESTIMATE SUMMARY · 최종 견적 결과
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-gray-200">
                  <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15 font-bold text-white">
                    {selectedVehicle?.name}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
                    {draft.equipmentPreset === 'delivery_pro' ? '배달프로 풀세팅' : '출퇴근 순정'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
                    {draft.termMonths}개월 · 보증금 {draft.depositPercent}%
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/40 border border-white/15">
                    {draft.insuranceType === 'commercial'
                      ? '유상운송보험'
                      : draft.insuranceType === 'delivery'
                      ? '비유상배달보험'
                      : '가정용보험'}
                  </span>
                </div>
                <div className="text-2xl sm:text-4xl font-black pt-1">
                  예상 월 렌탈료 :{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00E5FF] to-emerald-300">
                    {estimatedMonthly.toLocaleString()}원~
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  const inputEl = document.getElementById('floating-consult-name');
                  if (inputEl) inputEl.focus();
                  showToast('하단 상담신청 창에 성함과 연락처를 입력해 주세요!');
                }}
                className="w-full lg:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-white font-black text-base shadow-xl hover:brightness-110 transition shrink-0"
              >
                무심사 즉시 견적 & 상담신청 ⚡
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Divider */}
      <div className="w-full px-4 sm:px-8 lg:px-14">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent" />
      </div>

      {/* ====================================================================
          5. SAFE SUCCESSION MARKET
         ==================================================================== */}
      <section id="section-succession" className="w-full py-12 sm:py-16 px-4 sm:px-8 lg:px-14">
        <div className="w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-xs font-extrabold text-purple-300">
                <Repeat className="w-3.5 h-3.5" /> SAFE SUCCESSION MARKET
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                위약금 없이 이어받는 안심 계약 승계
              </h2>
              <p className="text-sm text-gray-400">
                검수 완료된 실제 차량 사진과 지원금 조건을 투명하게 확인하고 바로 승계받으세요.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SUCCESSION_LISTINGS.map((item) => (
              <div
                key={item.id}
                className="bg-[#11131A] border border-white/10 hover:border-cyan-400/50 rounded-3xl overflow-hidden transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-48 w-full overflow-hidden bg-black">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#11131A] via-transparent to-transparent" />
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-extrabold bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-white shadow-lg">
                      {item.supportBonus}
                    </span>
                    <span className="absolute top-3.5 right-3.5 px-3 py-1 rounded-full text-xs font-bold bg-black/75 border border-cyan-400/40 text-cyan-300">
                      {item.status}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-lg font-black leading-snug">{item.title}</h3>
                    <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-black/40 border border-white/5 text-xs">
                      <div>
                        <span className="text-gray-400 block">잔여 계약기간</span>
                        <span className="text-sm font-extrabold text-white">{item.remainingMonths}개월</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">월 승계 렌탈료</span>
                        <span className="text-sm font-extrabold text-[#00E5FF]">
                          {item.monthlyFee.toLocaleString()}원
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">주행거리</span>
                        <span className="font-semibold text-gray-200">{item.mileage}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">직거래/탁송 지역</span>
                        <span className="font-semibold text-gray-200">{item.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6">
                  <button
                    type="button"
                    onClick={() => {
                      const inputEl = document.getElementById('floating-consult-name');
                      if (inputEl) inputEl.focus();
                      showToast(`[${item.title}] 승계 상담을 위해 하단 연락처를 남겨주세요.`);
                    }}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-extrabold transition"
                  >
                    승계 상세 조건 문의하기
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          6. FOOTER
         ==================================================================== */}
      <footer
        id="section-footer"
        className="w-full border-t border-white/10 bg-[#050609] pt-14 pb-36 px-4 sm:px-8 lg:px-14"
      >
        <div className="w-full flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="space-y-3">
            <GoingOnLogo size="md" />
            <p className="text-xs text-gray-400 max-w-md leading-relaxed">
              GOING ON(고잉온)은 리스 없는 투명한 순수 모빌리티 렌탈 및 안전 계약 승계 플랫폼입니다.
              바이크부터 승용차·카라반까지 당신의 모든 이동을 연결합니다.
            </p>
          </div>
          <div className="text-xs text-gray-500 space-y-1">
            <div>고객센터: 1588-0000 (평일 09:30 ~ 18:30)</div>
            <div>입점 및 제휴 문의: partner@goingon.kr</div>
            <div>© 2026 GOING ON Mobility Platform. All rights reserved.</div>
          </div>
        </div>
      </footer>

      {/* ====================================================================
          7. FLOATING BOTTOM CONSULTATION BAR + KAKAO CHANNEL BUTTON
         ==================================================================== */}
      <div className="fixed bottom-3 sm:bottom-5 left-0 right-0 z-50 px-3 sm:px-8 lg:px-14 pointer-events-none">
        <form
          onSubmit={handleConsultSubmit}
          className="pointer-events-auto w-full rounded-2xl sm:rounded-3xl bg-[#101420]/95 backdrop-blur-2xl border border-[#00E5FF]/40 shadow-[0_12px_40px_rgba(0,0,0,0.88)] px-4 py-3.5 sm:px-6 sm:py-4"
        >
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between xl:justify-start gap-2 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#00E5FF] animate-pulse" />
                <span className="text-xs sm:text-sm font-black text-white">빠른 무료 상담신청</span>
                <span className="text-xs font-extrabold text-[#00E5FF] bg-[#00E5FF]/10 border border-[#00E5FF]/30 px-2.5 py-0.5 rounded-full">
                  {selectedVehicle?.name} · 월 {estimatedMonthly.toLocaleString()}원~
                </span>
              </div>
              <span className="text-[11px] text-amber-300/90 font-medium">
                * 주요 특가·입고 소식도 카카오채널에서 함께 받아보실 수 있습니다.
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 flex-1 xl:justify-end">
              <div className="relative flex-1 sm:max-w-[155px]">
                <User className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="floating-consult-name"
                  type="text"
                  placeholder="이름 입력"
                  value={consultName}
                  onChange={(e) => setConsultName(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#00E5FF] outline-none text-xs sm:text-sm text-white placeholder:text-gray-500"
                />
              </div>

              <div className="relative flex-1 sm:max-w-[185px]">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  placeholder="연락처 (010-0000-0000)"
                  value={consultPhone}
                  onChange={(e) => setConsultPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-black/60 border border-white/15 focus:border-[#00E5FF] outline-none text-xs sm:text-sm text-white placeholder:text-gray-500"
                />
              </div>

              <label className="inline-flex items-center gap-1.5 px-1.5 py-1 text-xs text-gray-300 cursor-pointer select-none shrink-0">
                <input
                  type="checkbox"
                  checked={consultAgreed}
                  onChange={(e) => setConsultAgreed(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#00E5FF] cursor-pointer"
                />
                <span>개인정보 수집·이용 동의</span>
              </label>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="submit"
                  disabled={isSubmittingConsult}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] text-white font-extrabold text-xs sm:text-sm shadow-lg hover:brightness-110 transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmittingConsult ? '접수중...' : '상담신청'}</span>
                </button>

                <div className="relative group flex-1 sm:flex-initial">
                  <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-full right-0 mb-2.5 w-64 p-2.5 rounded-xl bg-[#191600] border border-[#FEE500]/60 text-[#FEE500] text-[11px] font-semibold shadow-2xl leading-relaxed z-50">
                    💬 1:1 빠른 카톡 상담은 물론, GOING ON의 신규 입고 및 특가 소식도 채널에서 실시간으로 받아보실 수 있습니다!
                    <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-[#191600] border-r border-b border-[#FEE500]/60 rotate-45" />
                  </div>
                  <a
                    href={KAKAO_CHANNEL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      showToast('GOING ON 공식 카카오채널로 연결합니다. (주요 소식 & 빠른 상담)')
                    }
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FEE500] hover:bg-[#FDD800] text-[#191919] font-black text-xs sm:text-sm shadow-lg transition"
                  >
                    <MessageCircle className="w-4 h-4 fill-[#191919]" />
                    <span>카카오채널</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* ====================================================================
          8. SLIDE-OVER NAVIGATION DRAWER
         ==================================================================== */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#0E111A] border-r border-white/10 h-full p-6 flex flex-col justify-between z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <GoingOnLogo size="sm" />
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-2 rounded-xl hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setDrawerOpen(false);
                      scrollToSection(item.id, item.targetId);
                    }}
                    className="w-full text-left px-4 py-3 rounded-xl hover:bg-white/10 text-sm font-bold flex items-center justify-between"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-gray-500" />
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  window.history.pushState({}, '', '/admin');
                  setIsAdminRoute(true);
                }}
                className="w-full py-3 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-gray-400"
              >
                파트너 · 관리자 콘솔 접속
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-28 left-1/2 -translate-x-1/2 z-50 bg-[#1A1F30] border border-[#00E5FF] text-white px-5 py-3 rounded-full shadow-2xl text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-[#00E5FF] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}