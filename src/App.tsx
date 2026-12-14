import React, { useState } from 'react';
import { NavTab, SkillCategory } from './types/skillswap';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';
import { Ambient3DBackground } from './components/brand/Ambient3DBackground';
import { HeaderShell } from './components/layout/HeaderShell';
import { FeedbackToast } from './components/ui/ArchivalBadges';
import { LandingPage } from './components/views/LandingPage';
import { MarketplaceView } from './components/views/MarketplaceView';
import { CreditWalletView } from './components/views/CreditWalletView';
import { MySessionsView } from './components/views/MySessionsView';
import { MentorDeskView } from './components/views/MentorDeskView';
import { LeaderboardView } from './components/views/LeaderboardView';

const SkillSwapAppInner: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('landing');
  const [categoryFilter, setCategoryFilter] = useState<'All' | SkillCategory>('All');
  const { state, clearNotice } = useSkillSwap();

  const navigateToTab = (tab: NavTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategoryFromLanding = (category: SkillCategory) => {
    setCategoryFilter(category);
    setActiveTab('marketplace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-dvh flex flex-col bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA]">
      {/* Global 3D Ambient Depth Layer */}
      <Ambient3DBackground variant={activeTab === 'landing' ? 'hero' : 'workspace'} />

      <HeaderShell activeTab={activeTab} onSelectTab={navigateToTab} />

      {activeTab === 'landing' ? (
        <main key="view-landing" className="page-enter relative z-10 flex-1 w-full">
          <LandingPage
            onEnterMarketplace={() => {
              setCategoryFilter('All');
              navigateToTab('marketplace');
            }}
            onOpenMentorDesk={() => navigateToTab('mentor-desk')}
            onOpenWallet={() => navigateToTab('wallet')}
            onOpenLeaderboard={() => navigateToTab('leaderboard')}
            onSelectCategory={handleSelectCategoryFromLanding}
          />
        </main>
      ) : (
        <main
          key={`view-${activeTab}`}
          className="page-enter relative z-10 flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-7"
        >
          {activeTab === 'marketplace' && (
            <MarketplaceView
              categoryFilter={categoryFilter}
              onCategoryFilterChange={setCategoryFilter}
            />
          )}
          {activeTab === 'wallet' && <CreditWalletView />}
          {activeTab === 'sessions' && <MySessionsView />}
          {activeTab === 'mentor-desk' && <MentorDeskView />}
          {activeTab === 'leaderboard' && <LeaderboardView />}
        </main>
      )}

      <footer className="relative z-10 border-t border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
          <span>SkillSwap Clearinghouse · Archival Vellum &amp; Obsidian Horology Edition</span>
          <span>Credential Verified · Roll No: 2601070054 · LocalStorage Ledger Active</span>
        </div>
      </footer>

      <FeedbackToast notice={state.lastNotice} onDismiss={clearNotice} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <SkillSwapProvider>
      <SkillSwapAppInner />
    </SkillSwapProvider>
  );
};

export default App;
