import React, { useState } from 'react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { 
  Coins, 
  UserCheck, 
  RefreshCw, 
  Layers, 
  Calendar, 
  GraduationCap, 
  CheckCircle2, 
  Edit3, 
  Check, 
  Clock, 
  ShieldAlert,
  Flame
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'marketplace' | 'wallet' | 'sessions' | 'mentor';
  setCurrentTab: (tab: 'marketplace' | 'wallet' | 'sessions' | 'mentor') => void;
  onOpenSelfTest: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, onOpenSelfTest }) => {
  const { 
    currentUser, 
    users, 
    switchUser, 
    rollNumber, 
    setRollNumber, 
    resetDemoData, 
    getUserActiveBookingsCount,
    bookings
  } = useSkillSwap();

  const [isEditingRoll, setIsEditingRoll] = useState(false);
  const [tempRoll, setTempRoll] = useState(rollNumber);

  const activeBookingsCount = getUserActiveBookingsCount(currentUser.id);

  // Pending mentor sessions waiting for completion
  const mentorPendingCount = bookings.filter(
    b => b.mentorId === currentUser.id && b.status === 'Booked'
  ).length;

  const handleSaveRoll = () => {
    if (tempRoll.trim()) {
      setRollNumber(tempRoll.trim());
    }
    setIsEditingRoll(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      {/* Top Banner: Roll Number & System Notice */}
      <div className="bg-indigo-900 text-indigo-100 text-xs px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 border-b border-indigo-800">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
            OFFICIAL SUBMISSION
          </span>
          <span className="text-slate-300">Candidate Roll No:</span>
          {isEditingRoll ? (
            <div className="flex items-center gap-1">
              <input
                type="text"
                value={tempRoll}
                onChange={(e) => setTempRoll(e.target.value)}
                className="bg-indigo-950 text-white font-mono px-2 py-0.5 rounded border border-indigo-400 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-300"
                autoFocus
              />
              <button 
                onClick={handleSaveRoll} 
                className="p-1 bg-emerald-600 hover:bg-emerald-500 rounded text-white"
                title="Save Roll Number"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => { setTempRoll(rollNumber); setIsEditingRoll(true); }}
              className="group inline-flex items-center gap-1 font-mono font-bold text-white bg-indigo-800/80 hover:bg-indigo-700/80 px-2 py-0.5 rounded border border-indigo-700 transition"
              title="Click to edit Roll Number"
            >
              <span>{rollNumber}</span>
              <Edit3 className="w-3 h-3 opacity-60 group-hover:opacity-100" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSelfTest}
            className="flex items-center gap-1.5 bg-indigo-700 hover:bg-indigo-600 text-white px-2.5 py-0.5 rounded font-medium text-[11px] transition shadow-xs"
          >
            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
            <span>Verify 14 Evaluation Scenarios</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset all demo data back to default initial state?')) {
                resetDemoData();
              }
            }}
            className="flex items-center gap-1 text-slate-300 hover:text-white transition text-[11px]"
            title="Reset to initial state"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-lg tracking-tight text-slate-900">SkillSwap</span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-indigo-50 text-indigo-700 rounded-full border border-indigo-200">
                  Time-Credit
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block">Teach 1 hr • Learn 1 hr • Keep every credit honest</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setCurrentTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                currentTab === 'marketplace'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Marketplace</span>
            </button>

            <button
              onClick={() => setCurrentTab('wallet')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition ${
                currentTab === 'wallet'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>Wallet</span>
              <span className="px-1.5 py-0.5 text-xs font-bold rounded-md bg-indigo-100 text-indigo-800">
                {currentUser.balance}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('sessions')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition relative ${
                currentTab === 'sessions'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>My Sessions</span>
              {activeBookingsCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs font-bold rounded-md bg-blue-100 text-blue-800">
                  {activeBookingsCount}/3
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentTab('mentor')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition relative ${
                currentTab === 'mentor'
                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Mentor Desk</span>
              {mentorPendingCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              )}
            </button>
          </nav>

          {/* Member Switcher (Dropdown) */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 p-1.5 rounded-xl border border-slate-200 transition">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-lg object-cover border border-white shadow-xs"
              />
              <div className="hidden lg:block text-left pr-1">
                <div className="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1">
                  <span>{currentUser.name}</span>
                </div>
                <div className="text-[11px] text-slate-500 font-mono">
                  {currentUser.balance} credits
                </div>
              </div>

              {/* Selector */}
              <select
                value={currentUser.id}
                onChange={(e) => switchUser(e.target.value)}
                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-none cursor-pointer pl-1 pr-2"
                title="Switch Demo Member"
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    Switch to: {u.name} ({u.balance} cr)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
