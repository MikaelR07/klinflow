/**
 * User Home — Resident Dashboard
 * An e-commerce and on-demand hybrid layout for everyday recycling.
 */
import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell, MapPin, Wallet, Truck, Recycle, TrendingUp, ChevronRight,
  Sparkles, BrainCircuit, Leaf, Users, BarChart3Icon, Search, Package,
  Info, DollarSign, Calendar, Clock, Star, ShieldCheck, ArrowRight,
  BarChart,
  RecycleIcon,
  ChevronDownCircle,
  CalendarPlus,
  Trophy,
  Compass,
  ArrowBigRight,
  CalendarPlus2
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBookingStore } from "@klinflow/core/stores/bookingStore";
import { useAuthStore } from "@klinflow/core/stores/authStore";
import { useNotificationStore } from "@klinflow/core/stores/notificationStore";
import { useServiceStore } from "@klinflow/core/stores/serviceStore";
import { supabase } from "@klinflow/supabase";
import { useLocationStore } from "@klinflow/core/stores/locationStore";
import { getThumbnailUrl } from "@klinflow/core/utils/imageUtils";
import { toast } from "sonner";
import PushNotificationModal from "@klinflow/ui/components/PushNotificationModal";
import { LoadingScreen } from "@klinflow/ui/components/Loading";
import SellerHome from "./SellerHome";

const itemVariants = {
  hidden: { opacity: 0, y: 15 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } }
};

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

