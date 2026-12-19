/**
 * Seller Home — Revenue dashboard, quick actions, trust score, leaderboard
 */
import { useEffect, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  Bell,
  MapPin,
  Zap,
  Wallet,
  Clock,
  Trash2,
  Plus,
  Sparkles,
  Leaf,
  TrendingUp,
  Truck,
  Recycle,
  ArrowRight,
  Mic,
  Star,
  ChevronRight,
  Trophy,
  Target,
  ShieldCheck,
  Scan,
  CalendarDays,
  Package,
  X,
  Users,
  Camera,
  Handshake,
  Scale,
  Receipt,
  Circle,
  TruckIcon,
  Brain,
  BrainCog,
  BrainCircuit,
  TrainFront,
  CircleFadingPlus,
  BrainCircuitIcon,
  PackageMinus,
  Wallet2Icon,
  ChevronDown,
  BarChart3Icon,
  ChevronDownCircle,
  ScrollText,
  Tag,
  HandCoins,
  BookText,
  LucideTestTubeDiagonal,
  LucideTag,
  CircleDollarSign,
  WalletCards
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useBookingStore } from '@klinflow/core/stores/bookingStore';
import { useAuthStore } from '@klinflow/core/stores/authStore';
import { useServiceStore } from '@klinflow/core/stores/serviceStore';
import { useNotificationStore } from '@klinflow/core/stores/notificationStore';
import { useMarketplaceStore } from '@klinflow/core/stores/marketplaceStore';
import { supabase } from '@klinflow/supabase';
import { useLocationStore } from '@klinflow/core/stores/locationStore';
import { walletService } from '@klinflow/core';
import type { SellerWalletStats } from '@klinflow/core/services/walletService';
import { getThumbnailUrl } from '@klinflow/core/utils/imageUtils';
import { OptimizedImage } from '@klinflow/ui';
import { SkeletonCard } from '@klinflow/ui/components/Skeletons';
import PushNotificationModal from '@klinflow/ui/components/PushNotificationModal';
import { LoadingScreen } from '@klinflow/ui/components/Loading';
import { toast } from 'sonner';
import WithdrawModal from '../../components/user/WithdrawModal';

const catalogItems = [
  { id: 'plastic', name: 'Plastics', desc: 'PET Bottles, HDPE', price: '25/KG', icon: '🥤', color: 'from-blue-500/10 to-blue-500/5', border: 'border-blue-500/20', text: 'text-blue-600 dark:text-blue-400' },
  { id: 'paper', name: 'Paper & Carton', desc: 'Cardboard, Books', price: '10/KG', icon: '📦', color: 'from-amber-500/10 to-amber-500/5', border: 'border-amber-500/20', text: 'text-amber-600 dark:text-amber-400' },
  { id: 'metal', name: 'Metals', desc: 'Aluminum, Steel', price: '60/KG', icon: '🥫', color: 'from-slate-500/10 to-slate-500/5', border: 'border-slate-500/20', text: 'text-slate-600 dark:text-slate-400' },
  { id: 'ewaste', name: 'E-Waste', desc: 'Phones, Cables', price: 'VARIES', icon: '📱', color: 'from-purple-500/10 to-purple-500/5', border: 'border-purple-500/20', text: 'text-purple-600 dark:text-purple-400' },
  { id: 'glass', name: 'Glass', desc: 'Bottles, Jars', price: '3/KG', icon: '🍾', color: 'from-emerald-500/10 to-emerald-500/5', border: 'border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400' },
];

const COLOR_PALETTES = [
  { color: 'from-blue-500/10 to-blue-500/5', border: 'border-blue-500/20', text: 'text-blue-600 dark:text-blue-400' },
  { color: 'from-amber-500/10 to-amber-500/5', border: 'border-amber-500/20', text: 'text-amber-600 dark:text-amber-400' },
  { color: 'from-slate-500/10 to-slate-500/5', border: 'border-slate-500/20', text: 'text-slate-600 dark:text-slate-400' },
  { color: 'from-purple-500/10 to-purple-500/5', border: 'border-purple-500/20', text: 'text-purple-600 dark:text-purple-400' },
  { color: 'from-emerald-500/10 to-emerald-500/5', border: 'border-emerald-500/20', text: 'text-emerald-600 dark:text-emerald-400' },
];

