import { useEffect, useState, useMemo, memo } from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal, Info, ArrowLeft, Sparkles, Recycle, Trophy, TrendingUp, User as UserIcon, ChevronUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@klinflow/core/stores/authStore';
import { supabase } from '@klinflow/supabase';
import { getThumbnailUrl } from '@klinflow/core/utils/imageUtils';
import { OptimizedImage } from '@klinflow/ui';

// ── SHARED LEADERBOARD LOADING STATE ─────────────────────────────────────────

function LeaderboardLoading({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="min-h-[72vh] flex flex-col items-center justify-center px-6 py-10 text-center">
      {/* Animated Trophy & Rising Podium */}
      <div className="relative mb-6 flex flex-col items-center">
        <motion.div
          animate={{ scale: [1, 1.18, 1], opacity: [0.35, 0.65, 0.35] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -inset-4 rounded-full bg-emerald-400/20 blur-xl pointer-events-none"
        />

        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-lg shadow-emerald-600/20 border border-emerald-400/40"
        >
          <Trophy className="w-8 h-8 text-amber-300" />
          <motion.div
            animate={{ scale: [0.8, 1.25, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center shadow-sm ring-2 ring-white dark:ring-slate-800"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-950" />
          </motion.div>
        </motion.div>

        {/* Mini animated podium bars */}
        <div className="flex items-end gap-1.5 mt-4 h-7">
          {[
            { h: 16, delay: 0.15, color: 'bg-slate-300 dark:bg-slate-600' },
            { h: 26, delay: 0, color: 'bg-amber-400' },
            { h: 12, delay: 0.3, color: 'bg-emerald-500/70' },
          ].map((bar, idx) => (
            <motion.div
              key={idx}
              animate={{ scaleY: [0.6, 1, 0.6], opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: bar.delay, ease: 'easeInOut' }}
              style={{ height: bar.h, originY: 1 }}
              className={`w-3.5 rounded-t-md ${bar.color}`}
            />
          ))}
        </div>
      </div>

      {/* Title & Subtitle */}
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="space-y-1 mb-7"
      >
        <h3 className="text-base font-bold text-slate-800 dark:text-white tracking-tight">
          {title}
        </h3>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 max-w-[240px] mx-auto">
          {subtitle}
        </p>
      </motion.div>

      {/* Subtle Skeleton Standings Preview */}
      <div className="w-full max-w-xs space-y-2.5">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0.45, 0.85, 0.45] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.18, ease: 'easeInOut' }}
            className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-700/50"
          >
            <div className="flex items-center gap-3">
              <div className="w-5 h-3 rounded bg-slate-200 dark:bg-slate-700" />
              <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700" />
              <div className="space-y-1.5 text-left">
                <div className="w-24 h-2.5 rounded bg-slate-200 dark:bg-slate-700" />
                <div className="w-14 h-2 rounded bg-slate-200/70 dark:bg-slate-700/60" />
              </div>
            </div>
            <div className="w-12 h-3 rounded bg-emerald-500/20" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── PODIUM SLOT (Shared by both Resident & Seller) ─────────────────────────

const PodiumCard = memo(({ 
  user, 
  rank, 
  metric, 
  metricLabel,
  secondaryMetric,
  secondaryMetricLabel,
}: { 
  user: any; 
  rank: number; 
  metric: string; 
  metricLabel: string;
  secondaryMetric?: string;
  secondaryMetricLabel?: string;
}) => {
  const isFirst = rank === 1;

  const rankConfig: Record<number, { ring: string; bg: string; badge: string; badgeText: string; size: string }> = {
    1: {
      ring: 'ring-amber-400 ring-[3px]',
      bg: 'bg-gradient-to-b from-amber-400 to-amber-600',
      badge: 'bg-amber-400 text-amber-950',
      badgeText: '🏆1',
      size: 'w-[78px] h-[78px]',
    },
    2: {
      ring: 'ring-purple-400 dark:ring-purple-600 ring-2',
      bg: 'bg-gradient-to-b from-purple-400 to-purple-600',
      badge: 'bg-purple-400 text-white',
      badgeText: '2',
      size: 'w-20 h-20',
    },
    3: {
      ring: 'ring-blue-400 dark:ring-blue-600 ring-2',
      bg: 'bg-gradient-to-b from-blue-400 to-blue-600',
      badge: 'bg-blue-400 text-white',
      badgeText: '3',
      size: 'w-20 h-20',
    },
  };

  const config = rankConfig[rank] || rankConfig[3]!;

  return (
    <div className={`flex flex-col items-center flex-1 ${isFirst ? '-mt-8' : 'mt-4'}`}>
      {/* Avatar */}
      <div className="relative mb-2">
        <div className={`relative ${config.size} rounded-full ${config.ring} overflow-hidden ${user ? config.bg : 'bg-slate-100 dark:bg-slate-900 ring-2 ring-dashed ring-slate-200 dark:ring-slate-700'} flex items-center justify-center shadow-sm`}>
          {user?.avatar_url ? (
            <OptimizedImage
              src={getThumbnailUrl(user.avatar_url, { width: isFirst ? 200 : 150 })}
              className="w-full h-full object-cover"
              wrapperClassName="relative w-full h-full"
              alt={user.name}
            />
          ) : (
            <UserIcon className={`${isFirst ? 'w-7 h-7' : 'w-5 h-5'} ${user ? 'text-slate-400' : 'text-slate-300 dark:text-slate-600'}`} />
          )}
        </div>
        {/* Rank badge */}
        <div className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 ${config.badge} text-[10px] font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-md`}>
          {config.badgeText}
        </div>
      </div>

      {/* Info */}
      <div className={`w-full ${config.bg} border border-white/20 rounded-xl ${isFirst ? 'p-3 pt-3.5' : 'p-2.5 pt-3'} text-center mt-1`}>
        <p className={`${isFirst ? 'text-[12px]' : 'text-[11px]'} font-bold text-white truncate leading-none mb-1.5`}>
          {user?.name || '—'}
        </p>
        {user ? (
          <div className="flex flex-col items-center">
            <p className={`${isFirst ? 'text-[13px]' : 'text-[11px]'} font-extrabold text-white leading-none`}>
              {metric}
            </p>
            <p className="text-[8px] font-bold text-white/80 uppercase tracking-widest mt-0.5">{metricLabel}</p>

            {secondaryMetric && (
              <div className="w-full mt-1.5 pt-1.5 border-t border-white/20 flex flex-col items-center">
                <p className={`${isFirst ? 'text-[12px]' : 'text-[10.5px]'} font-black text-lime-200 drop-shadow-sm leading-none`}>
                  {secondaryMetric}
                </p>
                {secondaryMetricLabel && (
                  <p className="text-[7.5px] font-bold text-white/75 uppercase tracking-wider mt-0.5">{secondaryMetricLabel}</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="text-[10px] font-bold text-white/80">Open</p>
        )}
      </div>
    </div>
  );
});

// ── LIST ITEM (Shared) ─────────────────────────

const RankListItem = memo(({ 
  user, 
  metric, 
  metricLabel,
  secondaryMetric,
}: { 
  user: any; 
  metric: string; 
  metricLabel: string;
  secondaryMetric?: string;
}) => (
  <div
    className={`px-4 py-3 rounded-xl border flex items-center gap-3.5 transition-all ${user.isUser
      ? 'bg-emerald-50/50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800/40'
      : 'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/40'
      }`}
  >
    {/* Rank */}
    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-[11px] font-bold ${user.isUser
      ? 'bg-emerald-100 dark:bg-emerald-800/40 text-emerald-600 dark:text-emerald-400'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
    }`}>
      {user.rank}
    </div>

    {/* Avatar */}
    <div className="relative w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden shrink-0 border border-slate-100 dark:border-slate-700/50">
      {user.avatar_url ? (
        <OptimizedImage
          src={getThumbnailUrl(user.avatar_url, { width: 100 })}
          className="w-full h-full object-cover"
          wrapperClassName="relative w-full h-full"
          alt={user.name}
        />
      ) : (
        <UserIcon className="w-4.5 h-4.5 text-slate-400" />
      )}
    </div>

    {/* Name */}
    <div className="flex-1 min-w-0">
      <p className={`text-[13px] font-bold leading-none mb-0.5 truncate ${user.isUser ? 'text-emerald-700 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
        {user.name} {user.isUser && <span className="text-[10px] font-medium text-emerald-500">(You)</span>}
      </p>
      <p className="text-[10px] font-medium text-slate-400 leading-none">{metricLabel}</p>
    </div>

    {/* Metric */}
    <div className="text-right shrink-0">
      <p className={`text-[13px] font-bold leading-none ${user.isUser ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-white'}`}>
        {metric}
      </p>
      {secondaryMetric && (
        <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mt-1 leading-none">
          {secondaryMetric}
        </p>
      )}
    </div>
  </div>
));

// ══════════════════════════════════════════════════
// SELLER LEADERBOARD
// ══════════════════════════════════════════════════

function SellerLeaderboard() {
  const navigate = useNavigate();
  const profileId = useAuthStore(s => (s as any).profile?.id);
  const [topSellers, setTopSellers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const [walletsRes, bookingsRes, ordersRes] = await Promise.all([
          supabase
            .from('user_wallets')
            .select(`
              user_id,
              cash_balance,
              lifetime_cash_earned,
              profiles!inner (
                name,
                role,
                avatar_url
              )
            `)
            .eq('profiles.role', 'seller')
            .limit(50),
          supabase
            .from('bookings')
            .select('user_id, actual_weight_kg, weight_kg, total_price')
            .eq('status', 'completed'),
          supabase
            .from('marketplace_orders')
            .select('seller_id, quantity, total_price')
            .eq('status', 'completed'),
        ]);

        if (walletsRes.error) throw walletsRes.error;

        const weightMap = new Map<string, number>();
        const orderVolumeMap = new Map<string, number>();

        (bookingsRes.data || []).forEach((b: any) => {
          const w = Number(b.actual_weight_kg) || Number(b.weight_kg) || 0;
          weightMap.set(b.user_id, (weightMap.get(b.user_id) || 0) + w);
          const p = Number(b.total_price) || 0;
          orderVolumeMap.set(b.user_id, (orderVolumeMap.get(b.user_id) || 0) + p);
        });

        (ordersRes.data || []).forEach((o: any) => {
          const w = Number(o.quantity) || 0;
          weightMap.set(o.seller_id, (weightMap.get(o.seller_id) || 0) + w);
          const p = Number(o.total_price) || 0;
          orderVolumeMap.set(o.seller_id, (orderVolumeMap.get(o.seller_id) || 0) + p);
        });

        const formatted = (walletsRes.data || []).map((w: any) => {
          const p = Array.isArray(w.profiles) ? w.profiles[0] : w.profiles;
          const sellerWeight = weightMap.get(w.user_id) || 0;
          const sellerRevenue = Number(w.lifetime_cash_earned) || Number(w.cash_balance) || (orderVolumeMap.get(w.user_id) || 0);

          return {
            id: w.user_id,
            name: w.user_id === profileId ? 'You' : (p?.name || 'Anonymous'),
            revenue: sellerRevenue,
            weight: sellerWeight,
            rank: 1,
            isUser: w.user_id === profileId,
            avatar_url: p?.avatar_url || null,
          };
        });

        // Sort by revenue, then by weight
        formatted.sort((a, b) => (b.revenue - a.revenue) || (b.weight - a.weight));
        formatted.forEach((s, idx) => {
          s.rank = idx + 1;
        });

        setTopSellers(formatted);
      } catch (err) {
        console.error('[Leaderboard] Catch Block Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [profileId]);

  if (loading) {
    return (
      <LeaderboardLoading
        title="Loading Market Masters"
        subtitle="Ranking top merchants & weekly trade standings…"
      />
    );
  }

  const isEmpty = topSellers.length === 0;

  return (
    <div className="-mx-1 -mt-[calc(env(safe-area-inset-top,1.5rem)+1.5rem)] bg-slate-50 dark:bg-slate-800 relative overflow-x-hidden">

      {/* ── TOP SECTION: PREMIUM FINTECH GRADIENT WITH PODIUMS ── */}
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 pt-[calc(env(safe-area-inset-top,1.5rem)+4.5rem)] pb-10 rounded-b-[2.5rem] relative z-20 overflow-hidden shadow-lg">

        {/* Decorative background orbs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/[0.08] rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400/15 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        {/* Fixed Header — transparent, minimal */}
        <div className="fixed top-0 left-0 right-0 z-50 pt-[calc(env(safe-area-inset-top,1.5rem)+0.75rem)] pb-2.5 px-5 max-w-lg mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center active:scale-90 transition-all border border-white/15">
            <ArrowLeft className="w-4.5 h-4.5 text-white/90" />
          </button>
          <p className="text-[13px] font-semibold tracking-wide text-white/80">Market Masters</p>
          <div className="w-9 h-9" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-5 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mx-auto mb-2 border border-white/15 shadow-sm">
            <Trophy className="w-6 h-6 text-amber-300 drop-shadow-sm" />
          </div>
          <h2 className="text-xl font-bold text-lime-400 tracking-tight mb-1">Profit Dominance</h2>
          <p className="text-[11px] font-medium text-white/70 leading-snug max-w-[280px] mx-auto">
            Top Sellers get premium access to verified buyers and institutional waste contracts.
          </p>
        </div>

        {/* Podiums in Top Section */}
        {!isEmpty && (
          <div className="relative z-10 flex items-end justify-center gap-2 px-3 pt-4">
            <PodiumCard 
              user={topSellers[1] || null} 
              rank={2} 
              metric={`${(topSellers[1]?.weight || 0).toLocaleString()} KG`} 
              metricLabel="Weight Sold"
              secondaryMetric={`KSh ${(topSellers[1]?.revenue || 0).toLocaleString()}`}
              secondaryMetricLabel="Total Earned"
            />
            <PodiumCard 
              user={topSellers[0] || null} 
              rank={1} 
              metric={`${(topSellers[0]?.weight || 0).toLocaleString()} KG`} 
              metricLabel="Weight Sold"
              secondaryMetric={`KSh ${(topSellers[0]?.revenue || 0).toLocaleString()}`}
              secondaryMetricLabel="Total Earned"
            />
            <PodiumCard 
              user={topSellers[2] || null} 
              rank={3} 
              metric={`${(topSellers[2]?.weight || 0).toLocaleString()} KG`} 
              metricLabel="Weight Sold"
              secondaryMetric={`KSh ${(topSellers[2]?.revenue || 0).toLocaleString()}`}
              secondaryMetricLabel="Total Earned"
            />
          </div>
        )}
      </div>

      <div className="px-3 mt-4 space-y-4 relative z-10 max-w-lg mx-auto pb-24">

        {isEmpty ? (
          <div className="px-6 mt-12 flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
              <TrendingUp className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Masters Yet</h3>
              <p className="text-[12px] font-medium text-slate-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                The market is wide open. Claim the <span className="text-emerald-500 font-bold">#1 spot</span>!
              </p>
            </div>
            <button
              onClick={() => navigate('/post-trade')}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[13px] rounded-xl active:scale-95 transition-all shadow-lg shadow-emerald-500/20"
            >
              Post First Trade
            </button>
          </div>
        ) : (
          <>
            {/* Info */}
            <div className="bg-slate-200 dark:bg-slate-900 rounded-2xl p-4 flex items-start gap-3 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                <Info className="w-4.5 h-4.5 text-emerald-500" />
              </div>
              <div>
                <h4 className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.15em] leading-none mb-1">Elite Merchant Status</h4>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                  Rankings are based on <span className="text-emerald-600 dark:text-emerald-400 font-bold">Volume & Net Revenue</span>. Higher ranks get prioritized for bulk marketplace contracts.
                </p>
              </div>
            </div>

            {/* Full List */}
            {topSellers.length > 3 && (
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400 px-1 mb-1">All Rankings</span>
                {topSellers.slice(3, visibleCount).map((user) => (
                  <RankListItem 
                    key={user.id} 
                    user={user} 
                    metric={`${(user.weight || 0).toLocaleString()} KG`} 
                    metricLabel="Weight Sold"
                    secondaryMetric={`KSh ${(user.revenue || 0).toLocaleString()}`}
                  />
                ))}

                {topSellers.length > visibleCount && (
                  <button
                    onClick={() => setVisibleCount(prev => prev + 20)}
                    className="mt-2 py-3.5 w-full bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl text-[11px] font-bold text-slate-500 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <ChevronUp className="w-3.5 h-3.5 rotate-180" /> Load More
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════
// RESIDENT LEADERBOARD (DEFAULT EXPORT)
// ══════════════════════════════════════════════════

export default function Leaderboard() {
  const navigate = useNavigate();
  const profileId = useAuthStore(s => (s as any).profile?.id);
  const profileRole = useAuthStore(s => (s as any).profile?.role);

  if (profileRole === 'seller') {
    return <SellerLeaderboard />;
  }

  const [topUsers, setTopUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(10);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        // Try the RPC first (if deployed), otherwise fall back to client-side aggregation
        const { data: rpcData, error: rpcError } = await supabase
          .rpc('get_resident_leaderboard');

        if (!rpcError && rpcData && rpcData.length > 0) {
          const formatted = rpcData.map((user: any, i: number) => ({
            id: user.user_id,
            name: user.user_id === profileId ? 'You' : (user.name || 'Anonymous'),
            kg: Number(user.total_weight) || 0,
            rank: Number(user.rank) || (i + 1),
            isUser: user.user_id === profileId,
            avatar_url: user.avatar_url || null,
          }));
          setTopUsers(formatted);
          return;
        }

        // Fallback: fetch completed bookings and aggregate weights client-side
        const { data: bookingsData, error: bookingsError } = await supabase
          .from('bookings')
          .select(`
            user_id,
            actual_weight_kg,
            weight_kg,
            profiles:user_id (
              name,
              role,
              avatar_url
            )
          `)
          .eq('status', 'completed');

        if (bookingsError) throw bookingsError;

        // Aggregate by user
        const userMap = new Map<string, { name: string; avatarUrl: string | null; totalWeight: number }>();

        (bookingsData || []).forEach((b: any) => {
          const p = Array.isArray(b.profiles) ? b.profiles[0] : b.profiles;
          const role = p?.role || '';
          // Only include residents/users/clients
          if (!['user', 'resident', 'client'].includes(role)) return;

          const weight = Number(b.actual_weight_kg) || Number(b.weight_kg) || 0;
          const existing = userMap.get(b.user_id);
          if (existing) {
            existing.totalWeight += weight;
          } else {
            userMap.set(b.user_id, {
              name: p?.name || 'Anonymous',
              avatarUrl: p?.avatar_url || null,
              totalWeight: weight,
            });
          }
        });

        // Sort by weight descending and assign ranks
        const sorted = Array.from(userMap.entries())
          .filter(([_, v]) => v.totalWeight > 0)
          .sort((a, b) => b[1].totalWeight - a[1].totalWeight);

        const formatted = sorted.map(([userId, info], i) => ({
          id: userId,
          name: userId === profileId ? 'You' : info.name,
          kg: Math.round(info.totalWeight * 10) / 10,
          rank: i + 1,
          isUser: userId === profileId,
          avatar_url: info.avatarUrl,
        }));

        setTopUsers(formatted);
      } catch (err) {
        console.error('[Leaderboard] Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [profileId]);

  if (loading) {
    return (
      <LeaderboardLoading
        title="Loading Wall of Fame"
        subtitle="Gathering top recyclers & community rankings…"
      />
    );
  }

  const isEmpty = topUsers.length === 0;

  return (
    <div className="-mx-1 -mt-[calc(env(safe-area-inset-top,1.5rem)+1.5rem)] bg-slate-50 dark:bg-slate-800 relative overflow-x-hidden">
      {/* ── TOP SECTION: PREMIUM FINTECH GRADIENT WITH PODIUMS ── */}
      <div className="bg-gradient-to-br from-emerald-600 via-emerald-700 to-emerald-800 pt-[calc(env(safe-area-inset-top,1.5rem)+4.5rem)] pb-10 rounded-b-[2.5rem] relative z-20 overflow-hidden shadow-lg">

        {/* Decorative background orbs */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-white/[0.08] rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-400/15 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

        {/* Fixed Header — transparent, minimal */}
        <div className="fixed top-0 left-0 right-0 z-50 pt-[calc(env(safe-area-inset-top,1.5rem)+0.75rem)] pb-2.5 px-5 max-w-lg mx-auto flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center active:scale-90 transition-all border border-white/15">
            <ArrowLeft className="w-4.5 h-4.5 text-white/90" />
          </button>
          <p className="text-[13px] font-semibold tracking-wide text-white/80">Wall of Fame</p>
          <div className="w-9 h-9" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 text-center px-5 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center mx-auto mb-2 border border-white/15 shadow-sm">
            <Trophy className="w-6 h-6 text-amber-300 drop-shadow-sm" />
          </div>
          <h2 className="text-xl font-bold text-lime-400 tracking-tight mb-1">Champions Leaderboard</h2>
          <p className="text-[11px] font-medium text-white/70 leading-snug max-w-[280px] mx-auto">
            Top recyclers making a real environmental impact and leading the community.
          </p>
        </div>

        {/* Podiums in Top Section */}
        {!isEmpty && (
          <div className="relative z-10 flex items-end justify-center gap-2 px-3 pt-4">
            <PodiumCard user={topUsers[1] || null} rank={2} metric={`${(topUsers[1]?.kg || 0)} KG`} metricLabel="Collected" />
            <PodiumCard user={topUsers[0] || null} rank={1} metric={`${(topUsers[0]?.kg || 0)} KG`} metricLabel="Collected" />
            <PodiumCard user={topUsers[2] || null} rank={3} metric={`${(topUsers[2]?.kg || 0)} KG`} metricLabel="Collected" />
          </div>
        )}
      </div>

      <div className="px-3 mt-4 space-y-4 relative z-10 max-w-lg mx-auto pb-24">

        {isEmpty ? (
          <div className="px-6 mt-12 flex flex-col items-center text-center gap-5">
            <div className="w-20 h-20 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
              <Recycle className="w-8 h-8 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">No Champions Yet</h3>
              <p className="text-[12px] font-medium text-slate-500 mt-1 max-w-[240px] mx-auto leading-relaxed">
                The leaderboard is waiting for its first eco-hero. Claim the <span className="text-emerald-500 font-bold">#1 spot</span>!
              </p>
            </div>
            <button
              onClick={() => navigate('/book-pickup')}
              className="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[13px] rounded-xl active:scale-95 transition-all shadow-lg shadow-emerald-500/20"
            >
              Claim the Spot 🏆
            </button>
          </div>
        ) : (
          <>
            {/* Info */}
            <div className="bg-slate-200 dark:bg-slate-900 rounded-2xl p-4 flex items-start gap-3 border border-slate-200/60 dark:border-slate-800 shadow-sm">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
                <Info className="w-4.5 h-4.5 text-emerald-500" />
              </div>
              <div className="flex-1">
                <h4 className="text-[10px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.15em] leading-none mb-1">How to Rank Up</h4>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                  Every KG recycled pushes you higher. Top champions get recognition and win exclusive Klinflow green perks!
                </p>
                <button
                  onClick={() => navigate('/impact-hub')}
                  className="mt-2.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  View Your Badges
                </button>
              </div>
            </div>

            {/* Full List (rank 4+) */}
            {topUsers.length > 3 && (
              <div className="flex flex-col gap-2">
                <span className="text-[9px] font-bold uppercase tracking-[0.15em] text-slate-400 px-1 mb-1">All Rankings</span>
                {topUsers.slice(3, visibleCount).map((user) => (
                  <RankListItem key={user.id} user={user} metric={`${user.kg} KG`} metricLabel="Collected" />
                ))}

                {topUsers.length > visibleCount && (
                  <button
                    onClick={() => setVisibleCount(prev => prev + 20)}
                    className="mt-2 py-3.5 w-full bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/40 rounded-xl text-[11px] font-bold text-slate-500 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                  >
                    <ChevronUp className="w-3.5 h-3.5 rotate-180" /> Load More
                  </button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