export default function UserHome() {
  const profile = useAuthStore((s) => s.profile);
  const walletBalance = useAuthStore((s) => s.walletBalance);
  const rewardPoints = useAuthStore((s) => s.rewardPoints);
  const role = useAuthStore((s) => s.role);
  const subscribeToProfileChanges = useAuthStore((s) => s.subscribeToProfileChanges);
  const fetchProfile = useAuthStore((s) => s.fetchProfile);
  const isInitializing = useAuthStore((s) => s.isInitializing);

  const bookings = useBookingStore((s) => s.bookings);
  const fetchBookings = useBookingStore((s) => s.fetchBookings);

  const getUnreadCount = useNotificationStore((s) => s.getUnreadCount);
  const fetchNotifications = useNotificationStore((s) => s.fetchNotifications);
  const subscribeToPush = useNotificationStore((s) => s.subscribeToPush);
  
  const categories = useServiceStore((s) => s.categories);
  const fetchCategories = useServiceStore((s) => s.fetchCategories);
  
  const navigate = useNavigate();

  const unreadCount = getUnreadCount();
  const [showPushPrompt, setShowPushPrompt] = useState(false);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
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
    if (profile?.id) {
      fetchProfile();
      fetchNotifications(profile.id, 'client');
      subscribeToProfileChanges(profile.id);
    }

    const dismissed = localStorage.getItem("push_prompt_dismissed");
    if (!dismissed && typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      setShowPushPrompt(true);
    }
    return () => {};
  }, [profile?.id, role]);

  useEffect(() => {
    const fetchRank = async () => {
      if (!profile?.id) return;
      const userPoints = profile?.rewardPoints || 0;
      if (userPoints === 0) {
        setUserRank(null);
        return;
      }
      const { count, error } = await supabase
        .from("profiles")
        .select("id", { count: "exact" })
        .eq("role", "user")
        .gt("reward_points", userPoints)
        .limit(1);
      if (!error) setUserRank(((count as number) || 0) + 1);
    };
    fetchRank();
  }, [profile?.id, profile?.rewardPoints]);

  const handleWithdraw = () => {
    navigate("/resident-wallet");
  };

  const metrics = useMemo(() => {
    const completed = bookings.filter((b) => b.status === "completed");
    const totalPickups = completed.length;
    const kgRecovered = completed.reduce((sum: number, b: any) => sum + (Number(b.actualWeightKg) || Number(b.weightKg) || 0), 0);
    return { totalPickups, kgRecovered };
  }, [bookings]);

  if (isInitializing && !profile) {
    return <LoadingScreen message="Hydrating Profile..." />;
  }

  if (profile?.role === "seller") {
    return <SellerHome />;
  }

  if (!profile) {
    return <LoadingScreen message="Re-Authenticating..." />;
  }

  return (
    <div className="-mx-1 -mt-[calc(env(safe-area-inset-top,1.5rem)+1.5rem)] bg-white dark:bg-slate-800 relative overflow-x-hidden  font-sans">
      {/* ── PUSH ENROLLMENT MODAL ── */}
      <PushNotificationModal isOpen={showPushPrompt} onClose={() => setShowPushPrompt(false)} />

      {/* ── TOP NAV (FIXED) ── */}
      <div className={`fixed top-0 left-0 right-0 z-50 pt-[calc(env(safe-area-inset-top,1.5rem)+1rem)] pb-2.5 transition-all duration-300 ${isScrolled ? 'bg-white/95 dark:bg-slate-800/95 backdrop-blur-md shadow-md border-b border-slate-200 dark:border-slate-700' : 'bg-slate-50 dark:bg-slate-800'}`}>
        <div className="max-w-xl mx-auto px-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/20 backdrop-blur-md p-[2px] shadow-sm border border-slate-200 dark:border-slate-600">
              <div className="w-full h-full rounded-full bg-emerald-800 flex items-center justify-center overflow-hidden">
                {profile?.avatarUrl ? (
                  <img src={getThumbnailUrl(profile.avatarUrl, { width: 100 })} className="w-full h-full object-cover" alt="Profile" />
                ) : (
                  <span className="text-xl">👤</span>
                )}
              </div>
            </div>
            <div>
              <h1 className="text-[17px] font-bold text-slate-700 dark:text-white tracking-wide leading-none">
                Hello, {(profile?.fullName || profile?.name || "Resident").split(" ")[0]}!👋
              </h1>
              <div className="flex items-center gap-1.5 mt-1 text-[10px] text-slate-600 dark:text-slate-300 font-semibold capitalize tracking-wider bg-slate-100 dark:bg-slate-700/50 backdrop-blur-sm px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-600 w-fit">
                <MapPin className={`w-3 h-3 ${status === 'tracking' ? 'animate-pulse text-emerald-500' : ''}`} />
                {status === 'tracking' ? (liveAddress || "Live GPS") : (status === 'stale' && liveAddress ? ("⏳ " + liveAddress) : (profile?.location?.estate || profile?.estate || "Location not set"))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button
              onClick={() => navigate("/notifications")}
              className="relative w-11 h-11 shrink-0 rounded-2xl bg-slate-100 dark:bg-slate-700/50 backdrop-blur-sm border border-slate-200 dark:border-slate-600 flex items-center justify-center shadow-sm hover:bg-slate-200 dark:hover:bg-slate-600 transition-all active:scale-95 group"
            >
              <Bell className="w-5 h-5 text-slate-900 dark:text-slate-300 group-hover:animate-swing" />
              {Number(unreadCount) > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-slate-800 shadow-md animate-in zoom-in">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ── Page Content ── */}
      <div className="max-w-xl mx-auto px-2.5 pt-[calc(env(safe-area-inset-top,1.5rem)+5.5rem)] pb-5 space-y-6">

        {/* ── ECO-REWARDS HERO CARD ── */}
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
              <div onClick={() => navigate("/resident-wallet")} className="cursor-pointer group/bal w-fit">
                <p className="text-[10px] font-bold text-emerald-100 uppercase tracking-widest mb-1 flex items-center gap-1 group-hover/bal:text-white transition-colors">
                  Available Balance
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-bold text-emerald-100">Ksh</span>
                  <h2 className="text-3xl font-bold text-white tracking-tighter leading-none">
                    {Number(walletBalance).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate("/resident-wallet")}
                className="bg-amber-400 border border-amber-400 text-emerald-950 px-5 py-3 rounded-2xl text-sm font-bold tracking-wider flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
              >
                <Wallet className="w-4 h-4" />
                Wallet
              </button>
            </div>

            <div className="flex items-center gap-1.5 pt-3 border-t border-white/15">
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Truck className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{metrics.totalPickups}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">Pickups</span>
                </div>
              </div>
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Recycle className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{metrics.kgRecovered}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">KG Recycled</span>
                </div>
              </div>
              <div className="flex-1 bg-black/15 backdrop-blur-md rounded-2xl px-2.5 py-2.5 flex items-center gap-2 border border-black/10 min-w-0">
                <Sparkles className="w-5 h-5 text-emerald-100 shrink-0" />
                <div className="flex flex-col min-w-0">
                  <span className="text-base font-bold text-white leading-none">{rewardPoints}</span>
                  <span className="text-[9px] font-bold text-emerald-100 capitalize tracking-wider mt-1 truncate">Green Points</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ── PICKUP & BOOKINGS HORIZONTAL CARDS ── */}
        <motion.div variants={itemVariants} className="space-y-2 !mt-4">
          <div className="flex items-center justify-between px-1.5">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">
              Quick Actions
            </h3>
          </div>
          <div className="grid grid-cols-2 gap-2 px-1.5">
            <button
              type="button"
              onClick={() => navigate("/book-pickup")}
              className="relative overflow-hidden w-full h-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl px-3.5 py-4 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 group"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-emerald-400/20 blur-md" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-lime-400/20 blur-md" />
              <ArrowRight className="absolute top-3 right-3 z-10 w-3.5 h-3.5 text-emerald-800/70 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              <div className="relative z-10 w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:scale-105 transition-transform">
                <CalendarPlus2 className="w-7 h-7 text-slate-600 dark:text-slate-300" />
              </div>
              <p className="relative z-10 text-[12.5px] font-bold text-slate-600 dark:text-white leading-snug">Schedule Pickup</p>
            </button>

            <button
              type="button"
              onClick={() => navigate("/my-bookings")}
              className="relative overflow-hidden w-full h-full text-center bg-slate-50 dark:bg-slate-900 border border-slate-200/70 dark:border-slate-700/60 rounded-2xl px-3.5 py-4 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.98] flex flex-col items-center justify-center gap-2 group"
            >
              <span aria-hidden="true" className="pointer-events-none absolute -top-5 -right-5 w-16 h-16 rounded-full bg-emerald-500/25 blur-md" />
              <span aria-hidden="true" className="pointer-events-none absolute -bottom-5 -left-5 w-14 h-14 rounded-full bg-amber-400/20 blur-md" />
              <ArrowRight className="absolute top-3 right-3 z-10 w-3.5 h-3.5 text-emerald-800/70 dark:text-emerald-400 group-hover:translate-x-0.5 transition-transform" />
              <div className="relative z-10 w-11 h-11 shrink-0 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center text-slate-600 dark:text-slate-300 group-hover:scale-105 transition-transform">
                <Package className="w-7 h-7 text-slate-600 dark:text-slate-300" />
              </div>
              <p className="relative z-10 text-[12.5px] font-bold text-slate-600 dark:text-white leading-snug">View Bookings</p>
            </button>
          </div>
        </motion.div>

        {/* ── KLINFLOW BANNERS ── */}
        <motion.div variants={itemVariants} className="!mt-4" >
          <div className="flex overflow-x-auto pb-3 custom-scrollbar gap-2 snap-x snap-mandatory">
            {/* Banner 1 */}
            <div className="shrink-0 w-[96%] snap-start relative bg-gradient-to-r from-[#e7f5ed] to-[#c6eed5] dark:from-emerald-900/50 dark:to-emerald-800/50 rounded-[16px] overflow-hidden shadow-sm border border-emerald-50 dark:border-emerald-700/50 aspect-[3/1]">
              <img src="/vectors/ecoBanner3.webp" alt="Promo" className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>

            {/* Banner 2 */}
            <div className="shrink-0 w-[96%] snap-start relative rounded-[16px] overflow-hidden shadow-sm border border-emerald-50 dark:border-slate-800 aspect-[3/1] bg-slate-900">
              <img src="/vectors/eco.webp" alt="Promo 2" className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
            </div>
          </div>
        </motion.div>

    
         {/* ── COMMUNITY TOOLS ── */}
        <motion.div variants={itemVariants} >
          <div className="flex items-center justify-between px-1.5 mb-2">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">Community Tools</h3>
          </div>

          <div className="grid grid-cols-2 gap-2 px-1.5">
            {/* ── COMMUNITY COLLECTIONS ── */}
            <button
              onClick={() => navigate("/community-collections")}
              className="bg-white dark:bg-slate-800 rounded-xl h-28 shadow-sm hover:shadow-md active:scale-[0.98] transition-all border border-slate-200 dark:border-slate-700 relative overflow-hidden group"
            >
              <img src="/vectors/community-collection2.webp" alt="Community Collections" className="absolute inset-0 w-full h-full object-cover object-left" />
              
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
        </motion.div>

         {/* ── DISCOVER HORIZONTAL CARD ── */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" transition={{ delay: 0.1 }}className="!mt-5">
          <button
            onClick={() => navigate("/discovery")}
            className="w-full text-left bg-primary/20 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/60 rounded-2xl p-5 shadow-xs hover:bg-slate-100/80 dark:hover:bg-slate-800/80 transition-all active:scale-[0.99] group relative overflow-hidden"
          >
            {/* Top-right chevron */}
            <div className="absolute top-2 right-2 z-20 w-7 h-7  flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover:bg-emerald-100 dark:group-hover:bg-emerald-900/60 transition-all">
              <ArrowRight className="w-3.5 h-3.5" />
            </div>

            {/* Decorative green location pointers & nodes fitted on the right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-2 w-28 flex items-end justify-end opacity-85"
            >
              <svg viewBox="0 0 112 72" className="w-full h-full" preserveAspectRatio="xMidYMid meet" fill="none">
                <path
                  d="M14 54 Q 42 32 62 44 T 88 34"
                  stroke="#10b981"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  strokeOpacity="0.45"
                />
                <circle cx="14" cy="54" r="5" fill="#10b981" fillOpacity="0.18" />
                <circle cx="14" cy="54" r="2.5" fill="#059669" />
                <circle cx="62" cy="44" r="6" fill="#10b981" fillOpacity="0.18" />
                <circle cx="62" cy="44" r="3" fill="#10b981" />
                <circle cx="88" cy="34" r="8" fill="#10b981" fillOpacity="0.16" />
                <path
                  d="M88 26a5 5 0 0 0-5 5c0 3.7 5 8.5 5 8.5s5-4.8 5-8.5a5 5 0 0 0-5-5Zm0 6.8a1.8 1.8 0 1 1 0-3.6 1.8 1.8 0 0 1 0 3.6Z"
                  fill="#059669"
                />
              </svg>
            </div>

            <div className="flex items-center gap-3.5 min-w-0 pr-16 relative z-10">
              <MapPin className="w-8 h-8 shrink-0 text-emerald-600 fill-emerald-600 [&>circle]:fill-white [&>circle]:stroke-white group-hover:scale-105 transition-transform" />
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-slate-700 dark:text-white tracking-tight leading-snug">
                  Nearby Collection Hubs and Agents
                </h3>
                <p className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-1">
                  Find a hub or agent near you
                </p>
              </div>
            </div>
          </button>
        </motion.div>

         
        {/* ── CATALOG: E-COMMERCE SCROLL ── */}
        <motion.div variants={itemVariants} initial="hidden" animate="visible" transition={{ delay: 0.2 }} className="space-y-2 ">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-[12px] font-semibold text-slate-600 dark:text-white capitalize tracking-widest">What Collectors Buy!</h3>
            {/* <button onClick={() => navigate("/discovery")} className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 capitalize tracking-widest hover:underline flex items-center">
              view details <ChevronDownCircle className="w-3 h-3 ml-0.5" />
            </button> */}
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


        {/* ── RESIDENT LEADERBOARD CARD ── */}
        <motion.div variants={itemVariants} className=" px-1.5 !mt-3">
          <div
            onClick={() => navigate('/leaderboard')}
            className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 to-primary  border border-emerald-600 p-5 flex items-center justify-between cursor-pointer hover:brightness-105 transition-all "
          >
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Trophy className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-white leading-tight">
                    Wall of Fame
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-white/20 text-white tracking-wider uppercase">
                    Top Recyclers
                  </span>
                </div>
                <p className="text-[11px] text-slate-200 font-medium mt-0.5">
                  See leading green champions & rankings
                </p>
              </div>
            </div>
            <div className="flex items-center gap-0.5 text-white/80 group-hover:text-white transition-colors shrink-0">
              <span className="text-[11px] font-semibold hidden sm:inline">View</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </div>
        </motion.div>

      </div>

      {/* ── FLOATING AI ASSISTANT ── */}
      {/* <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => navigate("/hygenex")}
        className="fixed bottom-24 right-6 w-14 h-14 bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center z-50 shadow-lg shadow-emerald-500/30 border-2 border-white dark:border-slate-800 group"
      >
        <div className="absolute inset-0 rounded-full bg-emerald-500  opacity-20" />
        <BrainCircuit className="w-6 h-6 text-white group-hover:rotate-12 transition-transform" />
      </motion.button> */}
      
    </div>
  );
}
