import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft, ChevronDown, CheckCircle2, ShieldCheck,
  Smartphone as PhoneIcon, Loader2, X, Copy, Check
} from 'lucide-react';
import { useAuthStore } from '@klinflow/core/stores/authStore';
import { walletService } from '@klinflow/core';
import { toast } from 'sonner';

interface Method {
  id: string;
  name: string;
  icon: typeof PhoneIcon;
  description: string;
}

const METHODS: Method[] = [
  { id: 'mpesa', name: 'M-Pesa', icon: PhoneIcon, description: 'Instant withdrawal' },
  { id: 'airtel', name: 'Airtel Money', icon: PhoneIcon, description: 'Airtel mobile money' },
];

const COLLECTING_ORBS = [
  { x: -135, y: -60, size: 10, color: 'bg-emerald-400', delay: 0 },
  { x: 140, y: -50, size: 12, color: 'bg-lime-400', delay: 0.03 },
  { x: -120, y: 85, size: 14, color: 'bg-emerald-500', delay: 0.05 },
  { x: 125, y: 95, size: 10, color: 'bg-teal-400', delay: 0.02 },
  { x: -65, y: 140, size: 11, color: 'bg-emerald-400', delay: 0.06 },
  { x: 70, y: 135, size: 13, color: 'bg-emerald-500', delay: 0.04 },
  { x: 0, y: 165, size: 12, color: 'bg-lime-500', delay: 0.07 },
  { x: -155, y: 20, size: 9, color: 'bg-teal-300', delay: 0.05 },
  { x: 155, y: 25, size: 9, color: 'bg-emerald-300', delay: 0.01 },
];

const CONFETTI_PIECES = [
  { x: -145, y: -22, rot: -35, color: 'bg-emerald-400', w: 8, h: 4, delay: 0.36 },
  { x: -115, y: -42, rot: 45, color: 'bg-amber-400', w: 6, h: 6, delay: 0.38 },
  { x: -85, y: -15, rot: -20, color: 'bg-sky-400', w: 9, h: 4, delay: 0.40 },
  { x: -55, y: -48, rot: 70, color: 'bg-lime-400', w: 7, h: 4, delay: 0.35 },
  { x: -30, y: -28, rot: -55, color: 'bg-rose-400', w: 6, h: 6, delay: 0.42 },
  { x: 28, y: -32, rot: 30, color: 'bg-violet-400', w: 8, h: 4, delay: 0.39 },
  { x: 58, y: -46, rot: -65, color: 'bg-emerald-500', w: 6, h: 6, delay: 0.36 },
  { x: 90, y: -18, rot: 50, color: 'bg-amber-400', w: 9, h: 4, delay: 0.41 },
  { x: 120, y: -40, rot: -40, color: 'bg-sky-400', w: 7, h: 4, delay: 0.37 },
  { x: 148, y: -20, rot: 25, color: 'bg-lime-400', w: 6, h: 6, delay: 0.43 },
  { x: -130, y: 18, rot: 60, color: 'bg-violet-400', w: 7, h: 4, delay: 0.44 },
  { x: -95, y: 32, rot: -45, color: 'bg-emerald-300', w: 6, h: 6, delay: 0.40 },
  { x: -65, y: 10, rot: 20, color: 'bg-amber-300', w: 8, h: 4, delay: 0.38 },
  { x: 65, y: 14, rot: -30, color: 'bg-rose-400', w: 8, h: 4, delay: 0.39 },
  { x: 100, y: 34, rot: 55, color: 'bg-teal-400', w: 6, h: 6, delay: 0.42 },
  { x: 135, y: 16, rot: -50, color: 'bg-amber-400', w: 7, h: 4, delay: 0.45 },
];

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialBalance?: number;
  onSuccess?: () => void;
}

