/**
 * MarketIntel Prices Tab — Live commodity prices grid
 * Extracted from MarketIntelligenceHub.tsx
 */
import { TrendingUp, BarChart3, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import type { MarketIntelCommodityTrend, MarketIntelData } from './marketIntel.types';

interface MarketIntelPricesTabProps {
  marketData: MarketIntelData;
  filteredTrends: MarketIntelCommodityTrend[];
  isLoading?: boolean;
}

export default function MarketIntelPricesTab({ marketData, filteredTrends, isLoading = false }: MarketIntelPricesTabProps) {
  return (
    <motion.div
      key="prices-view"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="space-y-2"
    >
      {/* ── COMPACT MARKET SUMMARY STRIP ── */}
      {(() => {
        const upCount = filteredTrends.filter(t => t.trend === 'up').length;
        const downCount = filteredTrends.filter(t => t.trend === 'down').length;
        const stableCount = filteredTrends.filter(t => t.trend === 'stable').length;

        return (
          <div className="bg-gradient-to-r from-[#1178ab] to-[#085078] rounded-2xl px-4 py-4 text-white flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold tracking-tight leading-none">Today's Market</p>
                <p className="text-[10.5px] text-sky-100/80 font-medium mt-0.5 truncate">
                  {isLoading ? 'Syncing live market rates…' : `${filteredTrends.length} materials tracked`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 text-[10.5px] font-bold">
              <span className="bg-white/15 px-2 py-1 rounded-lg text-emerald-300 whitespace-nowrap">
                ▲ {upCount} up
              </span>
              <span className="bg-white/15 px-2 py-1 rounded-lg text-sky-100 whitespace-nowrap">
                • {stableCount} steady
              </span>
              <span className="bg-white/15 px-2 py-1 rounded-lg text-rose-300 whitespace-nowrap">
                ▼ {downCount} down
              </span>
            </div>
          </div>
        );
      })()}

      {/* ── PRICE GRID ── */}
      <div className="flex flex-col space-y-1 pt-1">
        {isLoading ? (
          <div className="space-y-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.div
                key={i}
                animate={{ opacity: [0.45, 0.9, 0.45] }}
                transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.12, ease: 'easeInOut' }}
                className="bg-white dark:bg-slate-800 rounded-xl p-3.5 border border-slate-100 dark:border-slate-700/50 flex items-center justify-between shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-700 shrink-0" />
                  <div className="space-y-2">
                    <div className="w-28 h-3.5 rounded bg-slate-200 dark:bg-slate-700" />
                    <div className="w-36 h-2.5 rounded bg-slate-100 dark:bg-slate-700/60" />
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-6 rounded bg-slate-100 dark:bg-slate-700/60" />
                  <div className="space-y-1.5 text-right">
                    <div className="w-16 h-3.5 rounded bg-slate-200 dark:bg-slate-700 ml-auto" />
                    <div className="w-10 h-2.5 rounded bg-emerald-500/20 ml-auto" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : filteredTrends.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 px-4 text-center bg-white dark:bg-slate-800 rounded-xl">
            <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-900 flex items-center justify-center mb-3">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">No Commodities Found</h3>
            <p className="text-[11px] text-slate-400 mt-1 max-w-[200px] mx-auto font-medium">Try adjusting your filters or search keywords.</p>
          </div>
        ) : (
          filteredTrends.map((item) => (
            <div key={item.id} className="bg-white dark:bg-slate-800 rounded-xl p-3.5 border border-slate-100 dark:border-slate-700/50 flex items-center justify-between group active:scale-[0.99] transition-all shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  item.trend === 'up' ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600' :
                  item.trend === 'down' ? 'bg-rose-50 dark:bg-rose-500/10 text-rose-600' : 'bg-slate-50 dark:bg-slate-700 text-slate-400'
                }`}>
                  {item.trend === 'up' ? <TrendingUp className="w-5 h-5" /> : item.trend === 'down' ? <TrendingUp className="w-5 h-5 rotate-180" /> : <BarChart3 className="w-5 h-5" />}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white capitalize tracking-tight leading-tight">{item.label}</h4>
                  <p className="text-[10px] font-semibold capitalize tracking-widest mt-0.5 text-slate-400 flex items-center gap-2">
                    <span>Demand: <span className={item.demand === 'High' || item.demand === 'Critical' ? 'text-emerald-500 font-bold' : 'text-slate-400'}>{item.demand}</span></span>
                    <span className="text-slate-300 dark:text-slate-600">•</span>
                    <span>Supply: <span className={item.supply.toLowerCase().includes('low') ? 'text-rose-500' : 'text-emerald-500'}>{item.supply}</span></span>
                  </p>
                </div>
              </div>

              {/* Sparkline & Price */}
              <div className="flex items-center gap-3">
                {/* Stylized Sparkline */}
                <div className="w-14 h-7 opacity-70">
                  <svg viewBox="0 0 100 30" className="w-full h-full overflow-visible">
                    {item.trend === 'up' ? (
                      <>
                        <path d="M0 30 C 20 30, 30 10, 50 15 C 70 20, 80 5, 100 0" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-500" />
                        <circle cx="100" cy="0" r="2" className="fill-emerald-500 animate-pulse" />
                      </>
                    ) : item.trend === 'down' ? (
                      <>
                        <path d="M0 0 C 20 0, 30 20, 50 15 C 70 10, 80 25, 100 30" fill="none" stroke="currentColor" strokeWidth="2" className="text-rose-500" />
                        <circle cx="100" cy="30" r="2" className="fill-rose-500 animate-pulse" />
                      </>
                    ) : (
                      <>
                        <path d="M0 15 L 20 12 L 40 18 L 60 14 L 80 16 L 100 15" fill="none" stroke="currentColor" strokeWidth="2" className="text-slate-300 dark:text-slate-600" />
                        <circle cx="100" cy="15" r="2" className="fill-slate-300 dark:fill-slate-600 animate-pulse" />
                      </>
                    )}
                  </svg>
                </div>

                <div className="text-right">
                  <p className="text-[13px] font-bold text-slate-900 dark:text-white">KSh {item.price}<span className="text-[10px] text-slate-400 font-bold">/kg</span></p>
                  <div className={`text-[10px] font-bold flex items-center justify-end gap-1 mt-1`}>
                    <span className={`px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      item.trend === 'up' ? 'bg-emerald-500/10 text-emerald-500' : 
                      item.trend === 'down' ? 'bg-rose-500/10 text-rose-500' : 
                      'bg-slate-100 dark:bg-slate-700/50 text-slate-500'
                    }`}>
                      {item.trend === 'up' ? '▲' : item.trend === 'down' ? '▼' : '•'}
                      {item.trend === 'up' && !item.change.startsWith('+') ? '+' : ''}{item.change}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-3">
        <p className="text-center text-[10px] font-bold text-slate-400 capitalize tracking-widest italic">
          Prices updated every 3 hours based on hub data.
        </p>
      </div>
    </motion.div>
  );
}
