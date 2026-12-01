import React, { useState, useEffect, useMemo } from 'react';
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
  updateDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import {
  Menu,
  Search,
  Bell,
  ChevronRight,
  ChevronLeft,
  ShieldCheck,
  Zap,
  Sparkles,
  CheckCircle2,
  Plus,
  Trash2,
  Edit3,
  LogOut,
  ArrowRight,
  Bike,
  Compass,
  X,
  ExternalLink,
  AlertCircle,
  Home,
  Repeat,
  Calculator,
  ShoppingBag,
  User,
  RefreshCw,
  Award,
  RotateCcw,
  Lock,
  Check
} from 'lucide-react';

// ============================================================================
// 1. Firebase 초기화 및 플랫폼 전역 상수 설정 (going-on-1f38d)
// ============================================================================
const DEFAULT_FIREBASE_CONFIG = {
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
    : DEFAULT_FIREBASE_CONFIG;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId =
  typeof __app_id !== 'undefined' && __app_id ? __app_id : 'going-on-1f38d';

const ADMIN_EMAIL = 'lendmarketkor@gmail.com';
const ESTIMATE_STORAGE_KEY = 'goingon_direct_estimate_draft_v1';

const DEFAULT_ESTIMATE_DRAFT = {
  activeStep: 1,
  maxUnlockedStep: 1,
  channelTab: '바이크 전용',
  bikeId: 'seed-1',
  settingToggles: {
    commute: true,
    deliveryPro: true,
    evBattery: false,
    expressShip: true
  },
  quickTag: '배달프로',
  months: 24,
  depositRate: 0,
  maintLevel: '기본 정비',
  insuranceType: '배달용'
};

// ============================================================================
// 2. GOING ON 확정 로고 & 파비콘 SVG 시스템 (첨부 이미지 정밀 반영)
// ============================================================================
const GoingOnLogo = ({ size = 'md', symbolOnly = false }) => {
  const heightMap = {
    xs: 16,
    sm: 22,
    md: 26,
    lg: 32
  };
  const h = heightMap[size] || 24;
  const uid = `${size}-${symbolOnly ? 'sym' : 'full'}`;

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* 첨부된 이미지와 동일한 입체 그라데이션 GO 무한대 리본 심볼 */}
      <svg
        height={h}
        viewBox="0 0 116 58"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-[0_2px_10px_rgba(59,130,246,0.28)]"
      >
        <defs>
          <linearGradient id={`go-main-${uid}`} x1="6" y1="29" x2="110" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B3DFF" />
            <stop offset="38%" stopColor="#635BFF" />
            <stop offset="68%" stopColor="#26A6FF" />
            <stop offset="100%" stopColor="#1EE8FF" />
          </linearGradient>
          <linearGradient id={`go-cross-${uid}`} x1="42" y1="16" x2="72" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2E1065" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#1E3A8A" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#00E5FF" stopOpacity="0" />
          </linearGradient>
          <linearGradient id={`go-bar-${uid}`} x1="26" y1="29" x2="50" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#5B21B6" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>

        {/* G 내부 가로획 (뒤쪽 레이어 입체감) */}
        <path
          d="M28 29H47"
          stroke={`url(#go-bar-${uid})`}
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* 뒤로 넘어가는 대각선 리본 (우상단 -> 좌하단 교차) */}
        <path
          d="M68 15L46 43"
          stroke={`url(#go-main-${uid})`}
          strokeWidth="11"
          strokeLinecap="round"
        />
        {/* 교차 음영 */}
        <path
          d="M63 21L51 37"
          stroke={`url(#go-cross-${uid})`}
          strokeWidth="11"
          strokeLinecap="round"
        />

        {/* 메인 연속 루프: 좌측 G 오픈 루프 -> 중앙 대각선 브릿지 -> 우측 O 폐곡선 루프 */}
        <path
          d="M45 15.5C41.2 11.4 35.6 9 29 9C16.8 9 7 18.2 7 29.5C7 40.8 16.8 50 29 50C36.8 50 42.6 46.4 47.4 40.8L67.6 17.2C72.4 11.6 78.2 9 86 9C98.2 9 108 18.2 108 29.5C108 40.8 98.2 50 86 50C78.2 50 72.2 46.4 67.4 40.6"
          stroke={`url(#go-main-${uid})`}
          strokeWidth="11"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {!symbolOnly && (
        <span
          className="font-black tracking-[0.05em] uppercase bg-clip-text text-transparent bg-gradient-to-r from-[#8B3DFF] via-[#4F75FF] to-[#1EE8FF] leading-none"
          style={{
            fontSize:
              size === 'xs'
                ? '0.82rem'
                : size === 'sm'
                  ? '1.02rem'
                  : size === 'lg'
                    ? '1.38rem'
                    : '1.15rem',
            fontFamily: "'Orbitron', 'Pretendard', sans-serif"
          }}
        >
          GOING ON
        </span>
      )}
    </div>
  );
};

