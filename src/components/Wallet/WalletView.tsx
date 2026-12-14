import React from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { 
  Coins, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Download, 
  CheckCircle2, 
  History, 
  ShieldCheck, 
  Clock, 
  AlertTriangle,
  FileSpreadsheet
} from 'lucide-react';

export const WalletView: React.FC = () => {
  const { 
    currentUser, 
    getUserLedger, 
    exportLedgerCSV, 
    getUserActiveBookingsCount 
  } = useSkillSwap();

  const userLedger = getUserLedger(currentUser.id);
  const activeBookingsCount = getUserActiveBookingsCount(currentUser.id);

  // Compute sum of ledger entries
  const sumOfLedger = userLedger.reduce((acc, entry) => acc + entry.amount, 0);
  const startingCredits = 10;
  const computedBalance = startingCredits + sumOfLedger;
  const isReconciled = computedBalance === currentUser.balance;

  // Breakdown metrics
  const totalSpent = Math.abs(userLedger.filter(e => e.type === 'BOOKING').reduce((acc, e) => acc + e.amount, 0));
  const totalEarned = userLedger.filter(e => e.type === 'EARNING').reduce((acc, e) => acc + e.amount, 0);
  const totalRefunded = userLedger.filter(e => e.type === 'REFUND').reduce((acc, e) => acc + e.amount, 0);

  return (
    <div className="space-y-6">
      {/* Wallet Balance Hero Header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Main Balance Card */}
        <div className="md:col-span-2 bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between border border-slate-800">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.18),transparent_50%)] pointer-events-none"></div>

          <div className="relative z-10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase font-bold tracking-wider text-brand-300">
                Personal Time Credit Wallet
              </span>
              <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-white/10 text-slate-200 border border-white/15 backdrop-blur-xs">
                Member: {currentUser.name}
              </span>
            </div>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-display text-5xl sm:text-6xl font-black tracking-tight text-white">
                {currentUser.balance}
              </span>
              <span className="text-lg font-bold text-brand-200">Time Credits</span>
            </div>
            <p className="text-xs text-slate-300 mt-1 max-w-md">
              1 Time Credit represents exactly 1 hour of peer-to-peer micro-tutoring.
            </p>
          </div>

          {/* Ledger Verification Pill */}
          <div className="relative z-10 mt-6 pt-4 border-t border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isReconciled ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 text-xs font-semibold backdrop-blur-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    Audit Proof: 10 + ({sumOfLedger >= 0 ? `+${sumOfLedger}` : sumOfLedger}) = <strong className="font-mono text-white">{currentUser.balance} Credits</strong> (Verified)
                  </span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-400/30 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                  <span>Audit Discrepancy Detected!</span>
                </div>
              )}
            </div>

            <button
              onClick={() => exportLedgerCSV()}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 text-white text-xs font-bold transition-all duration-150 border border-white/15"
              title="Download CSV audit ledger"
            >
              <Download className="w-3.5 h-3.5 text-brand-300" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs flex flex-col justify-between space-y-4">
          <h3 className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
            Account Summary
          </h3>

          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-500 font-medium">Initial Grant</span>
              <span className="font-mono font-bold text-slate-800">10 Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <ArrowDownLeft className="w-3.5 h-3.5 text-brand-600" />
                Teaching Earnings
              </span>
              <span className="font-mono font-bold text-brand-600">+{totalEarned} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <ArrowUpRight className="w-3.5 h-3.5 text-rose-500" />
                Session Bookings
              </span>
              <span className="font-mono font-bold text-rose-600">-{totalSpent} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Refunds Recovered
              </span>
              <span className="font-mono font-bold text-emerald-600">+{totalRefunded} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 font-medium">Active Bookings</span>
              <span className="font-mono font-bold text-slate-900">{activeBookingsCount} / 3 max</span>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 leading-relaxed font-medium">
            Credits cannot be minted out of thin air. Every transaction is immutably logged to the ledger.
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand-50 border border-brand-200/60 flex items-center justify-center text-brand-600">
              <History className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-slate-900 text-sm">Credit Audit Ledger</h3>
              <p className="text-xs text-slate-500">Immutable transaction log for candidate roll audit</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-mono font-medium text-slate-500 bg-white px-2.5 py-1 rounded-lg border border-slate-200">
              {userLedger.length} record{userLedger.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={() => exportLedgerCSV()}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-50 hover:bg-brand-100 active:scale-95 text-brand-700 text-xs font-bold transition-all duration-150 border border-brand-200/80 shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Download (.CSV)</span>
            </button>
          </div>
        </div>

        {userLedger.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Coins className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">No Transactions Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You haven't spent or earned credits yet. Your starting 10 credits are waiting in your wallet!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 text-slate-500 uppercase tracking-wider font-bold border-b border-slate-200/80 text-[10px]">
                  <th className="py-3.5 px-4 font-mono">Date & Time</th>
                  <th className="py-3.5 px-4">Event Type</th>
                  <th className="py-3.5 px-4">Reference / Session</th>
                  <th className="py-3.5 px-4">Audit Description</th>
                  <th className="py-3.5 px-4 text-right font-mono">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userLedger.map((entry) => {
                  const isBooking = entry.type === 'BOOKING';
                  const isRefund = entry.type === 'REFUND';
                  const isEarning = entry.type === 'EARNING';

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors duration-150">
                      <td className="py-3.5 px-4 text-slate-600 whitespace-nowrap font-mono text-[11px]">
                        {new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}{' '}
                        <span className="text-slate-400">
                          {new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                          isBooking ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          isRefund ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          'bg-brand-50 text-brand-700 border border-brand-200'
                        }`}>
                          {isBooking && <ArrowUpRight className="w-3 h-3 text-rose-600" />}
                          {isRefund && <ArrowDownLeft className="w-3 h-3 text-emerald-600" />}
                          {isEarning && <Coins className="w-3 h-3 text-brand-600" />}
                          {entry.type}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-brand-600 font-bold text-[11px]">
                          {entry.sessionId}
                        </div>
                        <div className="font-semibold text-slate-800 truncate max-w-xs text-xs">
                          {entry.sessionTitle}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-slate-600 max-w-md truncate text-xs">
                        {entry.description}
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <span className={`font-mono font-bold text-xs px-2 py-0.5 rounded-md ${
                          entry.amount < 0 ? 'text-rose-700 bg-rose-50' : 'text-emerald-700 bg-emerald-50'
                        }`}>
                          {entry.amount > 0 ? `+${entry.amount}` : entry.amount} Credits
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
