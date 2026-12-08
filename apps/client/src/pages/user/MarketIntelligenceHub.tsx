/**
 * MarketIntelligenceHub.jsx — The "Bloomberg Terminal" for the Circular Economy.
 * Refactored: Tab UI extracted into dedicated components.
 */
import { useState, useEffect } from 'react';
import {
  TrendingUp, ArrowLeft, Target, Handshake,
  AlertCircle, Zap, BarChart3, ShieldCheck, Calendar,
  ChevronRight, ArrowUpRight, ArrowDownRight, Clock,
  Sparkles, Search, SlidersHorizontal, X, ChevronDown,
  Bell, MapPin, Award, GitGraph, Users, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { usePriceStore } from '@klinflow/core/stores/priceStore';
import { useAuthStore } from '@klinflow/core/stores/authStore';
import { useServiceStore } from '@klinflow/core/stores/serviceStore';
import { supabase } from '@klinflow/supabase';
import { toast } from 'sonner';

import MarketIntelPricesTab from '../../features/marketIntel/MarketIntelPricesTab';
import MarketIntelTrendsTab from '../../features/marketIntel/MarketIntelTrendsTab';
import type { MarketIntelRFQ, MarketIntelData, MarketIntelCommodityTrend } from '../../features/marketIntel/marketIntel.types';

export default function MarketIntelligenceHub() {
  const navigate = useNavigate();
  const profile = useAuthStore(s => (s as any).profile);

  const prices = usePriceStore(s => s.prices);
  const fetchPrices = usePriceStore(s => s.fetchPrices);
  const [activeTab, setActiveTab] = useState('prices');

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedDemand, setSelectedDemand] = useState('All');
  const [selectedQuantity, setSelectedQuantity] = useState('All');
  const [selectedUrgency, setSelectedUrgency] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [rfqsList, setRfqsList] = useState<MarketIntelRFQ[]>([]);
  const [marketData, setMarketData] = useState<MarketIntelData>({ commodity_trends: [] });
  const [isLoading, setIsLoading] = useState(true);

  const formatMarketData = (data: any) => {
    let dataStr = JSON.stringify(data);
    const materials = useServiceStore.getState().materialPrices || [];
    materials.forEach(m => {
      if (m.id && dataStr.includes(m.id)) {
        // Format material name nicely (e.g. metal_aluminum -> Metal Aluminum)
        const formattedName = m.material_name.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        dataStr = dataStr.replace(new RegExp(m.id, 'g'), formattedName);
      }
    });
    return JSON.parse(dataStr);
  };

  // Fetch Market Intelligence Data
  const fetchIntelligence = async () => {
    try {
      const { data, error } = await supabase.rpc('get_market_intelligence');
      if (!error && data) {
        setMarketData(formatMarketData(data));
      }
    } catch (err) {
      console.error('Failed to fetch market intelligence:', err);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const loadInitial = async () => {
      setIsLoading(true);
      try {
        fetchPrices();
        const [, , rpcResult] = await Promise.all([
          useServiceStore.getState().fetchMaterialPrices(),
          useServiceStore.getState().fetchCategories(),
          supabase.rpc('get_market_intelligence'),
        ]);
        if (isMounted && !rpcResult.error && rpcResult.data) {
          setMarketData(formatMarketData(rpcResult.data));
        }
      } catch (err) {
        console.error('Failed to fetch market intelligence:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadInitial();

    const channel = supabase.channel('public:rfqs-feed')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rfqs' },
        (payload) => {
          fetchIntelligence();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rfq_offers' },
        () => {
          fetchIntelligence();
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  // Filtered Lists
  const commodityTrends = marketData?.commodity_trends || [];
  const filteredTrends = commodityTrends.filter((item: MarketIntelCommodityTrend) => {
    const matchesSearch = item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.topBuyer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === 'All' || item.region === selectedRegion;
    const matchesDemand = selectedDemand === 'All' || item.demand === selectedDemand;
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesRegion && matchesDemand && matchesCategory;
  });

  return (
    <div className="flex flex-col bg-white dark:bg-slate-900 min-h-screen transition-colors">
      {/* ── FIXED TOP NAV ── */}
      <div className="fixed top-0 left-0 right-0 z-50 max-w-lg mx-auto bg-white/90 dark:bg-slate-800/90  border-b border-slate-200 dark:border-slate-900 transition-all duration-300">
        <div className="pt-[calc(env(safe-area-inset-top,1rem)+1rem)] pb-3.5 px-4 flex items-center justify-between">
          <button onClick={() => navigate(-1)} className="w-10 h-10 shrink-0 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shadow-sm active:scale-95 transition-all group">
            <ArrowLeft className="w-5 h-5 text-slate-500 group-hover:text-emerald-600 transition-colors" />
          </button>
          <div className="absolute left-1/2 -translate-x-1/2">
            <h1 className="text-lg font-bold text-slate-600 dark:text-white capitalize tracking-tighter leading-tight">Market Intelligence</h1>
            <p className="text-[10px] font-bold text-slate-600 capitalize tracking-widest flex items-center gap-1.5 mt-0.5">
               View Live market prices
            </p>
          </div>
          <div className="w-10 h-10" />
        </div>

        {/* Tab Switcher */}
        <div className="flex px-4 pb-3 gap-1.5 overflow-x-auto no-scrollbar">
          {([
            { id: 'prices', label: 'Prices', icon: TrendingUp },
            { id: 'trends', label: 'AI Trends', icon: Sparkles }
          ].filter(Boolean) as Array<{ id: string, label: string, icon: any }>).map(tab => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                // Clear search/filters on tab change to avoid confusing user state
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedRegion('All');
                setSelectedDemand('All');
                setSelectedQuantity('All');
                setSelectedUrgency('All');
              }}
              className={`flex-1 py-2 px-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all border shrink-0 ${activeTab === tab.id
                ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm font-bold'
                : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-700 text-slate-400 hover:text-slate-600'
                }`}
            >
              <tab.icon className={`w-3.5 h-3.5 shrink-0 ${activeTab === tab.id ? 'text-white' : 'text-slate-400'}`} />
              <span className="text-[10px] font-bold capitalize tracking-widest leading-none">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Search & Filter Bar */}
        {activeTab !== 'trends' && (
          <div className="flex items-center gap-2 px-4 pb-1">
            {/* Search Box */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search materials or buyers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-3 text-xs font-semibold rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                >
                  <X className="w-3 h-3 text-slate-400" />
                </button>
              )}
            </div>

            {/* Filter Panel Toggle */}
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className={`p-2.5 rounded-xl border flex items-center justify-center gap-1.5 transition-all shrink-0 ${isFilterOpen || selectedRegion !== 'All' || selectedDemand !== 'All' || selectedCategory !== 'All' || selectedQuantity !== 'All' || selectedUrgency !== 'All'
                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-750'
                }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {(selectedRegion !== 'All' || selectedDemand !== 'All' || selectedCategory !== 'All' || selectedQuantity !== 'All' || selectedUrgency !== 'All') && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              )}
            </button>
          </div>
        )}

        {/* Dropdown Filters Expandable Panel */}
        <AnimatePresence>
          {activeTab !== 'trends' && isFilterOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50"
            >
              {activeTab === 'prices' && (
                <div className="p-4 grid grid-cols-3 gap-3">
                  {/* Category Filter */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Category</label>
                    <div className="relative">
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="w-full py-1.5 pl-2 pr-6 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-750 dark:text-slate-200 appearance-none focus:outline-none focus:border-emerald-500"
                      >
                        <option value="All">All Categories</option>
                        <option value="Plastic">Plastic</option>
                        <option value="Metal">Metal</option>
                        <option value="Paper">Paper</option>
                        <option value="Organic">Organic</option>
                        <option value="Glass">Glass</option>
                        <option value="E-waste">E-waste</option>
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Region Filter */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Region</label>
                    <div className="relative">
                      <select
                        value={selectedRegion}
                        onChange={(e) => setSelectedRegion(e.target.value)}
                        className="w-full py-1.5 pl-2 pr-6 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-750 dark:text-slate-200 appearance-none focus:outline-none focus:border-emerald-500"
                      >
                        <option value="All">All Regions</option>
                        <option value="Nairobi">Nairobi</option>
                        <option value="Western">Western</option>
                        <option value="Coast">Coast</option>
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>
                  </div>

                  {/* Demand Filter */}
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Demand</label>
                    <div className="relative">
                      <select
                        value={selectedDemand}
                        onChange={(e) => setSelectedDemand(e.target.value)}
                        className="w-full py-1.5 pl-2 pr-6 text-[11px] font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-750 dark:text-slate-200 appearance-none focus:outline-none focus:border-emerald-500"
                      >
                        <option value="All">All Demand</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                        <option value="Stable">Stable</option>
                        <option value="Low">Low</option>
                      </select>
                      <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400 pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}

              {/* Clear filters bar */}
              {(selectedCategory !== 'All' || selectedRegion !== 'All' || selectedDemand !== 'All' || selectedQuantity !== 'All' || selectedUrgency !== 'All') && (
                <div className="px-4 pb-3 flex justify-end">
                  <button
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedRegion('All');
                      setSelectedDemand('All');
                      setSelectedQuantity('All');
                      setSelectedUrgency('All');
                    }}
                    className="text-[10px] font-semibold text-rose-500 hover:text-rose-600 uppercase tracking-wider flex items-center gap-1"
                  >
                    Clear Filters
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── CONTENT AREA ── */}
      <main className={`flex-1 pb-5 max-w-lg mx-auto w-full px-1.5 space-y-0.5 transition-all duration-300 ${activeTab === 'trends'
        ? 'pt-[calc(env(safe-area-inset-top,1rem)+6.5rem)]'
        : 'pt-[calc(env(safe-area-inset-top,1rem)+9.25rem)]'
      }`}>
        <AnimatePresence mode="wait">
          {activeTab === 'prices' && (
            <MarketIntelPricesTab marketData={marketData} filteredTrends={filteredTrends} isLoading={isLoading} />
          )}

          {activeTab === 'trends' && (
            <MarketIntelTrendsTab marketData={marketData} profile={profile} isLoading={isLoading} />
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
