import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { NavTab } from '../../types/skillswap';
import { getMemberBalance, useSkillSwap } from '../../context/SkillSwapContext';
import { AstrolabeEmblem, GuillocheWatermark } from '../brand/AstrolabeEmblem';
import {
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck,
  ChevronDown,
  Coins,
  Compass,
  Home,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Wallet,
} from 'lucide-react';

interface HeaderShellProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export const HeaderShell: React.FC<HeaderShellProps> = ({
  activeTab,
  onSelectTab,
}) => {
  const {
    state,
    activeMember,
    activeBalance,
    setTheme,
    switchMember,
    resetDemo,
  } = useSkillSwap();

  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  // Refs for animated sliding indicator pill in the unified top navigation bar
  const topNavRef = useRef<HTMLElement>(null);
  const topTabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [topIndicator, setTopIndicator] = useState({ left: 0, width: 0, ready: false });

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const updateIndicators = () => {
    const activeTopEl = topTabRefs.current[activeTab];
    if (activeTopEl && topNavRef.current) {
      setTopIndicator({
        left: activeTopEl.offsetLeft,
        width: activeTopEl.offsetWidth,
        ready: true,
      });
    }
  };

  useLayoutEffect(() => {
    updateIndicators();
    const handleResize = () => updateIndicators();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [activeTab, activeBalance, state.offers.length, state.bookings.length]);

  // Live ticker metrics
  const creditsInCirculation = state.members.reduce(
    (sum, m) => sum + getMemberBalance(state.ledger, m.id),
    0
  );
  const activeOffersCount = state.offers.filter((o) =>
    o.slots.some((s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now())
  ).length;
  const verifiedCompletions = state.bookings.filter(
    (b) => b.status === 'Completed'
  ).length;

  // Live counts for unified navigation tabs
  const learnerActiveBookedCount = state.bookings.filter(
    (b) => b.learnerId === activeMember.id && b.status === 'Booked'
  ).length;
  const mentorPendingCount = state.bookings.filter(
    (b) => b.mentorId === activeMember.id && b.status === 'Booked'
  ).length;
  const ledgerCount = state.ledger.filter(
    (l) => l.memberId === activeMember.id
  ).length;

  const navTabs: Array<{
    id: NavTab;
    label: string;
    count?: number | string;
    icon: React.FC<{ className?: string }>;
  }> = [
    { id: 'landing', label: 'Home', icon: Home },
    { id: 'marketplace', label: 'Marketplace', count: state.offers.length, icon: Compass },
    { id: 'wallet', label: 'Credit Wallet', count: `${activeBalance} CR`, icon: Wallet },
    { id: 'sessions', label: 'My Sessions', count: learnerActiveBookedCount, icon: CalendarCheck },
    { id: 'mentor-desk', label: 'Mentor Desk', count: mentorPendingCount, icon: Briefcase },
    { id: 'leaderboard', label: 'Top Mentors', count: state.members.length, icon: Award },
  ];

  const isLanding = activeTab === 'landing';

  return (
    <header className="w-full sticky top-0 z-40">
      {/* Unified Sticky Top Navigation & Control Bar (Single Navbar Across Entire App) */}
      <div className="border-b border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F]">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-16 flex items-center justify-between gap-2">
          {/* Left: Brand Mark + Unified Navigation Tabs with Live Count Badges */}
          <div className="flex-1 flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => onSelectTab('landing')}
              className="group flex items-center gap-2 shrink-0 text-left active:scale-[0.98] transition-transform focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF]"
            >
              <AstrolabeEmblem
                size={30}
                className="shrink-0 transition-transform duration-300 group-hover:rotate-12"
              />
              <span className="font-serif font-bold text-base xl:text-lg tracking-tight text-[#18181B] dark:text-[#F4F1EA]">
                SkillSwap
              </span>
            </button>

            {/* Single Unified Desktop Navigation Bar */}
            <nav
              ref={topNavRef}
              aria-label="Primary Navigation"
              className="relative hidden lg:flex items-center gap-0.5 pl-2.5 border-l border-[#DCD7CC] dark:border-[#2A2E33] min-w-0 overflow-x-auto no-scrollbar"
            >
              {/* Animated GPU-composited Sliding Pill Indicator */}
              {topIndicator.ready && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1 bottom-1 border border-[#0B5D51]/50 dark:border-[#2DD4BF]/50 bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/12 transition-all duration-200 ease-out"
                  style={{
                    transform: `translate3d(${topIndicator.left}px, 0, 0)`,
                    width: `${topIndicator.width}px`,
                    left: 0,
                  }}
                />
              )}

              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={`top-${tab.id}`}
                    ref={(el) => {
                      topTabRefs.current[tab.id] = el;
                    }}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative z-10 inline-flex items-center gap-1 px-2 py-1.5 text-[11.5px] font-medium whitespace-nowrap shrink-0 active:scale-[0.98] transition-colors ${
                      isActive
                        ? 'text-[#0B5D51] dark:text-[#2DD4BF] font-semibold'
                        : 'text-[#57534E] dark:text-[#9CA3AF] hover:text-[#18181B] dark:hover:text-[#F4F1EA]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{tab.label}</span>
                    {tab.count !== undefined && (
                      <span
                        className={`serial-stamp px-1 py-0.5 text-[10px] font-bold leading-none ${
                          isActive
                            ? 'text-[#0B5D51] dark:text-[#2DD4BF] border-[#0B5D51]/40 dark:border-[#2DD4BF]/40'
                            : 'text-[#57534E] dark:text-[#9CA3AF]'
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Controls: Credential Switcher, Theme Toggle, Reset Demo */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Active Member Credential Switcher */}
            <div className="relative" ref={switcherRef}>
              <button
                type="button"
                onClick={() => setSwitcherOpen((prev) => !prev)}
                aria-expanded={switcherOpen}
                aria-haspopup="listbox"
                aria-label="Switch active university member credential"
                className="flex items-center gap-2 px-2 py-1.5 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] hover:border-[#0B5D51] dark:hover:border-[#2DD4BF] active:scale-[0.98] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF]"
              >
                <span className="w-6 h-6 flex items-center justify-center font-mono text-[11px] font-bold border border-[#0B5D51]/40 dark:border-[#2DD4BF]/40 bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10 text-[#0B5D51] dark:text-[#2DD4BF]">
                  {activeMember.monogram}
                </span>
                <div className="text-left hidden sm:block">
                  <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F1EA] leading-tight whitespace-nowrap">
                    {activeMember.name}
                  </div>
                </div>
                <span className="serial-stamp px-1.5 py-0.5 text-[11px] font-bold text-[#B45309] dark:text-[#F59E0B]">
                  {activeBalance} CR
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#57534E] dark:text-[#9CA3AF] transition-transform duration-200 ${
                    switcherOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {switcherOpen && (
                <div
                  role="listbox"
                  aria-label="University Student Credentials"
                  className="page-enter absolute right-0 mt-1.5 w-80 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] shadow-xl z-50"
                >
                  <div className="px-3 py-2 border-b border-[#DCD7CC] dark:border-[#2A2E33] flex items-center justify-between bg-[#F7F5F0] dark:bg-[#111315]">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#57534E] dark:text-[#9CA3AF]">
                      Active Member Credential Switcher
                    </span>
                    <span className="text-[10px] font-mono text-[#0B5D51] dark:text-[#2DD4BF]">
                      {ledgerCount} entries
                    </span>
                  </div>
                  <div className="divide-y divide-[#DCD7CC] dark:divide-[#2A2E33]">
                    {state.members.map((member) => {
                      const bal = getMemberBalance(state.ledger, member.id);
                      const isActive = member.id === activeMember.id;
                      return (
                        <button
                          key={member.id}
                          type="button"
                          role="option"
                          aria-selected={isActive}
                          onClick={() => {
                            switchMember(member.id);
                            setSwitcherOpen(false);
                          }}
                          className={`w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                            isActive
                              ? 'bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10'
                              : 'hover:bg-[#F7F5F0] dark:hover:bg-[#111315]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-7 h-7 shrink-0 flex items-center justify-center font-mono text-xs font-bold border ${
                                isActive
                                  ? 'border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315]'
                                  : 'border-[#DCD7CC] dark:border-[#2A2E33] text-[#18181B] dark:text-[#F4F1EA]'
                              }`}
                            >
                              {member.monogram}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-[#18181B] dark:text-[#F4F1EA] truncate">
                                {member.name}
                              </div>
                              <div className="text-[10px] font-mono text-[#57534E] dark:text-[#9CA3AF] truncate">
                                {member.department} · {member.year}
                              </div>
                            </div>
                          </div>
                          <span className="serial-stamp px-2 py-0.5 text-[11px] font-bold text-[#B45309] dark:text-[#F59E0B] shrink-0">
                            {bal} CR
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={() => setTheme(state.theme === 'light' ? 'dark' : 'light')}
              aria-label={
                state.theme === 'light'
                  ? 'Switch to Obsidian Horology dark mode'
                  : 'Switch to Archival Vellum light mode'
              }
              title={
                state.theme === 'light'
                  ? 'Obsidian Horology (Dark Mode)'
                  : 'Archival Vellum (Light Mode)'
              }
              className="group p-2 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] hover:border-[#0B5D51] dark:hover:border-[#2DD4BF] active:scale-[0.98] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF]"
            >
              {state.theme === 'light' ? (
                <Moon className="w-4 h-4 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4 text-[#F59E0B] transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
              )}
            </button>

            {/* Reset Demo Data Button */}
            <button
              type="button"
              onClick={resetDemo}
              title="Reset Demo Data"
              aria-label="Reset Demo Data"
              className="group inline-flex items-center gap-1.5 px-2.5 py-2 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-xs font-mono font-medium text-[#18181B] dark:text-[#F4F1EA] hover:border-[#B45309] dark:hover:border-[#F59E0B] hover:text-[#B45309] dark:hover:text-[#F59E0B] active:scale-[0.98] transition-colors focus:outline-none focus:ring-2 focus:ring-[#B45309] dark:focus:ring-[#F59E0B]"
            >
              <RotateCcw className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-rotate-90" aria-hidden="true" />
              <span className="hidden 2xl:inline">Reset Demo Data</span>
              <span className="2xl:hidden">Reset</span>
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Compact Single Nav Bar (< lg) */}
        <nav
          aria-label="Mobile Navigation"
          className="lg:hidden border-t border-[#DCD7CC] dark:border-[#2A2E33] px-4 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={`mob-${tab.id}`}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium border active:scale-[0.98] transition-colors ${
                  isActive
                    ? 'border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10 text-[#0B5D51] dark:text-[#2DD4BF] font-semibold'
                    : 'border-transparent text-[#57534E] dark:text-[#9CA3AF]'
                }`}
              >
                <Icon className="w-3 h-3" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span className="font-mono text-[10px] opacity-80">{tab.count}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Compact Workspace Credential & Ticker Strip (No Second Nav Bar!) */}
      {!isLanding && (
        <div className="relative overflow-hidden border-b border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F]">
          <GuillocheWatermark />
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#F7F5F0] dark:bg-[#111315]">
                <ShieldCheck
                  className="w-3.5 h-3.5 text-[#0B5D51] dark:text-[#2DD4BF]"
                  aria-hidden="true"
                />
                <span className="font-mono text-[11px] font-bold tracking-wider tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
                  Roll No: 2601070054
                </span>
              </div>
              <span className="text-xs text-[#57534E] dark:text-[#9CA3AF] hidden sm:inline">
                Reciprocal Peer Skill Exchange &amp; Time-Credit Clearinghouse
              </span>
            </div>

            <div className="flex items-center gap-4 text-[11px] font-mono tabular-nums">
              <span className="inline-flex items-center gap-1.5 text-[#57534E] dark:text-[#9CA3AF]">
                <Coins className="w-3 h-3 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
                <strong className="text-[#18181B] dark:text-[#F4F1EA]">{creditsInCirculation} CR</strong> circulating
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#57534E] dark:text-[#9CA3AF]">
                <BookOpen className="w-3 h-3 text-[#0B5D51] dark:text-[#2DD4BF]" aria-hidden="true" />
                <strong className="text-[#18181B] dark:text-[#F4F1EA]">{activeOffersCount}/{state.offers.length}</strong> open
              </span>
              <span className="hidden sm:inline-flex items-center gap-1.5 text-[#57534E] dark:text-[#9CA3AF]">
                <CalendarCheck className="w-3 h-3 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
                <strong className="text-[#18181B] dark:text-[#F4F1EA]">{verifiedCompletions}</strong> verified
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
