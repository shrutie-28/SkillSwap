import React, { useState } from 'react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { 
  Coins, 
  RefreshCw, 
  Layers, 
  Calendar, 
  GraduationCap, 
  CheckCircle2, 
  Edit3, 
  Check, 
  ChevronDown,
  Sparkles,
  ShieldCheck,
  UserCheck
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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs transition-all">
      {/* Top Banner: Roll Number & System Verification Bar */}
      <div className="bg-slate-900 text-slate-200 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-brand-500/20 text-brand-300 border border-brand-500/30">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse"></span>
            Evaluation Build
          </div>
          <span className="text-slate-400 text-[11px] font-medium">Candidate Roll No:</span>
          {isEditingRoll ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={tempRoll}
                onChange={(e) => setTempRoll(e.target.value)}
                className="bg-slate-950 text-white font-mono px-2.5 py-0.5 rounded border border-brand-400 text-xs focus:outline-none focus:ring-1 focus:ring-brand-400 shadow-inner"
                autoFocus
              />
              <button 
                onClick={handleSaveRoll} 
                className="p-1 bg-emerald-600 hover:bg-emerald-500 rounded text-white active:scale-95 transition"
                title="Save Roll Number"
              >
                <Check className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <button 
              onClick={() => { setTempRoll(rollNumber); setIsEditingRoll(true); }}
              className="group inline-flex items-center gap-1.5 font-mono font-bold text-brand-300 bg-slate-800 hover:bg-slate-700/80 px-2.5 py-0.5 rounded-md border border-slate-700 hover:border-brand-500/50 transition-all duration-200 shadow-xs"
              title="Click to edit Roll Number"
            >
              <span className="tracking-wide">{rollNumber}</span>
              <Edit3 className="w-3 h-3 opacity-60 group-hover:opacity-100 group-hover:text-brand-300 transition" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSelfTest}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-3 py-1 rounded-full font-semibold text-[11px] transition-all duration-200 shadow-sm active:scale-95 hover:shadow-emerald-900/20"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-200" />
            <span>Verify 14 Evaluation Scenarios</span>
          </button>

          <button
            onClick={() => {
              if (window.confirm('Reset all demo data back to default initial state?')) {
                resetDemoData();
              }
            }}
            className="flex items-center gap-1 text-slate-400 hover:text-white transition-colors duration-150 text-[11px] px-2 py-0.5 rounded hover:bg-slate-800"
            title="Reset to initial state"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Tagline */}
          <div 
            onClick={() => setCurrentTab('marketplace')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-brand-500/25 group-hover:scale-105 transition-transform duration-300">
              <Coins className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-extrabold text-lg tracking-tight text-slate-900">SkillSwap</span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-brand-50 text-brand-700 rounded-full border border-brand-200/80">
                  Time-Credit
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden md:block">Peer-to-peer micro-learning exchange</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={() => setCurrentTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                currentTab === 'marketplace'
                  ? 'bg-brand-50 text-brand-700 shadow-2xs font-bold border border-brand-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Marketplace</span>
            </button>

            <button
              onClick={() => setCurrentTab('wallet')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                currentTab === 'wallet'
                  ? 'bg-brand-50 text-brand-700 shadow-2xs font-bold border border-brand-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Coins className="w-4 h-4" />
              <span>Wallet</span>
              <span className="px-1.5 py-0.5 text-xs font-mono font-bold rounded-md bg-brand-100 text-brand-900 border border-brand-200/70">
                {currentUser.balance}
              </span>
            </button>

            <button
              onClick={() => setCurrentTab('sessions')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 relative ${
                currentTab === 'sessions'
                  ? 'bg-brand-50 text-brand-700 shadow-2xs font-bold border border-brand-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>My Sessions</span>
              {activeBookingsCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs font-mono font-bold rounded-md bg-sky-100 text-sky-800 border border-sky-200">
                  {activeBookingsCount}/3
                </span>
              )}
            </button>

            <button
              onClick={() => setCurrentTab('mentor')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 relative ${
                currentTab === 'mentor'
                  ? 'bg-brand-50 text-brand-700 shadow-2xs font-bold border border-brand-200/60'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>Mentor Desk</span>
              {mentorPendingCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-amber-500 ring-4 ring-amber-200 animate-pulse"></span>
              )}
            </button>
          </nav>

          {/* Member Switcher (Dropdown with visual polish) */}
          <div className="flex items-center gap-2">
            <div className="relative group flex items-center gap-2.5 bg-slate-50 hover:bg-slate-100/90 p-1.5 pr-3 rounded-2xl border border-slate-200 transition-all duration-200 shadow-2xs">
              <div className="relative">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-8 h-8 rounded-xl object-cover ring-2 ring-brand-500/30 shadow-xs"
                />
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white"></span>
              </div>
              
              <div className="text-left hidden lg:block">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[11px] text-slate-500 font-mono font-medium">
                  {currentUser.balance} cr available
                </div>
              </div>

              {/* Selector */}
              <div className="relative flex items-center">
                <select
                  value={currentUser.id}
                  onChange={(e) => switchUser(e.target.value)}
                  className="appearance-none bg-transparent text-xs font-semibold text-slate-700 pr-5 pl-1 focus:outline-none cursor-pointer hover:text-slate-900"
                  title="Switch Demo Member"
                >
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.balance} cr)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none -ml-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
