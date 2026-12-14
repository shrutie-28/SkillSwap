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
        <div className="md:col-span-2 bg-gradient-to-br from-indigo-900 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-bold tracking-wider text-indigo-300">
                Personal Time Credit Wallet
              </span>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
                Member: {currentUser.name}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-5xl sm:text-6xl font-black tracking-tight text-white">
                {currentUser.balance}
              </span>
              <span className="text-lg font-bold text-indigo-200">Time Credits</span>
            </div>
            <p className="text-xs text-indigo-200 mt-1">
              1 Time Credit = 1 Hour equivalent of peer exchange value
            </p>
          </div>

          {/* Ledger Verification Pill */}
          <div className="mt-6 pt-4 border-t border-indigo-700/60 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {isReconciled ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-xs font-semibold">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Ledger Reconciled: 10 Starting + ({sumOfLedger >= 0 ? `+${sumOfLedger}` : sumOfLedger}) = {currentUser.balance} Credits</span>
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-red-500/20 text-red-300 border border-red-400/30 text-xs font-semibold">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span>Ledger Discrepancy Detected!</span>
                </div>
              )}
            </div>

            <button
              onClick={() => exportLedgerCSV()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
              title="Download CSV audit ledger"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Quick Stats Panel */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4">
          <h3 className="text-xs uppercase font-bold tracking-wider text-slate-400">
            Account Summary
          </h3>

          <div className="space-y-3 divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between pt-2">
              <span className="text-slate-500">Initial Allocation</span>
              <span className="font-bold text-slate-800">10 Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 flex items-center gap-1">
                <ArrowDownLeft className="w-3.5 h-3.5 text-indigo-600" />
                Teaching Earnings
              </span>
              <span className="font-bold text-indigo-600">+{totalEarned} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 flex items-center gap-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-red-500" />
                Session Bookings
              </span>
              <span className="font-bold text-red-600">-{totalSpent} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Refunds Recovered
              </span>
              <span className="font-bold text-emerald-600">+{totalRefunded} Credits</span>
            </div>
            <div className="flex items-center justify-between pt-3">
              <span className="text-slate-500">Active Bookings</span>
              <span className="font-bold text-slate-900">{activeBookingsCount} / 3 max</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600">
            Credits are never lost or created. Every transaction is appended to the audit ledger.
          </div>
        </div>
      </div>

      {/* Transaction Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/50">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Credit Audit Ledger</h3>
              <p className="text-xs text-slate-500">Full immutable transaction history for this account</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              {userLedger.length} Transaction{userLedger.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={() => exportLedgerCSV()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition border border-indigo-200"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Download Ledger (.CSV)</span>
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
                <tr className="bg-slate-50 text-slate-600 font-bold border-b border-slate-200">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Reference / Session</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Credit Change</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {userLedger.map((entry) => {
                  const isBooking = entry.type === 'BOOKING';
                  const isRefund = entry.type === 'REFUND';
                  const isEarning = entry.type === 'EARNING';

                  return (
                    <tr key={entry.id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap font-mono">
                        {new Date(entry.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}{' '}
                        <span className="text-slate-400">
                          {new Date(entry.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isBooking ? 'bg-red-50 text-red-700 border border-red-200' :
                          isRefund ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          'bg-indigo-50 text-indigo-700 border border-indigo-200'
                        }`}>
                          {isBooking && <ArrowUpRight className="w-3 h-3 text-red-600" />}
                          {isRefund && <ArrowDownLeft className="w-3 h-3 text-emerald-600" />}
                          {isEarning && <Coins className="w-3 h-3 text-indigo-600" />}
                          {entry.type}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-mono text-indigo-600 font-bold text-[11px]">
                          {entry.sessionId}
                        </div>
                        <div className="font-semibold text-slate-800 truncate max-w-xs">
                          {entry.sessionTitle}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-600 max-w-md truncate">
                        {entry.description}
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <span className={`font-mono font-bold text-sm ${
                          entry.amount < 0 ? 'text-red-600' : 'text-emerald-600'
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
