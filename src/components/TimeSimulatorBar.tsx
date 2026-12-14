import React from 'react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { Clock, FastForward, RotateCcw, Info } from 'lucide-react';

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
    <div className={`border-b text-xs py-2 px-4 transition-colors ${
      isOffsetActive 
        ? 'bg-amber-50 border-amber-200 text-amber-900' 
        : 'bg-slate-100/80 border-slate-200 text-slate-700'
    }`}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Clock */}
        <div className="flex items-center gap-2">
          <Clock className={`w-4 h-4 ${isOffsetActive ? 'text-amber-600 animate-pulse' : 'text-slate-500'}`} />
          <span className="font-semibold">Simulated Clock:</span>
          <span className="font-mono bg-white px-2 py-0.5 rounded border border-slate-200 shadow-2xs font-bold">
            {currentTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}{' '}
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
          {isOffsetActive && (
            <span className="px-1.5 py-0.5 text-[10px] font-bold bg-amber-200 text-amber-900 rounded">
              +{Math.round(simulatedMinutesOffset / 60)}h {simulatedMinutesOffset % 60}m ahead
            </span>
          )}
        </div>

        {/* Right: Fast-forward triggers */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[11px] text-slate-500 hidden sm:inline flex items-center gap-1">
            <Info className="w-3.5 h-3.5" />
            Fast-forward for testing:
          </span>
          
          <button
            onClick={() => advanceSimulatedTime(1)}
            className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded font-medium shadow-2xs text-slate-700 hover:text-indigo-600 transition"
          >
            <FastForward className="w-3 h-3" />
            <span>+1 Hour</span>
          </button>

          <button
            onClick={() => advanceSimulatedTime(3)}
            className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded font-medium shadow-2xs text-slate-700 hover:text-indigo-600 transition"
          >
            <FastForward className="w-3 h-3" />
            <span>+3 Hours</span>
          </button>

          <button
            onClick={() => advanceSimulatedTime(24)}
            className="flex items-center gap-1 px-2 py-1 bg-white hover:bg-slate-50 border border-slate-300 rounded font-medium shadow-2xs text-slate-700 hover:text-indigo-600 transition"
          >
            <FastForward className="w-3 h-3" />
            <span>+1 Day</span>
          </button>

          {isOffsetActive && (
            <button
              onClick={resetSimulatedTime}
              className="flex items-center gap-1 px-2 py-1 bg-amber-200 hover:bg-amber-300 border border-amber-300 text-amber-900 rounded font-semibold transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset to Real Clock</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