const SellActionIcon = () => (
  <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="seller-sell-bg" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#18181b" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-sell-badge" x1="18" y1="18" x2="29" y2="29" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#27272a" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    <path
      d="M5 10.5C5 8.567 6.567 7 8.5 7H16.2c.93 0 1.82.37 2.475 1.025l6.3 6.3a3.5 3.5 0 0 1 0 4.95l-5.7 5.7a3.5 3.5 0 0 1-4.95 0l-6.3-6.3A3.5 3.5 0 0 1 5 16.2V10.5Z"
      fill="url(#seller-sell-bg)"
    />
    <circle cx="10.5" cy="12.5" r="2" fill="#ffffff" />
    <circle cx="23.5" cy="23.5" r="5.5" fill="url(#seller-sell-badge)" stroke="#ffffff" strokeWidth="1.5" />
    <path d="M23.5 21.3v4.4M21.3 23.5h4.4" stroke="#ffffff" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

const ListingsActionIcon = () => (
  <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="seller-listings-top" x1="6" y1="5" x2="26" y2="15" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3f3f46" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-listings-left" x1="5" y1="11" x2="16" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#27272a" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-listings-right" x1="16" y1="11" x2="27" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#18181b" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    {/* Top face */}
    <path
      d="M16 4.8 26.5 10.2 16 15.6 5.5 10.2 16 4.8Z"
      fill="url(#seller-listings-top)"
    />
    {/* Left face */}
    <path
      d="M5.5 10.2 16 15.6v11.6L6.7 22.4A2.2 2.2 0 0 1 5.5 20.4V10.2Z"
      fill="url(#seller-listings-left)"
    />
    {/* Right face */}
    <path
      d="M26.5 10.2 16 15.6v11.6l9.3-4.8a2.2 2.2 0 0 0 1.2-2V10.2Z"
      fill="url(#seller-listings-right)"
    />
    {/* Packaging tape / highlight */}
    <path
      d="M11.2 7.3 21.7 12.7v3.1l-3 1.5v-3.1L8.2 8.8l3-1.5Z"
      fill="#ffffff"
      fillOpacity="0.9"
    />
  </svg>
);

const OffersActionIcon = () => (
  <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="seller-offers-back" x1="6" y1="4" x2="22" y2="24" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3f3f46" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-offers-front" x1="5" y1="8" x2="23" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#18181b" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-offers-coin" x1="17" y1="14" x2="29" y2="26" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#27272a" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    {/* Back stacked offer sheet */}
    <rect x="8.5" y="4" width="16.5" height="20" rx="3.5" transform="rotate(6 8.5 4)" fill="url(#seller-offers-back)" />
    {/* Front offer ticket */}
    <rect x="4.5" y="7.5" width="18" height="20.5" rx="3.8" fill="url(#seller-offers-front)" />
    {/* Offer lines */}
    <rect x="8" y="12" width="10.5" height="2.2" rx="1.1" fill="#ffffff" />
    <rect x="8" y="16.2" width="7.5" height="2.2" rx="1.1" fill="#e4e4e7" />
    <rect x="8" y="20.4" width="5.5" height="2.2" rx="1.1" fill="#d4d4d8" />
    {/* Black offer coin badge */}
    <circle cx="22.5" cy="21" r="6" fill="url(#seller-offers-coin)" stroke="#ffffff" strokeWidth="1.5" />
    <path
      d="M22.5 17.8v6.4M24.2 19.3c0-.7-.76-1.2-1.7-1.2s-1.7.5-1.7 1.2c0 .75.8 1.05 1.7 1.25.9.2 1.7.5 1.7 1.25 0 .7-.76 1.2-1.7 1.2s-1.7-.5-1.7-1.2"
      stroke="#ffffff"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  </svg>
);

const WalletActionIcon = () => (
  <svg viewBox="0 0 32 32" className="w-10 h-10" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="seller-wallet-bill" x1="8" y1="5" x2="24" y2="13" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3f3f46" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="seller-wallet-body" x1="4" y1="9" x2="27" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#18181b" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
    </defs>
    <path d="M8.5 10.5 21 6.2a2 2 0 0 1 2.55 1.24L25 11.5H8.5v-1Z" fill="url(#seller-wallet-bill)" />
    <rect x="4" y="10" width="22.5" height="16.5" rx="4.5" fill="url(#seller-wallet-body)" />
    <path d="M19.5 15.5h8a1.5 1.5 0 0 1 1.5 1.5v3a1.5 1.5 0 0 1-1.5 1.5h-8a3 3 0 0 1 0-6Z" fill="#ffffff" />
    <circle cx="20.2" cy="18.5" r="1.4" fill="#475569" />
  </svg>
);

export default function SellerHome() {
  const profile = useAuthStore(s => (s as any).profile);
  const walletBalance = useAuthStore(s => (s as any).walletBalance);
  const rewardPoints = useAuthStore(s => (s as any).rewardPoints);
  const role = useAuthStore(s => (s as any).role);
  const withdrawRewards = useAuthStore(s => (s as any).withdrawRewards);
  const subscribeToProfileChanges = useAuthStore(s => (s as any).subscribeToProfileChanges);
  const isInitializing = useAuthStore(s => (s as any).isInitializing);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);

  const bookings = useBookingStore(s => s.bookings);
  const fetchBookings = useBookingStore(s => s.fetchBookings);
  const setActiveVerificationBooking = useBookingStore(s => s.setActiveVerificationBooking);

  const categories = useServiceStore(s => s.categories);
  const fetchCategories = useServiceStore(s => s.fetchCategories);

  const receivedOrders = useMarketplaceStore(s => s.receivedOrders);
  const fetchReceivedOrders = useMarketplaceStore(s => s.fetchReceivedOrders);
  const receivedOffers = useMarketplaceStore(s => s.receivedOffers);
  const fetchIncomingOffers = useMarketplaceStore(s => s.fetchIncomingOffers);
  const myListings = useMarketplaceStore(s => s.myListings);
  const fetchMyActivity = useMarketplaceStore(s => s.fetchMyActivity);
  const sentOffers = useMarketplaceStore(s => s.sentOffers);
  const fetchSentOffers = useMarketplaceStore(s => s.fetchSentOffers);

  // NOTE: Realtime subscription is managed globally in App.tsx — do NOT subscribe/cleanup here
  const getUnreadCount = useNotificationStore(s => s.getUnreadCount);
  const fetchNotifications = useNotificationStore(s => s.fetchNotifications);
  const subscribeToPush = useNotificationStore(s => s.subscribeToPush);


  const navigate = useNavigate();

  const unreadCount = getUnreadCount();

  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const [cashBalance, setCashBalance] = useState(() => Number(walletBalance || 0));
  const [gfpBalance, setGfpBalance] = useState(() => Number(rewardPoints || 0));

  useEffect(() => {
    if (walletBalance !== undefined && walletBalance !== null) {
      setCashBalance(Number(walletBalance));
    }
  }, [walletBalance]);

  useEffect(() => {
    if (rewardPoints !== undefined && rewardPoints !== null) {
      setGfpBalance(Number(rewardPoints));
    }
  }, [rewardPoints]);
  const [stats, setStats] = useState<SellerWalletStats | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeContractsCount, setActiveContractsCount] = useState(0);
  const { status, liveAddress, startTracking } = useLocationStore();

  useEffect(() => {
    startTracking();
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [startTracking]);

  useEffect(() => {
    fetchBookings();
    fetchCategories();
    fetchReceivedOrders();
    fetchIncomingOffers();
    fetchMyActivity();
    fetchSentOffers();

    if (profile?.id) {
      fetchNotifications(profile.id, 'client');
      subscribeToProfileChanges(profile.id);
      // Fetch real wallet balance from user_wallets (includes RFQ payouts)
      walletService.getWalletDetails(profile.id).then(data => {
        if (data) {
          setCashBalance(Number(data.cash_balance || 0));
          setGfpBalance(Number(data.available_points || 0));
        }
      });
      walletService.getSellerDashboard(profile.id).then(data => {
        if (data) {
          setStats(data);
        }
      });
      // Fetch active contracts count
      supabase.rpc('get_visible_rfqs', { p_seller_id: profile.id }).then(({ data }) => {
        if (data) {
          const count = data.filter((r: any) => r.status === 'open' && (!r.deadline || new Date(r.deadline).getTime() > new Date().getTime())).length;
          setActiveContractsCount(count);
        }
      });
      // Realtime subscription handled globally by App.tsx
    }

    return () => { };
  }, [profile?.id, profile?.estate, role]);

  useEffect(() => {
    // Show prompt if user hasn't allowed/denied notifications yet
    const dismissed = localStorage.getItem('push_prompt_dismissed');
    if (!dismissed && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      setShowPushPrompt(true);
    }
  }, []);

  const handleDismissPush = () => {
    setShowPushPrompt(false);
    localStorage.setItem('push_prompt_dismissed', 'true');
  };

  const handleEnablePush = async () => {
    const success = await subscribeToPush();
    if (success) {
      setShowPushPrompt(false);
      toast.success("Native Alerts Enabled!", {
        description: "You will now receive instant updates on your phone."
      });
    }
  };


  // ── MERCHANT METRICS (Marketplace Centric) ──
  const marketplaceBookings = bookings.filter((b: any) => b.booking_type === 'marketplace' || b.booking_type === 'marketplace_pickup');

  const totalDeals = stats?.total_deals || marketplaceBookings.filter(b => b.status === 'completed').length;

  const totalSoldKg = stats?.total_sold_kg || marketplaceBookings
    .filter(b => b.status === 'completed')
    .reduce((acc, b: any) => acc + (parseFloat(String(b.actualWeightKg || b.weightKg || 0)) || 0), 0);

  // Escrow includes accepted offers AND active bookings
  const acceptedOffersValue = receivedOrders
    .filter((o: any) => o.status === 'accepted')
    .reduce((acc, o: any) => acc + (parseFloat(String(o.totalPrice || o.totalPrice || 0)) || 0), 0);

  const activeBookingsValue = marketplaceBookings
    .filter(b => b.status !== 'completed' && b.status !== 'cancelled')
    .reduce((acc, b: any) => acc + (parseFloat(String(b.totalPrice || b.totalPrice || 0)) || 0), 0);

  const inEscrowAmount = stats?.pending_settlement || 0;


  if (isInitializing && !profile) {
    return <LoadingScreen message="Loading Merchant Profile..." />;
  }

  if (!profile) {
    return <LoadingScreen message="Session Expired. Re-authenticating..." />;
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="-mx-1 -mt-[calc(env(safe-area-inset-top,1.5rem)+1.5rem)] bg-white dark:bg-slate-800 relative overflow-x-hidden font-sans pb-4">
      {/* ── PUSH ENROLLMENT MODAL ── */}
      <PushNotificationModal isOpen={showPushPrompt} onClose={handleDismissPush} />

      {/* ── TOP NAV (FIXED) ── */}
      <div className={`fixed top-0 left-0 right-0 z-50 pt-[calc(env(safe-area-inset-top,1.5rem)+1rem)] pb-2.5 transition-all duration-300 ${isScrolled ? 'bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-md border-b border-slate-200 dark:border-slate-700' : 'bg-slate-50 dark:bg-slate-800'}`}>
        <div className="max-w-xl mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md p-[2px] shadow-sm border border-slate-200 dark:border-slate-600">
              <div className="w-full h-full rounded-full bg-emerald-800 flex items-center justify-center overflow-hidden">
                {profile?.avatarUrl ? (
                  <OptimizedImage src={getThumbnailUrl(profile.avatarUrl, { width: 100 })} className="w-full h-full object-cover" wrapperClassName="w-full h-full" />
                ) : (
                  <span className="text-xl">{(profile as any)?.avatar || '👤'}</span>
                )}
              </div>
            </div>
            <div>
              <h1 className="text-[17px] font-bold text-slate-700 dark:text-white tracking-wide leading-none">
                Hello, {(profile?.fullName || profile?.name || 'Merchant').split(' ')[0]}!👋
              </h1>
              <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-600 dark:text-slate-300 font-semibold capitalize tracking-wider bg-slate-100 dark:bg-slate-700/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-600 w-fit">
                <MapPin className={`w-3 h-3 ${status === 'tracking' ? 'animate-pulse text-emerald-500' : ''}`} />
                {status === 'tracking' ? (liveAddress || "Live GPS") : (status === 'stale' && liveAddress ? ("⏳ " + liveAddress) : (profile?.location?.estate || profile?.estate || "Location not set"))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/notifications')}
              className="relative w-11 h-11 shrink-0 rounded-2xl bg-slate-100 dark:bg-slate-700/50 backdrop-blur-sm border border-slate-200 dark:border-slate-600 flex items-center justify-center shadow-sm hover:bg-slate-200 dark:hover:bg-slate-600 transition-all active:scale-95 group"
            >
              <Bell className="w-5 h-5 text-slate-900 dark:text-slate-300 group-hover:animate-swing" />
              {Number(unreadCount) > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-800 shadow-md animate-in zoom-in">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Page Content ── */}
      <div className="max-w-xl mx-auto px-2.5 pt-[calc(env(safe-area-inset-top,1.5rem)+5.5rem)] pb-5 space-y-6">

        {/* ── ECO-REWARDS HERO CARD (MERCHANT REVENUE) ── */}
        <div className="relative group overflow-hidden rounded-[24px] bg-gradient-to-br from-primary via-emerald-600 to-emerald-700 border border-emerald-500/50 text-white p-4 shadow-sm">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2 right-10 text-white/20 -rotate-12"
            style={{
              maskImage: 'linear-gradient(to bottom left, rgba(0,0,0,0.9) 10%, transparent 78%)',
              WebkitMaskImage: 'linear-gradient(to bottom left, rgba(0,0,0,0.9) 10%, transparent 78%)',
            }}
          >
            <Sparkles className="w-20 h-20 stroke-[1.5]" />
          </div>

          <div className="relative z-10 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <div onClick={() => navigate('/seller-wallet')} className="cursor-pointer group/bal w-fit">
                <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest mb-1 flex items-center gap-1 group-hover/bal:text-white transition-colors">
                  Available Balance
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-emerald-100">Ksh</span>
                  <h2 className="text-3xl font-bold text-white tracking-tighter leading-none">
                    {Number(cashBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('/seller-wallet')}
                className="bg-amber-400 border border-amber-400 text-emerald-950 px-5 py-3 rounded-2xl text-sm font-bold tracking-wider flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
              >
                <Wallet className="w-4 h-4" />
                Wallet
              </button>
            </div>

            <div className="flex items-center gap-1.5 pt-3 border-t border-white/15">
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Handshake className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{totalDeals}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">Active Trades</span>
                </div>
              </div>
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Scale className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{totalSoldKg}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">KG Sold</span>
                </div>
              </div>
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Star className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{gfpBalance.toLocaleString()}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">Green Points</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* ── QUICK ACTIONS ── */}
        <motion.div variants={itemVariants} className="space-y-2 !mt-4">
          <div className="flex items-center justify-between px-1.5">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-3 gap-2 px-1.5">
            <button
              type="button"
              onClick={() => navigate('/post-trade')}
              className="relative overflow-hidden w-full h-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl px-2.5 py-4 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 group"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-emerald-400/20 blur-md" />
              {/* <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-lime-400/20 blur-md" /> */}
              <ArrowRight className="absolute top-3 right-3 z-10 w-3.5 h-3.5 text-emerald-800/70 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              <div className="relative z-10 w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:scale-105 transition-transform">
                <div className="relative flex items-center justify-center">
                  <Tag className="w-7 h-7 text-slate-600 dark:text-slate-300" />
                  <span className="absolute -bottom-1 -right-1.5 w-3.5 h-3.5 rounded-full bg-slate-600 dark:bg-slate-300 text-white dark:text-slate-950 flex items-center justify-center ring-2 ring-emerald-50 dark:ring-slate-900">
                    <Plus className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                </div>
              </div>
              <p className="relative z-10 text-[12px] font-bold text-slate-600 dark:text-white leading-snug">Sell Materials</p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/inventory')}
              className="relative overflow-hidden w-full h-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl px-2.5 py-4 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 group"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-emerald-500/25 blur-md" />
              {/* <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-amber-400/20 blur-md" /> */}
              <ArrowRight className="absolute top-3 right-3 z-10 w-3.5 h-3.5 text-emerald-800/70 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              <div className="relative z-10 w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:scale-105 transition-transform">
                <Package className="w-7 h-7 text-slate-600 dark:text-slate-300" />
              </div>
              <p className="relative z-10 text-[12px] font-bold text-slate-600 dark:text-white leading-snug">View Listings</p>
            </button>

            <button
              type="button"
              onClick={() => navigate('/my-trades')}
              className="relative overflow-hidden w-full h-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl px-2.5 py-4 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 group"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-emerald-400/20 blur-md" />
              {/* <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-amber-400/20 blur-md" /> */}
              <ArrowRight className="absolute top-3 right-3 z-10 w-3.5 h-3.5 text-emerald-800/70 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              <div className="relative z-10 w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:scale-105 transition-transform">
                {receivedOffers.filter((o: any) => o.status === 'pending').length > 0 && (
                  <div className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center shadow-sm z-10">
                    <span className="text-[10px] font-semibold text-white">
                      {receivedOffers.filter((o: any) => o.status === 'pending').length}
                    </span>
                  </div>
                )}
                <div className="relative flex items-center justify-center">
                  <BookText className="w-7 h-7 text-slate-600 dark:text-slate-300" />
                  <span className="absolute -bottom-1 -right-1.5 w-3.5 h-3.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center">
                    <CircleDollarSign className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 stroke-[2.2]" />
                  </span>
                </div>
              </div>
              <p className="relative z-10 text-[12px] font-bold text-slate-600 dark:text-white leading-snug">View Offers</p>
            </button>
          </div>
        </motion.div>


         {/* ── BUSINESS TOOLS ── */}
        <div className='!mt-4' >
          <div className="flex items-center justify-between px-1.5 mb-2">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">Business Tools</h3>
          </div>

          <div className="grid grid-cols-2 gap-2 px-1.5">

             {/* ── CONTRACTS ── */}
            <button
              onClick={() => navigate("/group-rfqs")}
              className="bg-white dark:bg-slate-800 rounded-xl h-28 shadow-sm hover:shadow-md active:scale-[0.98] transition-all border border-slate-200 dark:border-slate-700 relative overflow-hidden group"
            >
              <img src="/vectors/contracts.webp" alt="Contracts" className="absolute inset-0 w-full h-full object-cover object-left scale-110" />
              <div className="absolute bottom-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
                {activeContractsCount} active
              </div>
            </button>
            
            {/* ── MARKET PRICES ── */}
            <button
              onClick={() => navigate("/market-pulse")}
              className="bg-white dark:bg-slate-800 rounded-xl h-28 shadow-sm hover:shadow-md active:scale-[0.98] transition-all border border-slate-200 dark:border-slate-700 relative overflow-hidden group"
            >
              <img src="/vectors/prices2.webp" alt="Market Prices" className="absolute inset-0 w-full h-full object-cover object-left scale-110" />
              <div className="absolute bottom-2 right-2 bg-amber-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md">
                Live
              </div>
            </button>
          </div>
        </div>

         {/* ── KLINFLOW BANNERS ── */}
        <motion.div variants={itemVariants}  >
          <div className="flex overflow-x-auto pb-3 custom-scrollbar snap-x gap-2 snap-mandatory">
            {/* Banner 1 */}
            <div className="shrink-0 w-full snap-start relative bg-gradient-to-r from-[#e7f5ed] to-[#c6eed5] dark:from-emerald-900/50 dark:to-emerald-800/50 rounded-[16px] overflow-hidden shadow-sm border border-slate-50 dark:border-blue-900/50 aspect-[2/0.55]">
              <img src="/vectors/ecoBanner2.webp" alt="Promo" className="absolute inset-0 w-full h-full object-cover object-top pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>

            {/* Banner 2 */}
            <div className="shrink-0 w-full snap-start relative rounded-[16px] overflow-hidden shadow-sm border border-slate-50 dark:border-slate-700/50 aspect-[2/0.55] bg-slate-900">
              <img src="/vectors/ecoBanner.webp" alt="Promo 2" className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>
          </div>
        </motion.div>
 
        {/* ── CATALOG: E-COMMERCE SCROLL ── */}
        <motion.div variants={itemVariants} className="space-y-2 ">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">What Collectors Buy!</h3>

          </div>

          <div className="flex gap-2 overflow-x-auto pb-4 custom-scrollbar pr-8 scroll-smooth">
            {/* Left spacer */}
            <div className="w-0.5 shrink-0" />
            {(() => {
              const items = categories.length > 0 ? categories : catalogItems as any[];
              const getSortIndex = (i: any) => {
                const id = (i.slug || i.id || '').toLowerCase();
                const name = (i.label || i.name || '').toLowerCase();
                if (id.includes('metal') || name.includes('metal')) return 0;
                if (id.includes('plastic') || name.includes('plastic')) return 1;
                if (id.includes('paper') || name.includes('paper') || id.includes('cardboard') || name.includes('cardboard')) return 2;
                if (id.includes('glass') || name.includes('glass')) return 3;
                if (id.includes('ewaste') || name.includes('ewaste') || id.includes('e-waste') || name.includes('electronic')) return 4;
                if (id.includes('organic') || name.includes('organic') || id.includes('food')) return 5;
                if (id.includes('textile') || name.includes('textile') || id.includes('clothes')) return 6;
                if (id.includes('mix') || name.includes('mix') || id.includes('recyclable')) return 7;
                return 99;
              };

              return [...items].sort((a, b) => getSortIndex(a) - getSortIndex(b));
            })().map((item: any) => {
              const isDB = categories.length > 0;
              const priceVal = isDB ? (item.price_per_unit || item.price_per_kg || 0) : null;
              const displayPrice = isDB
                ? (priceVal ? `Upto ${priceVal}/kg` : 'VARIES')
                : (item.price.includes('VARIES') ? 'VARIES' : `Upto ${item.price}`);

              const identifier = (item.slug || item.id || '').toLowerCase();
              const itemLabel = (item.label || item.name || '').toLowerCase();
              let bgImage = item.image_url;
              if (!bgImage) {
                if (identifier.includes('textile') || identifier.includes('clothes') || itemLabel.includes('textile') || itemLabel.includes('clothes')) bgImage = '/material-categories/textile.webp';
                else if (identifier.includes('paper') || identifier.includes('cardboard') || identifier.includes('box')) bgImage = '/material-categories/boxes.webp';
                else if (identifier.includes('plastic')) bgImage = '/material-categories/plastic.webp';
                else if (identifier.includes('ewaste') || identifier.includes('e-waste') || identifier.includes('electronic')) bgImage = '/material-categories/E-waste.webp';
                else if (identifier.includes('metal')) bgImage = '/material-categories/metal.webp';
                else if (identifier.includes('organic') || identifier.includes('food')) bgImage = '/material-categories/organic-waste.webp';
                else if (identifier.includes('general') || identifier.includes('trash')) bgImage = '/material-categories/general-waste.webp';
                else if (identifier.includes('glass')) bgImage = '/material-categories/glasses.webp';
                else if (identifier.includes('appliance')) bgImage = '/material-categories/bulky-item.webp';
                else if (identifier.includes('bulky') || identifier.includes('sofa') || identifier.includes('furniture')) bgImage = '/material-categories/bulky-sofas.webp';
                else if (identifier.includes('recycl')) bgImage = '/material-categories/recyclables.webp';
              }
              const imgPath = bgImage || '/material-categories/recyclables.webp';
              const label = item.label || item.name;

              return (
                <div
                  key={item.id}
                  onClick={() => navigate(`/materials/${identifier}`)}
                  className="snap-start shrink-0 w-28 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200/70 dark:border-slate-700/60 overflow-hidden cursor-pointer active:scale-95 transition-transform"
                >
                  <div className="h-16 w-full bg-slate-200/60 dark:bg-slate-800 overflow-hidden">
                    <img
                      src={imgPath}
                      alt={label}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="text-xs font-bold text-slate-900 dark:text-white capitalize truncate leading-tight">
                      {label}
                    </p>
                    <p className="text-[10.5px] font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5 truncate">
                      {displayPrice}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

       

        {/* ── SELLER LEADERBOARD CARD ── */}
        <motion.div variants={itemVariants} className="!mt-4">
          <div
            onClick={() => navigate('/leaderboard')}
            className="group relative overflow-hidden rounded-2xl bg-[#1178ab]  border border-[#1178ab] p-4 flex items-center justify-between "
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20  flex items-center justify-center text-white  shrink-0 transition-transform">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-lime-400 dark:text-white leading-tight">
                    Merchant Leaderboard
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-slate-500/10 text-white dark:text-emerald-300 tracking-wider uppercase">
                    Rankings
                  </span>
                </div>
                <p className="text-[11px] text-slate-200 dark:text-slate-300 font-medium mt-0.5">
                  View top sellers & weekly performance standings
                </p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white transition-colors shrink-0">
              <span className="text-[11px] font-semibold text-white hidden sm:inline">View</span>
              <ChevronRight className="w-4 h-4 text-white" />
            </div>
          </div>
        </motion.div>

      </div>

      {/* Floating AI Voice Assistant */}
      {/* <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => navigate("/hygenex")}
        className="fixed bottom-24 right-6 w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center z-50 border-1 border-white dark:border-slate-800"
      >
        <div className="absolute inset-0 rounded-full bg-emerald-500 opacity-20" />
        <BrainCircuit className="w-6 h-6 text-white" />
      </motion.button> */}

      <WithdrawModal
        isOpen={showWithdrawModal}
        onClose={() => setShowWithdrawModal(false)}
        initialBalance={Number(cashBalance || 0)}
      />
    </div>
  );
}
