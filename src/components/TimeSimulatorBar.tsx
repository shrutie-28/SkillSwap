import React from 'react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Clock, FastForward, RotateCcw, Activity } from 'lucide-react';

export const TimeSimulatorBar: React.FC = () => {
  const { 
    getCurrentTime, 
    simulatedMinutesOffset, 
    advanceSimulatedTime, 
    resetSimulatedTime 
  } = useSkillSwap();

  const currentTime = getCurrentTime();
  const isOffsetActive = simulatedMinutesOffset !== 0;

  return (
    <div className={`border-b text-xs py-2 px-4 transition-all duration-300 ${
      isOffsetActive 
        ? 'bg-amber-500/10 border-amber-300 text-amber-950 backdrop-blur-xs' 
        : 'bg-slate-100/70 border-slate-200/90 text-slate-700'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Clock */}
        <div className="flex items-center gap-2.5">
          <div className={`flex items-center justify-center w-6 h-6 rounded-md ${
            isOffsetActive ? 'bg-amber-500 text-white shadow-xs' : 'bg-slate-200 text-slate-600'
          }`}>
            <Clock className={`w-3.5 h-3.5 ${isOffsetActive ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider">
              {isOffsetActive ? 'Simulated Time:' : 'System Clock:'}
            </span>
            <span className="font-mono bg-white px-2.5 py-0.5 rounded-md border border-slate-200/90 shadow-2xs font-bold text-slate-900 tracking-tight">
              {currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}{' '}
              <span className="text-brand-600 font-extrabold">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            </span>
          </div>
          {isOffsetActive && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold bg-amber-200/80 text-amber-900 border border-amber-300 rounded-full animate-pulse">
              <Activity className="w-3 h-3" />
              +{Math.floor(simulatedMinutesOffset / 60)}h {simulatedMinutesOffset % 60}m forward
            </span>
          )}
        </div>

        {/* Right: Fast-forward triggers */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] text-slate-500 hidden md:inline font-medium mr-1">
            Fast-forward simulator:
          </span>
          
          <button
            onClick={() => advanceSimulatedTime(1)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 active:scale-95 border border-slate-200 hover:border-slate-300 rounded-md font-semibold text-slate-700 hover:text-brand-600 transition-all duration-150 shadow-2xs text-[11px]"
            title="Fast forward simulated time by 1 hour"
          >
            <FastForward className="w-3 h-3 text-brand-500" />
            <span>+1 hr</span>
          </button>

          <button
            onClick={() => advanceSimulatedTime(3)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 active:scale-95 border border-slate-200 hover:border-slate-300 rounded-md font-semibold text-slate-700 hover:text-brand-600 transition-all duration-150 shadow-2xs text-[11px]"
            title="Fast forward simulated time by 3 hours (crosses 2h cancel boundary)"
          >
            <FastForward className="w-3 h-3 text-brand-500" />
            <span>+3 hrs</span>
          </button>

          <button
            onClick={() => advanceSimulatedTime(24)}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-slate-50 active:scale-95 border border-slate-200 hover:border-slate-300 rounded-md font-semibold text-slate-700 hover:text-brand-600 transition-all duration-150 shadow-2xs text-[11px]"
            title="Fast forward simulated time by 24 hours"
          >
            <FastForward className="w-3 h-3 text-brand-500" />
            <span>+1 day</span>
          </button>

          {isOffsetActive && (
            <button
              onClick={resetSimulatedTime}
              className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-md font-bold text-[11px] transition-all duration-150 shadow-xs ml-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Clock</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