const injectFavicon = () => {
  if (typeof document === 'undefined') return;
  const svgFavicon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
      <rect width="64" height="64" rx="16" fill="#0D1017"/>
      <defs>
        <linearGradient id="favGrad" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stop-color="#8B3DFF"/>
          <stop offset="50%" stop-color="#3B82F6"/>
          <stop offset="100%" stop-color="#1EE8FF"/>
        </linearGradient>
      </defs>
      <g transform="translate(6, 17) scale(0.45)">
        <path d="M28 29H47" stroke="#5B21B6" stroke-width="11.5" stroke-linecap="round" fill="none"/>
        <path d="M68 15L46 43" stroke="url(#favGrad)" stroke-width="11.5" stroke-linecap="round" fill="none"/>
        <path d="M45 15.5C41.2 11.4 35.6 9 29 9C16.8 9 7 18.2 7 29.5C7 40.8 16.8 50 29 50C36.8 50 42.6 46.4 47.4 40.8L67.6 17.2C72.4 11.6 78.2 9 86 9C98.2 9 108 18.2 108 29.5C108 40.8 98.2 50 86 50C78.2 50 72.2 46.4 67.4 40.6"
          stroke="url(#favGrad)" stroke-width="11.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>
    </svg>
  `.trim();

  const encoded = `data:image/svg+xml;utf8,${encodeURIComponent(svgFavicon)}`;
  let link = document.querySelector("link[rel*='icon']");
  if (!link) {
    link = document.createElement('link');
    link.rel = 'icon';
    document.head.appendChild(link);
  }
  link.type = 'image/svg+xml';
  link.href = encoded;
  document.title = 'GOING ON | 바이크 렌탈 · 승계 모빌리티 플랫폼';
};

// ============================================================================
// 3. 기본 매물 및 히어로 배너 데이터
// ============================================================================
const INITIAL_PRODUCTS = [
  {
    id: 'seed-1',
    title: '혼다 PCX 125 (2025)',
    brand: 'HONDA',
    category: '신차렌탈',
    mobilityType: '바이크',
    monthlyPrice: 298000,
    deposit: 0,
    periodMonths: 24,
    remainingMonths: null,
    supportBonus: 0,
    partnerName: '강남 모빌리티허브',
    tags: ['인기', '무보증금', '즉시출고'],
    badge: '신차렌탈',
    imageUrl:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    description:
      '배달·출퇴근 압도적 1위 모델. 자석거치대, 85L 알루미늄 탑박스, 열선그립 풀세팅 장착 출고.'
  },
  {
    id: 'seed-2',
    title: '야마하 NMAX 155',
    brand: 'YAMAHA',
    category: '신차렌탈',
    mobilityType: '바이크',
    monthlyPrice: 339000,
    deposit: 0,
    periodMonths: 24,
    remainingMonths: null,
    supportBonus: 0,
    partnerName: '수도권 스마트렌탈',
    tags: ['인기', '듀얼ABS', '즉시출고'],
    badge: '신차렌탈',
    imageUrl:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=900&q=80',
    description:
      '스포티한 주행감과 뛰어난 제동 안정성. 장시간 주행에도 피로도가 적은 프리미엄 스쿠터.'
  },
  {
    id: 'seed-3',
    title: 'SYM 허스키 125',
    brand: 'SYM',
    category: '중고렌탈',
    mobilityType: '바이크',
    monthlyPrice: 239000,
    deposit: 0,
    periodMonths: 12,
    remainingMonths: null,
    supportBonus: 0,
    partnerName: '바이크랩 인증센터',
    tags: ['무보증금', '가성비', '즉시출고'],
    badge: '중고특가',
    imageUrl:
      'https://images.unsplash.com/photo-1591637333184-19aa84b3e01f?auto=format&fit=crop&w=900&q=80',
    description:
      '32가지 정밀 진단 통과한 S급 인증 중고 매물. 부담 없는 월 렌탈료로 즉시 출고 가능합니다.'
  },
  {
    id: 'seed-4',
    title: 'DNA모터스 ED-1 전기',
    brand: 'DNA MOTORS',
    category: '전기바이크',
    mobilityType: '바이크',
    monthlyPrice: 269000,
    deposit: 0,
    periodMonths: 18,
    remainingMonths: null,
    supportBonus: 0,
    partnerName: '그린모빌리티 파트너스',
    tags: ['전기바이크', '유류비0원', '무보증금'],
    badge: '전기특가',
    imageUrl:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=80',
    description:
      '전국 배터리 교환 스테이션 무제한 이용 가능. 유지비 절감에 최적화된 도심형 전기 스쿠터.'
  },
  {
    id: 'seed-5',
    title: '혼다 PCX 125 (2025)',
    brand: 'HONDA',
    category: '승계마켓',
    mobilityType: '바이크',
    monthlyPrice: 285000,
    deposit: 0,
    periodMonths: 24,
    remainingMonths: 14,
    supportBonus: 400000,
    partnerName: '개인승계 · 인증완료',
    tags: ['승계대기', '무심사'],
    badge: '지원금',
    imageUrl:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    description:
      '잔여 14개월 · 승계 지원금 40만 원 현금 지원 조건. 무사고 정밀 검수 완료 매물.'
  },
  {
    id: 'seed-6',
    title: '혼다 포르자 350',
    brand: 'HONDA',
    category: '승계마켓',
    mobilityType: '바이크',
    monthlyPrice: 375000,
    deposit: 0,
    periodMonths: 24,
    remainingMonths: 11,
    supportBonus: 350000,
    partnerName: '개인승계 · 인증완료',
    tags: ['승계대기', '단기11개월'],
    badge: '지원금',
    imageUrl:
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=900&q=80',
    description:
      '잔여 11개월 쿼터급 프리미엄 스쿠터. 승계 지원금 35만 원 제공 및 소모품 신품 교체 완료.'
  }
];

const HERO_BANNERS = [
  {
    id: 'b-1',
    productId: 'seed-1',
    topSub: '전용 오토바이·모빌리티 렌탈 특가 기획전',
    title: '초기비용 0원,\n오늘 신청 내일 출고!',
    badgeLeft: 'NEW',
    badgeRight: 'HOT',
    image:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'b-2',
    productId: 'seed-2',
    topSub: '2026 신규 입고 · 배달 프로 풀세팅 무상 지원',
    title: '야마하 NMAX 155\n월 339,000원 즉시출고',
    badgeLeft: 'NEW',
    badgeRight: 'BEST',
    image:
      'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'b-3',
    productId: 'seed-4',
    topSub: '유류비 0원 도전 · 차세대 전기바이크 렌탈',
    title: 'DNA모터스 ED-1\n배터리 무제한 교환형 특가',
    badgeLeft: 'NEW',
    badgeRight: 'ECO',
    image:
      'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=80'
  },
  {
    id: 'b-4',
    productId: 'seed-5',
    topSub: '위약금 걱정 없는 1:1 안심 계약 승계 마켓',
    title: '승계 지원금 최대 40만원,\n잔여 기간만 가볍게 이용!',
    badgeLeft: 'HOT',
    badgeRight: '승계',
    image:
      'https://images.unsplash.com/photo-1609630875171-b1321377ee65?auto=format&fit=crop&w=1400&q=80'
  }
];

// ============================================================================
// 4. 메인 애플리케이션 컴포넌트
// ============================================================================
export default function App() {
  const [route, setRoute] = useState(() => {
    if (typeof window !== 'undefined') {
      if (
        window.location.pathname.endsWith('/admin') ||
        window.location.hash === '#/admin'
      ) {
        return 'admin';
      }
    }
    return 'home';
  });

  // Firebase Auth & Firestore 상태
  const [fbUser, setFbUser] = useState(null);
  const [adminUser, setAdminUser] = useState(null);
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [products, setProducts] = useState([]);

  // 상단 네비게이션 & 배너 상태
  const [topNavTab, setTopNavTab] = useState('홈');
  const [bottomNavTab, setBottomNavTab] = useState('홈');
  const [heroIndex, setHeroIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // 임시저장 불러오기 헬퍼
  const loadSavedDraft = () => {
    if (typeof window === 'undefined') return DEFAULT_ESTIMATE_DRAFT;
    try {
      const saved = window.localStorage.getItem(ESTIMATE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_ESTIMATE_DRAFT,
          ...parsed,
          settingToggles: {
            ...DEFAULT_ESTIMATE_DRAFT.settingToggles,
            ...(parsed.settingToggles || {})
          }
        };
      }
    } catch (e) {
      console.error('Failed to load estimate draft:', e);
    }
    return DEFAULT_ESTIMATE_DRAFT;
  };

  const initialDraft = useMemo(() => loadSavedDraft(), []);

  // 다이렉트 견적 STEP 01 ~ 03 상태 (임시저장 연동 + 순차 단계 잠금)
  const [activeStep, setActiveStep] = useState(initialDraft.activeStep);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState(initialDraft.maxUnlockedStep);
  const [estChannelTab, setEstChannelTab] = useState(initialDraft.channelTab);
  const [estBikeId, setEstBikeId] = useState(initialDraft.bikeId);
  const [estSettingToggles, setEstSettingToggles] = useState(initialDraft.settingToggles);
  const [estQuickTag, setEstQuickTag] = useState(initialDraft.quickTag);
  const [estMonths, setEstMonths] = useState(initialDraft.months);
  const [estDepositRate, setEstDepositRate] = useState(initialDraft.depositRate);
  const [estMaintLevel, setEstMaintLevel] = useState(initialDraft.maintLevel);
  const [estInsuranceType, setEstInsuranceType] = useState(initialDraft.insuranceType);
  const [lastSavedAt, setLastSavedAt] = useState('자동 임시저장됨');

  const [estApplyModalOpen, setEstApplyModalOpen] = useState(false);
  const [estPhone, setEstPhone] = useState('');
  const [estSubmitted, setEstSubmitted] = useState(false);

  // 카테고리 & 실시간 매물 비교 상태
  const [selectedCircleCat, setSelectedCircleCat] = useState('전체');
  const [compareFilterTag, setCompareFilterTag] = useState('#인기');
  const [selectedProductModal, setSelectedProductModal] = useState(null);
  const [transferModalOpen, setTransferModalOpen] = useState(false);

  // 관리자 폼 상태
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    brand: 'HONDA',
    category: '신차렌탈',
    mobilityType: '바이크',
    monthlyPrice: 298000,
    deposit: 0,
    periodMonths: 24,
    remainingMonths: '',
    supportBonus: 0,
    partnerName: 'GOING ON 인증파트너',
    tags: '인기, 무보증금, 즉시출고',
    badge: '신차렌탈',
    imageUrl:
      'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    description: ''
  });

  useEffect(() => {
    injectFavicon();
  }, []);

  // 다이렉트 견적 값 변경 시 자동 임시저장 (초기화 버튼을 누르기 전까지 값 유지)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      const payload = {
        activeStep,
        maxUnlockedStep,
        channelTab: estChannelTab,
        bikeId: estBikeId,
        settingToggles: estSettingToggles,
        quickTag: estQuickTag,
        months: estMonths,
        depositRate: estDepositRate,
        maintLevel: estMaintLevel,
        insuranceType: estInsuranceType
      };
      window.localStorage.setItem(ESTIMATE_STORAGE_KEY, JSON.stringify(payload));
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      setLastSavedAt(`임시저장 유지중 (${hh}:${mm})`);
    } catch (e) {
      console.error('Save draft error:', e);
    }
  }, [
    activeStep,
    maxUnlockedStep,
    estChannelTab,
    estBikeId,
    estSettingToggles,
    estQuickTag,
    estMonths,
    estDepositRate,
    estMaintLevel,
    estInsuranceType
  ]);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  // 견적 초기화 핸들러 (명시적으로 초기화 버튼 클릭 시에만 리셋)
  const handleResetEstimate = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ESTIMATE_STORAGE_KEY);
    }
    setActiveStep(1);
    setMaxUnlockedStep(1);
    setEstChannelTab(DEFAULT_ESTIMATE_DRAFT.channelTab);
    setEstBikeId(DEFAULT_ESTIMATE_DRAFT.bikeId);
    setEstSettingToggles(DEFAULT_ESTIMATE_DRAFT.settingToggles);
    setEstQuickTag(DEFAULT_ESTIMATE_DRAFT.quickTag);
    setEstMonths(DEFAULT_ESTIMATE_DRAFT.months);
    setEstDepositRate(DEFAULT_ESTIMATE_DRAFT.depositRate);
    setEstMaintLevel(DEFAULT_ESTIMATE_DRAFT.maintLevel);
    setEstInsuranceType(DEFAULT_ESTIMATE_DRAFT.insuranceType);
    showToast('견적 선택 내용이 모두 초기화되었습니다. STEP 01부터 다시 시작하세요.');
  };

  // 단계 탭 클릭 (순서대로만 이동 가능: maxUnlockedStep 이하만 허용)
  const handleStepTabClick = (targetStep) => {
    if (targetStep <= maxUnlockedStep) {
      setActiveStep(targetStep);
    } else {
      showToast(`STEP 0${maxUnlockedStep} 설정을 먼저 완료한 후 다음 단계로 이동할 수 있습니다.`);
    }
  };

  const handleGoNextStep = () => {
    if (activeStep === 1) {
      if (!estBikeId) {
        showToast('먼저 기종을 선택해 주세요.');
        return;
      }
      setMaxUnlockedStep((prev) => Math.max(prev, 2));
      setActiveStep(2);
    } else if (activeStep === 2) {
      setMaxUnlockedStep((prev) => Math.max(prev, 3));
      setActiveStep(3);
    }
  };

  const handleGoPrevStep = () => {
    if (activeStep > 1) {
      setActiveStep(activeStep - 1);
    }
  };

  const navigateTo = (targetRoute) => {
    setRoute(targetRoute);
    if (typeof window !== 'undefined') {
      try {
        if (targetRoute === 'admin') {
          window.history.pushState({}, '', '/admin');
        } else {
          window.history.pushState({}, '', '/');
        }
      } catch (e) {
        window.location.hash = targetRoute === 'admin' ? '#/admin' : '';
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      if (
        window.location.pathname.endsWith('/admin') ||
        window.location.hash === '#/admin'
      ) {
        setRoute('admin');
      } else {
        setRoute('home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Firebase Auth 초기화
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth init error:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
      if (user && user.email === ADMIN_EMAIL) {
        setAdminUser(user);
      } else {
        setAdminUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Firestore 실시간 구독
  useEffect(() => {
    if (!fbUser) return;
    const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
    const unsubscribe = onSnapshot(
      productsRef,
      (snapshot) => {
        const items = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data()
        }));
        items.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setProducts(items);
      },
      (err) => console.error('Firestore error:', err)
    );
    return () => unsubscribe();
  }, [fbUser]);

  const displayProducts = useMemo(() => {
    if (products.length > 0) {
      return [...products, ...INITIAL_PRODUCTS];
    }
    return INITIAL_PRODUCTS;
  }, [products]);

  // 자동 롤링 배너 목록 (신규 등록 상품 우선 연동)
  const rollingBanners = useMemo(() => {
    if (products.length > 0) {
      const dynamic = products.slice(0, 4).map((p, idx) => ({
        id: p.id,
        productId: p.id,
        topSub: `신규 입고 · ${p.partnerName || 'GOING ON 인증파트너'}`,
        title: `${p.title}\n월 ${Number(p.monthlyPrice).toLocaleString()}원~`,
        badgeLeft: 'NEW',
        badgeRight: idx === 0 ? 'HOT' : p.category,
        image: p.imageUrl
      }));
      return [...dynamic, ...HERO_BANNERS].slice(0, 5);
    }
    return HERO_BANNERS;
  }, [products]);

  // 자동 슬라이딩 (4초마다 자동 롤링)
  useEffect(() => {
    if (route !== 'home' || rollingBanners.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % rollingBanners.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [route, rollingBanners.length]);

  const handleBannerTouchStart = (e) => setTouchStartX(e.touches[0].clientX);
  const handleBannerTouchEnd = (e) => {
    if (touchStartX === null) return;
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (diff > 40) {
      setHeroIndex((prev) => (prev + 1) % rollingBanners.length);
    } else if (diff < -40) {
      setHeroIndex((prev) => (prev - 1 + rollingBanners.length) % rollingBanners.length);
    }
    setTouchStartX(null);
  };

  // STEP 01 바이크 모델 목록
  const step1Bikes = useMemo(() => {
    return displayProducts.filter((p) => p.category !== '승계마켓').slice(0, 4);
  }, [displayProducts]);

  const selectedBikeObj = useMemo(() => {
    return (
      step1Bikes.find((b) => b.id === estBikeId) ||
      step1Bikes[0] ||
      INITIAL_PRODUCTS[0]
    );
  }, [step1Bikes, estBikeId]);

  // 다이렉트 견적 실시간 월 렌탈료 계산
  const calculatedMonthly = useMemo(() => {
    let price = Number(selectedBikeObj?.monthlyPrice) || 298000;

    if (estSettingToggles.deliveryPro) price += 20000;
    if (estSettingToggles.evBattery) price += 15000;

    if (estMonths === 3) price = Math.round((price * 1.18) / 1000) * 1000;
    else if (estMonths === 12) price = Math.round((price * 1.07) / 1000) * 1000;
    else if (estMonths === 36) price = Math.round((price * 0.93) / 1000) * 1000;

    price -= (estDepositRate / 10) * 10000;

    if (estMaintLevel === '기본 정비') price += 10000;
    if (estMaintLevel === '프로 소모품') price += 30000;

    if (estInsuranceType === '배달용') price += 15000;
    if (estInsuranceType === '유상운송') price += 35000;

    return Math.max(150000, price);
  }, [
    selectedBikeObj,
    estSettingToggles,
    estMonths,
    estDepositRate,
    estMaintLevel,
    estInsuranceType
  ]);

  // 실시간 매물 비교 필터링
  const compareProducts = useMemo(() => {
    return displayProducts.filter((item) => {
      if (item.category === '승계마켓') return false;
      const catMatch =
        selectedCircleCat === '전체' ||
        selectedCircleCat === '안심승계' ||
        item.category === selectedCircleCat;
      const q = searchQuery.trim().toLowerCase();
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [displayProducts, selectedCircleCat, searchQuery]);

  // 안심 승계 마켓 매물
  const transferProducts = useMemo(() => {
    return displayProducts.filter((item) => item.category === '승계마켓');
  }, [displayProducts]);

  // 관리자 구글 인증 핸들러
  const handleGoogleAdminLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        login_hint: ADMIN_EMAIL,
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      const email = result.user?.email;

      if (email !== ADMIN_EMAIL) {
        await signOut(auth);
        await signInAnonymously(auth);
        setAdminUser(null);
        setAuthError(
          `접근 권한이 없는 계정(${email})입니다. 지정된 관리자 계정(${ADMIN_EMAIL})으로만 로그인할 수 있습니다.`
        );
      } else {
        setAdminUser(result.user);
        showToast('관리자 계정(lendmarketkor@gmail.com)으로 인증되었습니다.');
      }
    } catch (err) {
      console.error(err);
      setAuthError('구글 인증 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    await signOut(auth);
    await signInAnonymously(auth);
    setAdminUser(null);
    showToast('로그아웃 되었습니다.');
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!adminUser || adminUser.email !== ADMIN_EMAIL) return;

    const parsedTags =
      typeof formData.tags === 'string'
        ? formData.tags
            .split(',')
            .map((t) => t.trim().replace(/^#/, ''))
            .filter(Boolean)
        : formData.tags;

    const payload = {
      title: formData.title.trim(),
      brand: formData.brand.trim().toUpperCase(),
      category: formData.category,
      mobilityType: formData.mobilityType,
      monthlyPrice: Number(formData.monthlyPrice) || 0,
      deposit: Number(formData.deposit) || 0,
      periodMonths: Number(formData.periodMonths) || 24,
      remainingMonths:
        formData.category === '승계마켓' && formData.remainingMonths
          ? Number(formData.remainingMonths)
          : null,
      supportBonus:
        formData.category === '승계마켓' ? Number(formData.supportBonus) || 0 : 0,
      partnerName: formData.partnerName.trim() || 'GOING ON 인증파트너',
      tags: parsedTags.length > 0 ? parsedTags : ['인기', '무보증금', '즉시출고'],
      badge: formData.badge.trim() || formData.category,
      imageUrl:
        formData.imageUrl.trim() ||
        'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
      description: formData.description.trim(),
      updatedAt: Date.now(),
      updatedBy: adminUser.email
    };

    try {
      const productsRef = collection(db, 'artifacts', appId, 'public', 'data', 'products');
      if (editingId) {
        await updateDoc(
          doc(db, 'artifacts', appId, 'public', 'data', 'products', editingId),
          payload
        );
        showToast('상품 정보가 수정되었습니다.');
        setEditingId(null);
      } else {
        await addDoc(productsRef, { ...payload, createdAt: Date.now() });
        showToast('새 상품이 등록되어 상단 롤링 배너와 스토어에 반영되었습니다!');
      }
      setFormData({
        title: '',
        brand: 'HONDA',
        category: '신차렌탈',
        mobilityType: '바이크',
        monthlyPrice: 298000,
        deposit: 0,
        periodMonths: 24,
        remainingMonths: '',
        supportBonus: 0,
        partnerName: 'GOING ON 인증파트너',
        tags: '인기, 무보증금, 즉시출고',
        badge: '신차렌탈',
        imageUrl:
          'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
        description: ''
      });
    } catch (err) {
      console.error(err);
      showToast('저장 중 오류가 발생했습니다.');
    }
  };

  const handleEditClick = (item) => {
    setEditingId(item.id);
    setFormData({
      title: item.title || '',
      brand: item.brand || 'HONDA',
      category: item.category || '신차렌탈',
      mobilityType: item.mobilityType || '바이크',
      monthlyPrice: item.monthlyPrice || 0,
      deposit: item.deposit || 0,
      periodMonths: item.periodMonths || 24,
      remainingMonths: item.remainingMonths || '',
      supportBonus: item.supportBonus || 0,
      partnerName: item.partnerName || '',
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : '',
      badge: item.badge || '',
      imageUrl: item.imageUrl || '',
      description: item.description || ''
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id) => {
    if (!adminUser || adminUser.email !== ADMIN_EMAIL) return;
    try {
      await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'products', id));
      showToast('상품이 삭제되었습니다.');
    } catch (err) {
      console.error(err);
    }
  };

  // ==========================================================================
  // RENDER 1: 관리자 페이지 (/admin)
  // ==========================================================================
  if (route === 'admin') {
    const isAuthorized = adminUser && adminUser.email === ADMIN_EMAIL;

    return (
      <div className="min-h-screen bg-[#090A0F] text-white font-sans">
        <header className="sticky top-0 z-40 bg-[#0D0F16]/95 backdrop-blur-xl border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <button onClick={() => navigateTo('home')} className="cursor-pointer">
                <GoingOnLogo size="sm" />
              </button>
              <span className="px-2 py-0.5 text-[10px] font-extrabold rounded bg-[#00E5FF]/15 border border-[#00E5FF]/40 text-[#00E5FF]">
                ADMIN
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateTo('home')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />
                스토어 보기
              </button>
              {isAuthorized && (
                <button
                  onClick={handleAdminLogout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/30 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  로그아웃
                </button>
              )}
            </div>
          </div>
        </header>

        {!isAuthorized ? (
          <main className="max-w-md mx-auto px-4 py-20">
            <div className="bg-[#12141D] border border-white/10 rounded-3xl p-7 shadow-2xl text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#090A0F] border border-white/10 flex items-center justify-center">
                <GoingOnLogo size="sm" symbolOnly />
              </div>
              <h1 className="text-xl font-extrabold mb-2">GOING ON 관리자 인증</h1>
              <p className="text-xs text-gray-400 mb-6 leading-relaxed">
                렌탈 및 승계 상품 등록·관리는 승인된 구글 계정으로만 접근할 수 있습니다.
              </p>
              <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3 mb-6 text-xs text-gray-300 flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#00E5FF]" />
                <span>
                  승인 계정: <strong className="text-white">{ADMIN_EMAIL}</strong>
                </span>
              </div>
              {authError && (
                <div className="mb-5 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 text-left flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}
              <button
                onClick={handleGoogleAdminLogin}
                disabled={authLoading}
                className="w-full py-3.5 px-5 rounded-2xl font-bold text-sm text-white bg-gradient-to-r from-[#7C3AED] via-[#3B82F6] to-[#00E5FF] shadow-lg flex items-center justify-center gap-2.5 cursor-pointer"
              >
                {authLoading ? '구글 계정 확인 중...' : 'Google 계정으로 관리자 로그인'}
              </button>
            </div>
          </main>
        ) : (
          <main className="max-w-7xl mx-auto px-4 sm:px-8 py-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5">
                <form
                  onSubmit={handleSaveProduct}
                  className="bg-[#12141D] border border-white/10 rounded-3xl p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <h2 className="text-base font-bold flex items-center gap-2">
                      <Plus className="w-4 h-4 text-[#00E5FF]" />
                      {editingId ? '상품 수정' : '신규 상품 등록'}
                    </h2>
                    {editingId && (
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="text-xs text-gray-400 underline"
                      >
                        취소
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">차종 분류</label>
                      <select
                        value={formData.mobilityType}
                        onChange={(e) =>
                          setFormData({ ...formData, mobilityType: e.target.value })
                        }
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="바이크">오토바이 (바이크)</option>
                        <option value="자동차">승용차 (확장)</option>
                        <option value="카라반">카라반 (확장)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">
                        계약 유형 (리스 없음)
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      >
                        <option value="신차렌탈">신차렌탈</option>
                        <option value="중고렌탈">중고렌탈</option>
                        <option value="전기바이크">전기바이크</option>
                        <option value="승계마켓">승계마켓</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">브랜드</label>
                      <input
                        type="text"
                        required
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-[11px] text-gray-400 mb-1">모델명</label>
                      <input
                        type="text"
                        required
                        placeholder="예: 혼다 PCX 125 (2025)"
                        value={formData.title}
                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">월 렌탈료(원)</label>
                      <input
                        type="number"
                        required
                        value={formData.monthlyPrice}
                        onChange={(e) =>
                          setFormData({ ...formData, monthlyPrice: e.target.value })
                        }
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">보증금(원)</label>
                      <input
                        type="number"
                        value={formData.deposit}
                        onChange={(e) => setFormData({ ...formData, deposit: e.target.value })}
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-gray-400 mb-1">약정(개월)</label>
                      <input
                        type="number"
                        value={formData.periodMonths}
                        onChange={(e) =>
                          setFormData({ ...formData, periodMonths: e.target.value })
                        }
                        className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                      />
                    </div>
                  </div>

                  {formData.category === '승계마켓' && (
                    <div className="grid grid-cols-2 gap-2.5 p-3 rounded-2xl bg-[#7C3AED]/15 border border-[#7C3AED]/40">
                      <div>
                        <label className="block text-[11px] text-purple-300 mb-1">잔여 개월</label>
                        <input
                          type="number"
                          required
                          value={formData.remainingMonths}
                          onChange={(e) =>
                            setFormData({ ...formData, remainingMonths: e.target.value })
                          }
                          className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-purple-300 mb-1">
                          승계 지원금(원)
                        </label>
                        <input
                          type="number"
                          value={formData.supportBonus}
                          onChange={(e) =>
                            setFormData({ ...formData, supportBonus: e.target.value })
                          }
                          className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-1.5 text-xs text-white"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">대표 이미지 URL</label>
                    <input
                      type="url"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                      className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      태그 (쉼표 구분)
                    </label>
                    <input
                      type="text"
                      value={formData.tags}
                      onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                      className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl font-bold text-xs sm:text-sm text-white bg-gradient-to-r from-[#7C3AED] via-[#3B82F6] to-[#00E5FF] cursor-pointer"
                  >
                    {editingId ? '상품 수정 저장' : '플랫폼에 상품 등록하기'}
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <h2 className="text-base font-bold">등록된 DB 매물 ({products.length}건)</h2>
                {products.length === 0 ? (
                  <div className="bg-[#12141D] border border-dashed border-white/15 rounded-3xl p-10 text-center text-xs text-gray-400">
                    등록된 상품이 없습니다. 좌측 폼에서 등록하면 상단 롤링 배너와 스토어에 즉시 반영됩니다.
                  </div>
                ) : (
                  products.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#12141D] border border-white/10 rounded-2xl p-3.5 flex items-center gap-3"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-16 h-16 rounded-xl object-cover bg-black shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[10px] font-bold text-[#00E5FF]">
                          {item.category} · {item.brand}
                        </span>
                        <h3 className="font-bold text-sm truncate">{item.title}</h3>
                        <p className="text-xs text-gray-400">
                          월 {Number(item.monthlyPrice).toLocaleString()}원
                        </p>
                      </div>
                      <button
                        onClick={() => handleEditClick(item)}
                        className="p-2 rounded-xl bg-white/5 text-gray-300 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteProduct(item.id)}
                        className="p-2 rounded-xl bg-red-500/10 text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </main>
        )}
      </div>
    );
  }

  // ==========================================================================
  // RENDER 2: GOING ON 메인 플랫폼 화면 (화면 전체 풀-와이드 레이아웃)
  // ==========================================================================
  const safeIdx = heroIndex % rollingBanners.length;
  const activeBanner = rollingBanners[safeIdx] || HERO_BANNERS[0];
  const prevBanner =
    rollingBanners[(safeIdx - 1 + rollingBanners.length) % rollingBanners.length] ||
    HERO_BANNERS[HERO_BANNERS.length - 1];
  const nextBanner = rollingBanners[(safeIdx + 1) % rollingBanners.length] || HERO_BANNERS[1];

  return (
    <div className="min-h-screen w-full bg-[#090A0F] text-white font-sans pb-24 selection:bg-[#7C3AED] selection:text-white overflow-x-hidden">
      {/* 1. 최상단 풀-와이드 헤더 */}
      <header className="sticky top-0 z-40 w-full bg-[#090A0F]/95 backdrop-blur-xl">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <button
            onClick={() => setDrawerOpen(true)}
            className="p-1.5 text-gray-200 hover:text-[#00E5FF] transition cursor-pointer"
            aria-label="전체 메뉴"
          >
            <Menu className="w-5 h-5" />
          </button>

          <button
            onClick={() => {
              setTopNavTab('홈');
              setBottomNavTab('홈');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="cursor-pointer"
          >
            <GoingOnLogo size="sm" />
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-1.5 text-gray-200 hover:text-[#00E5FF] transition cursor-pointer"
              aria-label="검색"
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={() =>
                showToast('실시간 승계 지원금 매물 및 신규 입고 알림이 켜져 있습니다.')
              }
              className="relative p-1.5 text-gray-200 hover:text-[#00E5FF] transition cursor-pointer"
              aria-label="알림"
            >
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#A855F7] ring-2 ring-[#090A0F]" />
            </button>
          </div>
        </div>

        {/* 2. 상단 스티키 메인 카테고리 탭 바 */}
        <nav className="w-full border-b border-white/10">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 flex items-center justify-around sm:justify-center sm:gap-12 overflow-x-auto no-scrollbar">
            {[
              { id: '홈', target: 'top' },
              { id: '렌탈 상품', target: 'compare-section' },
              { id: '다이렉트 견적', target: 'estimate-section' },
              { id: '승계마켓', target: 'transfer-section' },
              { id: '카라반/레저', target: 'coming' },
              { id: '커뮤니티', target: 'footer' }
            ].map((tab) => {
              const active = topNavTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.target === 'coming') {
                      showToast('카라반 · 승용차 레저 카테고리는 2차 확장 오픈 예정입니다!');
                      return;
                    }
                    setTopNavTab(tab.id);
                    if (tab.target === 'top') {
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      document
                        .getElementById(tab.target)
                        ?.scrollIntoView({ behavior: 'smooth' });
                    }
                  }}
                  className={`relative py-2.5 px-2 text-xs sm:text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                    active ? 'text-white' : 'text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {tab.id}
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#00E5FF]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {searchOpen && (
          <div className="w-full bg-[#0D0F16] border-b border-white/10">
            <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-2.5">
              <div className="flex items-center bg-[#151823] border border-[#00E5FF]/40 rounded-xl px-3.5 py-2">
                <Search className="w-4 h-4 text-[#00E5FF] mr-2" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="차종명 검색 (예: PCX 125, NMAX, 허스키)"
                  className="w-full bg-transparent text-xs sm:text-sm text-white outline-none"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="text-gray-400">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* 3. 메인 상단 풀-와이드 피크(Peek)형 신규 상품 자동 롤링 배너 */}
      <section
        className="w-full pt-4 pb-3 overflow-hidden"
        onTouchStart={handleBannerTouchStart}
        onTouchEnd={handleBannerTouchEnd}
      >
        <div className="w-full max-w-[1440px] mx-auto flex items-center justify-center gap-3 px-2 sm:px-6">
          {/* 좌측 미리보기 피크 카드 */}
          <div
            onClick={() =>
              setHeroIndex((prev) => (prev - 1 + rollingBanners.length) % rollingBanners.length)
            }
            className="hidden md:block w-24 lg:w-36 h-48 lg:h-56 rounded-2xl overflow-hidden relative opacity-45 hover:opacity-75 transition cursor-pointer shrink-0 border border-white/10"
          >
            <img
              src={prevBanner.image}
              alt="이전 배너"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#7C3AED]/55 to-black/65" />
          </div>

          {/* 중앙 메인 히어로 배너 */}
          <div
            onClick={() => {
              const target = displayProducts.find((p) => p.id === activeBanner.productId);
              if (target) setEstBikeId(target.id);
              document
                .getElementById('estimate-section')
                ?.scrollIntoView({ behavior: 'smooth' });
            }}
            className="relative flex-1 h-48 sm:h-56 lg:h-64 rounded-2xl overflow-hidden border border-white/15 shadow-2xl cursor-pointer group"
          >
            <img
              src={activeBanner.image}
              alt={activeBanner.title}
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#3B0764]/80 via-[#090A0F]/65 to-[#083344]/75" />

            <div className="absolute top-3.5 left-4 right-4 z-10 flex items-center justify-between">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-[#7C3AED] text-white shadow">
                {activeBanner.badgeLeft} {safeIdx + 1}/{rollingBanners.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-black bg-black/70 border border-white/20 text-white">
                {activeBanner.badgeRight}
              </span>
            </div>

            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-8 pt-3">
              <div className="mb-1.5 opacity-95 scale-90">
                <GoingOnLogo size="xs" />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-gray-200 mb-1">
                {activeBanner.topSub}
              </p>
              <h2 className="text-xl sm:text-3xl font-black text-white leading-tight whitespace-pre-line drop-shadow">
                {activeBanner.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHeroIndex(
                  (prev) => (prev - 1 + rollingBanners.length) % rollingBanners.length
                );
              }}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 text-white/80 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="이전"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setHeroIndex((prev) => (prev + 1) % rollingBanners.length);
              }}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/45 text-white/80 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="다음"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5"
            >
              {rollingBanners.map((b, i) => (
                <button
                  key={b.id}
                  onClick={() => setHeroIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === safeIdx ? 'w-5 bg-[#00E5FF]' : 'w-1.5 bg-white/40'
                  }`}
                  aria-label={`배너 ${i + 1}`}
                />
              ))}
            </div>
          </div>

          {/* 우측 미리보기 피크 카드 */}
          <div
            onClick={() => setHeroIndex((prev) => (prev + 1) % rollingBanners.length)}
            className="hidden md:block w-24 lg:w-36 h-48 lg:h-56 rounded-2xl overflow-hidden relative opacity-45 hover:opacity-75 transition cursor-pointer shrink-0 border border-white/10"
          >
            <img
              src={nextBanner.image}
              alt="다음 배너"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-[#EC4899]/45 to-black/65" />
          </div>
        </div>
      </section>

      {/* ====================================================================== */}
      {/* 4. 두 번째 섹션: 순차적 탭 메뉴형 다이렉트 견적 (임시저장 + 초기화 지원) */}
      {/* ====================================================================== */}
      <section id="estimate-section" className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 pt-4 pb-6">
        {/* 섹션 타이틀 + 임시저장 상태 & 초기화 버튼 */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="text-center sm:text-left">
            <h1 className="text-base sm:text-xl font-black tracking-tight text-white flex flex-wrap items-center justify-center sm:justify-start gap-1.5">
              <span>다이렉트 견적</span>
              <span className="text-gray-500">·</span>
              <span className="text-[#00E5FF]">5분 완성</span>
              <span className="text-gray-500">·</span>
              <span>내 조건대로 타고 자유롭게 승계 ⚡</span>
            </h1>
          </div>

          {/* 자동 임시저장 배지 + 초기화 버튼 */}
          <div className="flex items-center justify-center sm:justify-end gap-2">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 text-[11px] text-gray-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#00E5FF]" />
              {lastSavedAt}
            </span>
            <button
              type="button"
              onClick={handleResetEstimate}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/[0.06] hover:bg-red-500/20 border border-white/15 hover:border-red-500/40 text-xs font-bold text-gray-200 hover:text-red-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              초기화
            </button>
          </div>
        </div>

        {/* STEP 01 / STEP 02 / STEP 03 탭 네비게이션 바 (순서대로 잠금 해제) */}
        <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-4">
          {[
            {
              step: 1,
              code: 'STEP 01',
              title: '기종 선택',
              summary: selectedBikeObj?.title.replace(/\(.*?\)/g, '').trim()
            },
            {
              step: 2,
              code: 'STEP 02',
              title: '주행 & 장비 세팅 선택',
              summary: estQuickTag
            },
            {
              step: 3,
              code: 'STEP 03',
              title: '계약 조건 및 정비 선택',
              summary: `${estMonths}개월 · 보증금 ${estDepositRate}%`
            }
          ].map((tab) => {
            const isCurrent = activeStep === tab.step;
            const isUnlocked = tab.step <= maxUnlockedStep;
            const isCompleted = tab.step < maxUnlockedStep;

            return (
              <button
                key={tab.step}
                type="button"
                onClick={() => handleStepTabClick(tab.step)}
                className={`relative rounded-2xl p-3 sm:p-4 text-center transition border cursor-pointer flex flex-col items-center justify-center ${
                  isCurrent
                    ? 'bg-[#141824] border-[#00E5FF] shadow-[0_0_20px_rgba(0,229,255,0.18)]'
                    : isUnlocked
                      ? 'bg-[#10121A] border-white/20 hover:border-white/40'
                      : 'bg-[#0C0E14] border-white/5 opacity-55 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-center gap-1.5 mb-0.5">
                  {!isUnlocked ? (
                    <Lock className="w-3 h-3 text-gray-500" />
                  ) : isCompleted ? (
                    <Check className="w-3.5 h-3.5 text-[#00E5FF]" />
                  ) : null}
                  <span
                    className={`text-[10px] sm:text-xs font-black ${
                      tab.step === 1
                        ? 'text-[#A855F7]'
                        : tab.step === 2
                          ? 'text-[#38BDF8]'
                          : 'text-[#00E5FF]'
                    }`}
                  >
                    {tab.code}
                  </span>
                </div>

                <span className="text-xs sm:text-base font-extrabold text-white">
                  {tab.title}
                </span>

                {/* 선택된 임시저장 값 미니 요약 표시 */}
                <span className="mt-1 text-[10px] sm:text-xs text-gray-400 truncate max-w-full">
                  {isUnlocked ? tab.summary : '이전 단계 완료 후 열림'}
                </span>

                {/* 하단 그라데이션 바 */}
                <div
                  className={`h-[3px] w-full mt-2.5 rounded-full transition-opacity ${
                    isCurrent
                      ? 'bg-gradient-to-r from-[#7C3AED] via-[#3B82F6] to-[#00E5FF] opacity-100'
                      : isUnlocked
                        ? 'bg-white/20 opacity-60'
                        : 'bg-white/5 opacity-30'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* 선택된 탭에 따른 단일 단계 집중 패널 (복잡하지 않게 한 단계씩 표시) */}
        <div className="bg-[#11131B] border border-white/12 rounded-3xl p-4 sm:p-6 shadow-xl">
          {/* -------------------- STEP 01: 기종 선택 -------------------- */}
          {activeStep === 1 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="text-xs font-black text-[#A855F7]">STEP 01 / 03</span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    원하시는 모빌리티 기종을 선택해 주세요
                  </h3>
                </div>

                <div className="inline-flex bg-[#090A0F] rounded-xl p-1 border border-white/10 self-start">
                  {['바이크 전용', '승용차 전용'].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => {
                        if (ch === '승용차 전용') {
                          showToast('승용차 전용 채널은 2차 확장 오픈 예정입니다.');
                        } else {
                          setEstChannelTab(ch);
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                        estChannelTab === ch
                          ? 'bg-[#1D2130] text-white'
                          : 'text-gray-500 hover:text-gray-300'
                      }`}
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4종 기종 선택 카드 그리드 */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {step1Bikes.map((bike) => {
                  const active = selectedBikeObj?.id === bike.id;
                  return (
                    <button
                      key={bike.id}
                      type="button"
                      onClick={() => setEstBikeId(bike.id)}
                      className={`p-3 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between ${
                        active
                          ? 'bg-[#171B29] border-[#00E5FF] shadow-lg shadow-[#00E5FF]/15'
                          : 'bg-[#090A0F] border-white/10 hover:border-white/30'
                      }`}
                    >
                      <div>
                        <div className="relative rounded-xl overflow-hidden aspect-[16/10] mb-2.5 bg-black">
                          <img
                            src={bike.imageUrl}
                            alt={bike.title}
                            className="w-full h-full object-cover"
                          />
                          {active && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-black bg-[#00E5FF] text-black">
                              선택됨
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-400 font-bold">{bike.brand}</p>
                        <p className="text-xs sm:text-sm font-extrabold text-white mt-0.5">
                          {bike.title}
                        </p>
                      </div>
                      <p className="text-xs sm:text-sm font-black text-[#00E5FF] mt-2 pt-2 border-t border-white/10">
                        기본 월 {(Number(bike.monthlyPrice) / 10000).toFixed(1)}만~
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* 확장 예정 슬롯 + 다음 단계 버튼 */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => showToast('승용차 렌탈·승계 서비스는 오픈 준비중입니다.')}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#090A0F] border border-white/10 text-xs text-gray-400 font-bold cursor-pointer"
                  >
                    승용차 <span className="text-[10px] text-gray-500">(준비중)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('카라반·캠핑카 렌탈 서비스는 오픈 준비중입니다.')}
                    className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-[#090A0F] border border-white/10 text-xs text-gray-400 font-bold cursor-pointer"
                  >
                    카라반 <span className="text-[10px] text-gray-500">(준비중)</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleGoNextStep}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>다음: STEP 02 주행 & 장비 세팅</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* --------------- STEP 02: 주행 & 장비 세팅 선택 --------------- */}
          {activeStep === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="text-xs font-black text-[#38BDF8]">STEP 02 / 03</span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    주행 목적 및 필수 장비 세팅을 선택하세요
                  </h3>
                </div>
                <span className="text-xs text-gray-400">
                  선택 기종: <strong className="text-white">{selectedBikeObj?.title}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    key: 'commute',
                    label: '출퇴근/레저 (순정)',
                    desc: '순정 상태 그대로 깔끔한 도심·레저 주행 세팅'
                  },
                  {
                    key: 'deliveryPro',
                    label: '배달 프로 (탑박스+거치대 풀세팅)',
                    desc: '85L 알루미늄 탑박스 + 자석거치대 + 열선그립 포함'
                  },
                  {
                    key: 'evBattery',
                    label: '전기 배터리 (무제한)',
                    desc: '전국 배터리 교환 스테이션 무제한 패스 옵션'
                  }
                ].map((item) => {
                  const isOn = estSettingToggles[item.key];
                  return (
                    <div
                      key={item.key}
                      onClick={() =>
                        setEstSettingToggles((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key]
                        }))
                      }
                      className={`p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition ${
                        isOn
                          ? 'bg-[#171B29] border-[#00E5FF]/60 shadow-md'
                          : 'bg-[#090A0F] border-white/10 hover:border-white/25'
                      }`}
                    >
                      <div>
                        <p className="text-xs sm:text-sm font-extrabold text-white">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-gray-400 mt-1">{item.desc}</p>
                      </div>
                      <button
                        type="button"
                        className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 ${
                          isOn ? 'bg-[#00E5FF]' : 'bg-gray-700'
                        }`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            isOn ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* 특수출고 원클릭 프리셋 */}
              <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3.5">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-bold text-gray-300">
                    특수출고 사양 원클릭 프리셋
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEstSettingToggles((prev) => ({
                        ...prev,
                        expressShip: !prev.expressShip
                      }))
                    }
                    className={`w-9 h-5 rounded-full p-0.5 transition cursor-pointer ${
                      estSettingToggles.expressShip ? 'bg-[#7C3AED]' : 'bg-gray-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        estSettingToggles.expressShip ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '순정', sub: '순정 출고 패키지' },
                    { id: '배달프로', sub: '풀세팅 즉시출고' },
                    { id: '전기배터리', sub: '무제한 교환형' }
                  ].map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => {
                        setEstQuickTag(chip.id);
                        setEstSettingToggles({
                          commute: chip.id === '순정',
                          deliveryPro: chip.id === '배달프로',
                          evBattery: chip.id === '전기배터리',
                          expressShip: true
                        });
                      }}
                      className={`py-2.5 px-2 rounded-xl border text-center cursor-pointer transition ${
                        estQuickTag === chip.id
                          ? 'bg-[#171B29] border-[#00E5FF] text-white'
                          : 'bg-[#11131B] border-white/10 text-gray-400'
                      }`}
                    >
                      <span className="block text-xs font-extrabold">{chip.id}</span>
                      <span className="block text-[10px] text-gray-400 mt-0.5">{chip.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 이전 / 다음 버튼 */}
              <div className="pt-2 flex items-center justify-between gap-3 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleGoPrevStep}
                  className="px-5 py-3 rounded-xl font-bold text-xs sm:text-sm text-gray-200 bg-white/5 hover:bg-white/10 border border-white/15 flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>이전 (STEP 01)</span>
                </button>

                <button
                  type="button"
                  onClick={handleGoNextStep}
                  className="px-6 py-3 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#3B82F6] to-[#00E5FF] flex items-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>다음: STEP 03 계약 조건 및 정비</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------- STEP 03: 계약 조건 및 정비 선택 ------------- */}
          {activeStep === 3 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="text-xs font-black text-[#00E5FF]">STEP 03 / 03</span>
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    계약 기간, 초기부담금 및 정비·보험 조건을 선택하세요
                  </h3>
                </div>
                <span className="text-xs text-gray-400">
                  {selectedBikeObj?.title} · <strong className="text-[#00E5FF]">{estQuickTag}</strong>
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-gray-300">계약 기간</span>
                    <span className="text-[#00E5FF] font-extrabold">{estMonths}개월</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[3, 12, 24, 36].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setEstMonths(m)}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          estMonths === m
                            ? 'bg-[#00E5FF]/20 border-[#00E5FF] text-[#00E5FF]'
                            : 'bg-[#11131B] border-white/10 text-gray-400'
                        }`}
                      >
                        {m}개월
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3.5">
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-bold text-gray-300">초기부담금</span>
                    <span className="text-[#00E5FF] font-extrabold">
                      {estDepositRate === 0 ? '0원 (무보증)' : `${estDepositRate}%`}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 10, 20, 30].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setEstDepositRate(rate)}
                        className={`py-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          estDepositRate === rate
                            ? 'bg-[#7C3AED]/25 border-[#A855F7] text-white'
                            : 'bg-[#11131B] border-white/10 text-gray-400'
                        }`}
                      >
                        {rate === 0 ? '0원' : `${rate}%`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3.5">
                  <span className="block text-xs font-bold text-gray-300 mb-2">
                    정비 패키지
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['미포함', '기본 정비', '프로 소모품'].map((pkg) => (
                      <button
                        key={pkg}
                        type="button"
                        onClick={() => setEstMaintLevel(pkg)}
                        className={`py-2 px-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          estMaintLevel === pkg
                            ? 'bg-[#171B29] border-[#00E5FF] text-white'
                            : 'bg-[#11131B] border-white/10 text-gray-400'
                        }`}
                      >
                        {pkg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-3.5">
                  <span className="block text-xs font-bold text-gray-300 mb-2">
                    보험 범위 <span className="text-[10px] text-gray-500">(가정용 / 배달용 / 유상운송)</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {['가정용', '배달용', '유상운송'].map((ins) => (
                      <button
                        key={ins}
                        type="button"
                        onClick={() => setEstInsuranceType(ins)}
                        className={`py-2 px-2 rounded-xl text-xs font-extrabold border cursor-pointer ${
                          estInsuranceType === ins
                            ? 'bg-[#171B29] border-[#00E5FF] text-white'
                            : 'bg-[#11131B] border-white/10 text-gray-400'
                        }`}
                      >
                        {ins}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 이전 버튼 */}
              <div className="pt-2 flex items-center justify-between border-t border-white/10">
                <button
                  type="button"
                  onClick={handleGoPrevStep}
                  className="px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-gray-200 bg-white/5 hover:bg-white/10 border border-white/15 flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>이전 (STEP 02)</span>
                </button>
                <span className="text-[11px] text-gray-400">
                  모든 단계 설정이 완료되었습니다. 아래 버튼으로 즉시 견적을 신청하세요.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* 실시간 산출 예상 월 렌탈료 바 & 무심사 즉시 견적 CTA */}
        <div className="mt-3 bg-[#11131B] border border-white/15 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-center sm:text-left">
            <p className="text-xs sm:text-sm font-extrabold text-gray-200">
              예상 월 렌탈료 :{' '}
              <span className="text-xl sm:text-2xl font-black text-[#00E5FF]">
                {calculatedMonthly.toLocaleString()}원~
              </span>
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">
              {selectedBikeObj?.title.replace(/\(.*?\)/g, '').trim()} · {estQuickTag} · {estMonths}개월 · 보증금 {estDepositRate === 0 ? '0원' : `${estDepositRate}%`} · {estInsuranceType}
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setEstSubmitted(false);
              setEstApplyModalOpen(true);
            }}
            className="w-full sm:w-auto sm:min-w-[280px] py-3.5 px-6 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#8B5CF6] via-[#3B82F6] to-[#00E5FF] hover:opacity-95 transition shadow-lg shadow-[#7C3AED]/30 cursor-pointer"
          >
            무심사 즉시 견적 & 신청하기 ⚡
          </button>
        </div>
      </section>

      {/* 5. 플랫폼 카테고리 메뉴 (화면 전체 풀-와이드) */}
      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-4">
        <h2 className="text-sm sm:text-base font-black text-white mb-3">
          플랫폼 카테고리 메뉴
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {[
            { id: '전체', label: '전체 👑', icon: Sparkles },
            { id: '신차렌탈', label: '신차렌탈', icon: Bike },
            { id: '중고렌탈', label: '중고렌탈', icon: ShieldCheck },
            { id: '전기바이크', label: '전기바이크', icon: Zap },
            { id: '카라반', label: '카라반/캠핑카', icon: Compass, coming: true },
            { id: '안심승계', label: '안심승계', icon: RefreshCw }
          ].map((cat) => {
            const IconComp = cat.icon;
            const isSelected = selectedCircleCat === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  if (cat.coming) {
                    showToast('카라반/캠핑카 카테고리는 추후 확장 오픈 예정입니다.');
                    return;
                  }
                  if (cat.id === '안심승계') {
                    document
                      .getElementById('transfer-section')
                      ?.scrollIntoView({ behavior: 'smooth' });
                    return;
                  }
                  setSelectedCircleCat(cat.id);
                  document
                    .getElementById('compare-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex flex-col items-center gap-2 py-2 cursor-pointer group"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center transition ${
                    isSelected
                      ? 'bg-[#171A26] border-2 border-[#00E5FF] shadow-[0_0_15px_rgba(0,229,255,0.35)]'
                      : 'bg-[#12141D] border border-[#7C3AED]/45 group-hover:border-[#00E5FF]/70 shadow-[0_0_12px_rgba(124,58,237,0.2)]'
                  }`}
                >
                  <IconComp
                    className={`w-6 h-6 ${
                      isSelected ? 'text-[#00E5FF]' : 'text-[#38BDF8]'
                    }`}
                  />
                </div>
                <span
                  className={`text-xs font-bold whitespace-nowrap ${
                    isSelected ? 'text-[#00E5FF]' : 'text-gray-300'
                  }`}
                >
                  {cat.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* 6. 실시간 매물 비교 (화면 전체 풀-와이드 그리드) */}
      <section id="compare-section" className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm sm:text-base font-black text-white">실시간 매물 비교</h2>
          <div className="flex items-center gap-1.5">
            <span className="px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-gray-400">
              신차·중고렌탈
            </span>
            <button
              onClick={() => showToast('승용차·카라반 매물은 순차 확장 오픈됩니다.')}
              className="px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-gray-500 cursor-pointer"
            >
              카라반 예고
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-3.5">
          {['#인기', '#무보증금', '#즉시출고'].map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setCompareFilterTag(tag)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                compareFilterTag === tag
                  ? 'bg-[#262A3B] text-white border border-white/25'
                  : 'bg-[#12141D] text-gray-400 border border-white/10'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {compareProducts.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedProductModal(item)}
              className="bg-[#12141D] border border-white/10 hover:border-[#00E5FF]/50 rounded-2xl p-3 cursor-pointer transition group flex flex-col justify-between"
            >
              <div>
                <div className="bg-white rounded-xl aspect-[16/11] overflow-hidden mb-2.5 p-1">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <p className="text-[10px] text-gray-400 font-bold">{item.brand}</p>
                <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                  {item.title}
                </h3>
              </div>

              <div className="flex items-center justify-between gap-1 mt-2.5 pt-2 border-t border-white/10">
                <span className="text-xs sm:text-sm font-black text-gray-200">
                  월 {(Number(item.monthlyPrice) / 10000).toFixed(1)}만~
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black text-white bg-gradient-to-r from-[#7C3AED] to-[#3B82F6]">
                  월 렌탈료
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. 안심 승계 마켓 (화면 전체 풀-와이드) */}
      <section id="transfer-section" className="w-full max-w-[1440px] mx-auto px-4 sm:px-8 py-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm sm:text-base font-black text-white">안심 승계 마켓</h2>
          <span className="text-xs text-gray-400">위약금 없는 1:1 안전 승계</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
          <div className="lg:col-span-7 space-y-2.5">
            {transferProducts.slice(0, 2).map((item) => (
              <div
                key={item.id}
                onClick={() => setSelectedProductModal(item)}
                className="bg-[#12141D] border border-white/10 hover:border-[#00E5FF]/50 rounded-2xl p-3.5 flex items-center justify-between gap-3 cursor-pointer transition"
              >
                <div className="min-w-0">
                  <h3 className="text-xs sm:text-sm font-extrabold text-white truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs font-black text-[#00E5FF] mt-1 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    승계 지원금 {(Number(item.supportBonus) / 10000).toLocaleString()}만원
                    <span className="text-[11px] text-gray-400 font-normal">
                      · 잔여 {item.remainingMonths}개월
                    </span>
                  </p>
                  <div className="flex items-center gap-1.5 mt-2">
                    {(item.tags || ['승계대기', '무심사']).map((t, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-gray-400"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                <span className="px-3 py-1.5 rounded-full text-xs font-black text-white bg-gradient-to-r from-[#7C3AED] to-[#2563EB] shrink-0">
                  월 {(Number(item.monthlyPrice) / 10000).toFixed(1)}만
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTransferModalOpen(true)}
            className="lg:col-span-5 relative rounded-2xl p-5 text-left bg-gradient-to-br from-[#7C3AED] via-[#3B82F6] to-[#00E5FF] flex flex-col justify-between overflow-hidden cursor-pointer hover:opacity-95 transition shadow-lg shadow-[#7C3AED]/25 min-h-[130px]"
          >
            <div className="relative z-10 max-w-[75%]">
              <p className="text-sm sm:text-base font-black text-white leading-snug">
                내 차/바이크 보낼 때
                <br />
                승계 지원 서비스 이용하기
              </p>
              <span className="inline-flex items-center gap-1 mt-2.5 text-xs font-extrabold text-white/90 bg-black/25 px-3 py-1 rounded-full">
                간편 승계 등록 <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <Bike className="absolute -bottom-2 -right-2 w-24 h-24 text-white/25 rotate-[-10deg]" />
          </button>
        </div>
      </section>

      {/* 8. 하단 푸터 (풀-와이드) */}
      <footer
        id="footer"
        className="w-full mt-6 pt-8 pb-10 px-4 border-t border-white/10 text-center bg-[#08090D]"
      >
        <p className="text-xs text-gray-500">Partnership & Customer support</p>
        <p className="text-base sm:text-lg font-extrabold text-gray-200 mt-0.5 mb-4">
          고객센터 1588-0000
        </p>
        <div className="flex justify-center mb-2">
          <GoingOnLogo size="sm" />
        </div>
        <p className="text-[11px] text-gray-600">
          Copyright © 2026 GOING ON. All rights reserved. (리스 상품 미취급 · 순수 렌탈/승계 플랫폼)
        </p>
      </footer>

      {/* 9. 하단 고정 5개 탭 네비게이션 바 (풀-와이드) */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 w-full bg-[#0B0D13]/95 backdrop-blur-xl border-t border-white/10">
        <div className="max-w-[1440px] mx-auto grid grid-cols-5 items-center h-15">
          {[
            { id: '홈', icon: Home, target: 'top' },
            { id: '렌탈 상품', icon: ShoppingBag, target: 'compare-section' },
            { id: '다이렉트 견적', icon: Calculator, target: 'estimate-section' },
            { id: '승계마켓', icon: Repeat, target: 'transfer-section' },
            { id: 'MY', icon: User, target: 'my' }
          ].map((nav) => {
            const IconComp = nav.icon;
            const isActive = bottomNavTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => {
                  setBottomNavTab(nav.id);
                  if (nav.target === 'top') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else if (nav.target === 'my') {
                    showToast('내 견적 내역 및 승계 진행 현황 조회 기능은 로그인 후 이용 가능합니다.');
                  } else {
                    document
                      .getElementById(nav.target)
                      ?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`h-full flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#7C3AED]/90 to-[#00E5FF]/85 text-white'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <IconComp className="w-4 h-4" />
                <span className="text-[10px] sm:text-xs font-extrabold">{nav.id}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* 좌측 전체 메뉴 드로어 */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex">
          <div className="w-72 bg-[#11131B] border-r border-white/10 h-full p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <GoingOnLogo size="sm" />
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1 text-gray-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-5 space-y-1">
                {[
                  { label: '홈 (추천 큐레이션)', target: 'top' },
                  { label: '다이렉트 견적 (5분 완성)', target: 'estimate-section' },
                  { label: '렌탈 상품 비교', target: 'compare-section' },
                  { label: '안심 승계 마켓', target: 'transfer-section' }
                ].map((m) => (
                  <button
                    key={m.label}
                    onClick={() => {
                      setDrawerOpen(false);
                      if (m.target === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
                      else
                        document
                          .getElementById(m.target)
                          ?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="w-full text-left px-3 py-2.5 rounded-xl text-sm font-bold text-gray-200 hover:bg-white/5 cursor-pointer"
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[11px] text-gray-500">
              바이크에서 승용차·카라반까지 확장되는 모빌리티 플랫폼 GOING ON
            </p>
          </div>
          <div className="flex-1" onClick={() => setDrawerOpen(false)} />
        </div>
      )}

      {/* 다이렉트 견적 즉시 신청 모달 */}
      {estApplyModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#12141D] border border-white/15 rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="text-base font-black text-white">다이렉트 맞춤 견적 신청</h3>
              <button
                onClick={() => setEstApplyModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#090A0F] border border-white/10 rounded-2xl p-4 space-y-2 text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-gray-400">선택 기종</span>
                <span className="font-bold text-white">{selectedBikeObj?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">주행 / 장비 세팅</span>
                <span className="font-bold text-white">{estQuickTag}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">계약 기간 / 보증금</span>
                <span className="font-bold text-white">
                  {estMonths}개월 / {estDepositRate === 0 ? '0원(무보증)' : `${estDepositRate}%`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">정비 / 보험 범위</span>
                <span className="font-bold text-white">
                  {estMaintLevel} · {estInsuranceType}
                </span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-baseline">
                <span className="text-gray-300 font-bold">최종 예상 월 렌탈료</span>
                <span className="text-xl font-black text-[#00E5FF]">
                  {calculatedMonthly.toLocaleString()}원~
                </span>
              </div>
            </div>

            {estSubmitted ? (
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto mb-1" />
                <p className="text-sm font-bold text-emerald-300">
                  무심사 즉시 견적 신청이 접수되었습니다!
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEstSubmitted(true);
                  showToast('다이렉트 견적 및 비대면 심사 접수가 완료되었습니다.');
                }}
                className="space-y-3"
              >
                <input
                  type="tel"
                  required
                  value={estPhone}
                  onChange={(e) => setEstPhone(e.target.value)}
                  placeholder="휴대폰 번호 입력 (010-0000-0000)"
                  className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-[#00E5FF]"
                />
                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl font-black text-sm text-white bg-gradient-to-r from-[#7C3AED] via-[#3B82F6] to-[#00E5FF] cursor-pointer"
                >
                  견적서 받기 및 출고 일정 확인
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* 매물 상세 모달 */}
      {selectedProductModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#12141D] border border-white/15 rounded-t-3xl sm:rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="relative h-48 bg-black">
              <img
                src={selectedProductModal.imageUrl}
                alt={selectedProductModal.title}
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setSelectedProductModal(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5">
              <span className="text-[11px] font-bold text-[#00E5FF]">
                {selectedProductModal.category} · {selectedProductModal.partnerName}
              </span>
              <h3 className="text-lg font-black text-white mt-0.5 mb-2">
                {selectedProductModal.title}
              </h3>
              <p className="text-xs text-gray-300 leading-relaxed mb-4">
                {selectedProductModal.description}
              </p>
              <button
                onClick={() => {
                  setEstBikeId(selectedProductModal.id);
                  setActiveStep(1);
                  setSelectedProductModal(null);
                  document
                    .getElementById('estimate-section')
                    ?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full py-3 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] cursor-pointer"
              >
                상단 다이렉트 견적에 이 기종 반영하기
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 승계 지원 서비스 등록 안내 모달 */}
      {transferModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-[#12141D] border border-white/15 rounded-t-3xl sm:rounded-3xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <h3 className="text-base font-black text-white">내 바이크 안심 승계 등록</h3>
              <button
                onClick={() => setTransferModalOpen(false)}
                className="text-gray-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              중도 해지 위약금 없이 GOING ON 승계 마켓을 통해 다음 라이더에게 안전하게 계약을 인계하세요.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setTransferModalOpen(false);
                showToast('승계 매물 등록 상담 신청이 접수되었습니다.');
              }}
              className="space-y-2.5"
            >
              <input
                type="text"
                required
                placeholder="보유 기종명 (예: 혼다 PCX 125)"
                className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
              <input
                type="tel"
                required
                placeholder="연락처 (010-0000-0000)"
                className="w-full bg-[#090A0F] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl font-black text-xs sm:text-sm text-white bg-gradient-to-r from-[#7C3AED] to-[#00E5FF] cursor-pointer"
              >
                승계 매니저 무료 매칭 신청
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 토스트 알림 */}
      {toastMessage && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#1A1D29] border border-[#00E5FF]/50 text-white px-4 py-2.5 rounded-full shadow-2xl text-xs font-semibold flex items-center gap-2 whitespace-nowrap">
          <CheckCircle2 className="w-4 h-4 text-[#00E5FF] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}