export default function WithdrawModal({
  isOpen,
  onClose,
  initialBalance = 0,
  onSuccess,
}: WithdrawModalProps) {
  const { profile, userId, withdrawRewards } = useAuthStore();
  const [view, setView] = useState<'form' | 'method' | 'success'>('form');
  const [method, setMethod] = useState<Method>(METHODS[0]!);
  const [cashBalance, setCashBalance] = useState(initialBalance);
  const [amount, setAmount] = useState<number | ''>('');
  const [details, setDetails] = useState(profile?.phone || '');
  const [loading, setLoading] = useState(false);
  const [txRef, setTxRef] = useState('');
  const [txTimestamp, setTxTimestamp] = useState('');
  const [copiedRef, setCopiedRef] = useState(false);

  useEffect(() => {
    setCashBalance(initialBalance);
  }, [initialBalance]);

  useEffect(() => {
    if (!isOpen) return;
    setView('form');
    setAmount('');
    setDetails(profile?.phone || '');

    if (userId) {
      walletService.getWalletDetails(userId).then((data: any) => {
        if (data && typeof data.cash_balance === 'number') {
          setCashBalance(data.cash_balance);
        }
      });
    }
  }, [isOpen, userId, profile?.phone]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleConfirm = async () => {
    if (typeof amount !== 'number' || amount < 100) {
      toast.error('Minimum withdrawal is KSh 100');
      return;
    }
    if (amount > cashBalance) {
      toast.error('Insufficient balance');
      return;
    }
    if (!details) {
      toast.error('Please provide account details');
      return;
    }

    setLoading(true);
    try {
      await withdrawRewards(Number(amount), method.name, details);
      const generatedRef = `KF-WD-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const now = new Date();
      const formattedTime =
        now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }) +
        ' • ' +
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setTxRef(generatedRef);
      setTxTimestamp(formattedTime);
      setCashBalance((prev) => Math.max(0, prev - Number(amount)));
      setView('success');
      toast.success('Withdrawal Request Sent!');
      onSuccess?.();
    } catch (err: any) {
      toast.error(err.message || 'Withdrawal failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div
      onClick={onClose}
      className="fixed inset-0 z-[110] flex items-end justify-center bg-slate-900/65 backdrop-blur-sm animate-in fade-in duration-150"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg min-h-[82dvh] max-h-[92dvh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-[2rem] shadow-2xl border-t border-x border-slate-100 dark:border-slate-800 pb-[calc(env(safe-area-inset-bottom,16px)+1.25rem)] animate-in slide-in-from-bottom duration-200 flex flex-col"
      >
        {view === 'form' && (
          <div className="p-5 space-y-4 flex-1 flex flex-col">
            {/* Drag Handle & Modal Header */}
            <div className="space-y-3">
              <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700 mx-auto" />
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                  Withdraw Funds
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors active:scale-95"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Balance Hero Card */}
            <div className="rounded-2xl bg-gradient-to-br from-[#1178ab] via-[#0d6491] to-[#085078] p-5 text-white relative overflow-hidden shadow-lg border border-sky-400/20">
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full bg-white/10 blur-xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-28 h-28 rounded-full bg-emerald-400/15 blur-xl pointer-events-none" />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold text-white/75 uppercase tracking-widest mb-1.5">
                    Available Balance
                  </p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-base font-bold text-white/90">KSh</span>
                    <span className="text-3xl font-extrabold leading-none tabular-nums tracking-tight">
                      {cashBalance.toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white uppercase tracking-wider bg-white/15 backdrop-blur-sm px-2.5 py-1 rounded-full border border-white/20 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  Klin Wallet
                </div>
              </div>
            </div>

            {/* Form Body */}
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              {/* Withdraw To Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 px-0.5 block">
                  Withdraw To
                </label>
                <button
                  type="button"
                  onClick={() => setView('method')}
                  className="w-full bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 rounded-xl p-2.5 flex items-center justify-between gap-3 transition-all active:scale-[0.99] text-left"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        method.id === 'mpesa'
                          ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400'
                          : 'bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400'
                      }`}
                    >
                      <method.icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight truncate">
                          {method.name}
                        </p>
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            method.id === 'mpesa' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                      </div>
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-tight mt-0.5 truncate">
                        {method.description}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#085078] dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 px-2.5 py-1.5 rounded-lg shrink-0">
                    Change
                    <ChevronDown className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>

              {/* Amount Input */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-0.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Amount to Withdraw
                  </label>
                  <span className="text-[11px] font-semibold text-slate-400">Min. KSh 100</span>
                </div>

                <div className="relative flex items-center">
                  <span className="absolute left-3.5 font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                    KSh
                  </span>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={amount}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAmount(val === '' ? '' : Number(val));
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-lg font-bold text-slate-900 dark:text-white outline-none focus:border-emerald-600 transition-colors placeholder:text-slate-300 tabular-nums"
                    placeholder="0"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {[100, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset)}
                      className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border transition-all active:scale-95 ${
                        Number(amount) === preset
                          ? 'bg-emerald-950 text-white border-emerald-950'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200/80 dark:border-slate-700'
                      }`}
                    >
                      KSh {preset.toLocaleString()}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setAmount(cashBalance)}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-bold border transition-all active:scale-95 ${
                      cashBalance > 0 && Number(amount) === cashBalance
                        ? 'bg-emerald-950 text-white border-emerald-950'
                        : 'bg-white dark:bg-slate-800 text-emerald-700 dark:text-emerald-400 border-slate-200/80 dark:border-slate-700'
                    }`}
                  >
                    Max
                  </button>
                </div>
              </div>

              {/* Phone Number Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 px-0.5 block">
                  {method.name} Phone Number
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-slate-400">
                    <PhoneIcon className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 rounded-xl py-2.5 pl-10 pr-4 text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-emerald-600 transition-colors placeholder:text-slate-400"
                    placeholder="07XXXXXXXX"
                  />
                </div>
              </div>

              {/* Live Settlement Summary */}
              <div className="bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 border border-slate-200/80 dark:border-slate-700/70 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Destination</span>
                  <span className="font-bold text-slate-800 dark:text-white truncate max-w-[180px]">
                    {method.name} {details ? `· ${details}` : ''}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 font-medium">Transfer Fee</span>
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">Free (KSh 0)</span>
                </div>
                <div className="h-px bg-slate-200/70 dark:bg-slate-700/60" />
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-700 dark:text-slate-300">You&apos;ll Receive</span>
                  <span className="text-sm font-extrabold text-slate-900 dark:text-white tabular-nums">
                    KSh{' '}
                    {Number(amount || 0).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={loading || amount === '' || Number(amount) < 100 || Number(amount) > cashBalance}
                className="w-full py-3.5 bg-emerald-950 hover:bg-emerald-900 text-white rounded-xl font-bold text-sm shadow-sm active:scale-[0.98] transition-all disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm & Withdraw'}
              </button>

              <p className="text-[11px] text-center text-slate-400 dark:text-slate-500 font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                Instant dispatch upon approval · Secured by Klinflow
              </p>
            </div>
          </div>
        )}

        {view === 'method' && (
          <div className="p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setView('form')}
                  className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white leading-tight">
                    Select Method
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Choose where to receive your funds
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {METHODS.map((m) => {
                const isSelected = method.id === m.id;
                const isMpesa = m.id === 'mpesa';
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setMethod(m);
                      setView('form');
                    }}
                    className={`w-full p-3.5 rounded-2xl border flex items-center justify-between gap-3 transition-all active:scale-[0.99] text-left ${
                      isSelected
                        ? 'bg-emerald-50/60 dark:bg-emerald-950/30 border-emerald-600/60 dark:border-emerald-500/50'
                        : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-700/60 hover:bg-slate-100/70 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          isMpesa
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                        }`}
                      >
                        <m.icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                          {m.name}
                        </p>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                          {m.description}
                        </p>
                      </div>
                    </div>

                    {isSelected ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <span className="w-5 h-5 rounded-full border-2 border-slate-300 dark:border-slate-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {view === 'success' && (
          <div className="p-5 flex-1 flex flex-col relative overflow-hidden">
            {/* Drag Handle & Subtle Close */}
            <div className="relative z-20 flex items-center justify-center mb-4">
              <div className="w-10 h-1 rounded-full bg-slate-200 dark:bg-slate-700" />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="absolute right-0 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center justify-center text-slate-500 dark:text-slate-400 transition-colors active:scale-95"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Fintech Hero: Converging Green + Confetti Burst + Animated Check + Amount */}
            <div className="text-center pt-32 pb-5 relative">
              <div className="relative w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                {/* Green orbs collecting from across the screen into the badge */}
                {COLLECTING_ORBS.map((orb, idx) => (
                  <motion.span
                    key={`orb-${idx}`}
                    initial={{ x: orb.x, y: orb.y, scale: 1.2, opacity: 0.95 }}
                    animate={{ x: 0, y: 0, scale: 0.15, opacity: 0 }}
                    transition={{
                      duration: 0.48,
                      delay: orb.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ width: orb.size, height: orb.size }}
                    className={`absolute rounded-full ${orb.color} shadow-[0_0_12px_rgba(16,185,129,0.75)] pointer-events-none`}
                  />
                ))}

                {/* Confetti burst all over the top once green collects */}
                {CONFETTI_PIECES.map((c, idx) => (
                  <motion.span
                    key={`confetti-${idx}`}
                    initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 0 }}
                    animate={{
                      x: c.x,
                      y: [0, c.y - 14, c.y],
                      scale: [0, 1.15, 1],
                      rotate: c.rot * 2.5,
                      opacity: [0, 1, 0.9],
                    }}
                    transition={{
                      duration: 0.9,
                      delay: c.delay,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    style={{ width: c.w, height: c.h }}
                    className={`absolute rounded-full ${c.color} pointer-events-none z-10`}
                  />
                ))}

                {/* Expanding emerald pulse ring */}
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.5, 1.75], opacity: [0.65, 0] }}
                  transition={{ duration: 0.85, delay: 0.34, ease: 'easeOut' }}
                  className="absolute inset-0 rounded-full border-2 border-emerald-400 pointer-events-none"
                />

                {/* Halo + Solid Check Circle */}
                <motion.div
                  initial={{ scale: 0.35, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 18, delay: 0.28 }}
                  className="w-16 h-16 rounded-full bg-emerald-500/12 dark:bg-emerald-500/15 flex items-center justify-center relative z-10"
                >
                  <div className="w-11 h-11 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/35">
                    <svg viewBox="0 0 24 24" className="w-6 h-6 text-white" fill="none" aria-hidden="true">
                      <motion.path
                        d="M5 12.5l4.5 4.5L19 7.5"
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.35, delay: 0.42, ease: 'easeOut' }}
                      />
                    </svg>
                  </div>
                </motion.div>
              </div>

              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.38 }}
                className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 mb-1.5"
              >
                Withdrawal Initiated
              </motion.p>

              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.35, delay: 0.44 }}
                className="flex items-baseline justify-center gap-1.5 text-slate-900 dark:text-white"
              >
                <span className="text-lg font-bold text-slate-400 dark:text-slate-500">KSh</span>
                <span className="text-[34px] font-bold tracking-tight leading-none tabular-nums">
                  {Number(amount).toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.5 }}
                className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-2.5"
              >
                Sent to <span className="font-semibold text-slate-800 dark:text-slate-200">{method.name}</span> ({details})
              </motion.p>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.55 }}
                className="text-[11px] text-slate-400 dark:text-slate-500 font-medium mt-1"
              >
                {txTimestamp || 'Just now'}
              </motion.p>
            </div>

            {/* Clean 3-Row Receipt Card (High-signal only, no redundant fields) */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.58 }}
              className="rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-700/60 px-4 divide-y divide-slate-200/60 dark:divide-slate-700/50 text-xs"
            >
              <div className="py-3.5 flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Status</span>
                <span className="inline-flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Dispatched
                </span>
              </div>

              <div className="py-3.5 flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400 font-medium">New Balance</span>
                <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                  KSh{' '}
                  {cashBalance.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              <div className="py-3.5 flex justify-between items-center">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Reference</span>
                <button
                  type="button"
                  onClick={() => {
                    const refText = txRef || 'KF-WD-PENDING';
                    navigator.clipboard?.writeText(refText);
                    setCopiedRef(true);
                    toast.success('Reference copied');
                    setTimeout(() => setCopiedRef(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-slate-800 dark:text-slate-100 hover:text-emerald-600 dark:hover:text-emerald-400 tracking-wider uppercase active:scale-95 transition-all"
                >
                  {txRef || 'KF-WD-PENDING'}
                  {copiedRef ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
              </div>
            </motion.div>

            {/* Pinned Primary Action */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.64 }}
              className="mt-auto pt-5"
            >
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 py-3.5 rounded-2xl font-bold text-sm shadow-sm active:scale-[0.98] transition-all"
              >
                Done
              </button>
            </motion.div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}

