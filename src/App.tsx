import React, { useState } from 'react';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';
import { Navbar } from './components/Navbar';
import { TimeSimulatorBar } from './components/TimeSimulatorBar';
import { SelfTestModal } from './components/SelfTestModal';
import { MarketplaceView } from './components/Marketplace/MarketplaceView';
import { WalletView } from './components/Wallet/WalletView';
import { MySessionsView } from './components/Sessions/MySessionsView';
import { MentorDeskView } from './components/Mentor/MentorDeskView';
import { Coins, Heart, Github, CheckCircle2 } from 'lucide-react';

const MainLayout: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<'marketplace' | 'wallet' | 'sessions' | 'mentor'>('marketplace');
  const [isSelfTestOpen, setIsSelfTestOpen] = useState(false);
  const { rollNumber } = useSkillSwap();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* Navbar with Demo Member Switcher and Roll Number */}
      <Navbar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        onOpenSelfTest={() => setIsSelfTestOpen(true)}
      />

      {/* Interactive Time Simulator Bar (Essential for 2-hour rule & mentor start-time testing) */}
      <TimeSimulatorBar />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {currentTab === 'marketplace' && (
          <MarketplaceView onNavigateToSessions={() => setCurrentTab('sessions')} />
        )}
        {currentTab === 'wallet' && <WalletView />}
        {currentTab === 'sessions' && <MySessionsView />}
        {currentTab === 'mentor' && <MentorDeskView />}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900">SkillSwap</span>
            <span>•</span>
            <span>Peer Skill Exchange & Time-Credit Platform</span>
            <span>•</span>
            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
              Roll No: {rollNumber}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSelfTestOpen(true)}
              className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-1"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Self-Test Checklist</span>
            </button>
            <span className="text-slate-300">|</span>
            <span>100% Client-Side LocalStorage Persistence</span>
          </div>
        </div>
      </footer>

      {/* Self-Test Verification Matrix Modal */}
      <SelfTestModal
        isOpen={isSelfTestOpen}
        onClose={() => setIsSelfTestOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SkillSwapProvider>
      <MainLayout />
    </SkillSwapProvider>
  );
}
