import React, { useMemo } from 'react';
import { SkillCategory } from '../../types/skillswap';
import {
  getMemberAccounting,
  getMemberBalance,
  getMemberLedger,
  useSkillSwap,
} from '../../context/SkillSwapContext';
import { AstrolabeEmblem, GuillocheWatermark } from '../brand/AstrolabeEmblem';
import { GyroscopeAstrolabe3D } from '../brand/Ambient3DBackground';
import { SerialStamp } from '../ui/ArchivalBadges';
import { SpotlightCard, Tilt3DCard } from '../ui/Tilt3DCard';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Code2,
  Coins,
  Compass,
  GraduationCap,
  Landmark,
  Languages,
  Music,
  Palette,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';

interface LandingPageProps {
  onEnterMarketplace: () => void;
  onOpenMentorDesk: () => void;
  onOpenWallet: () => void;
  onOpenLeaderboard: () => void;
  onSelectCategory: (category: SkillCategory) => void;
}

const CATEGORY_META: Array<{
  category: SkillCategory;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}> = [
  {
    category: 'Programming',
    subtitle: 'TypeScript, Graphs, Python & Systems',
    icon: Code2,
  },
  {
    category: 'Design',
    subtitle: 'Design Tokens, Typography & Print Grids',
    icon: Palette,
  },
  {
    category: 'Music',
    subtitle: 'Jazz Voicings & Classical Vocals',
    icon: Music,
  },
  {
    category: 'Languages',
    subtitle: 'Spanish Labs & Japanese Pitch Accent',
    icon: Languages,
  },
  {
    category: 'Academics',
    subtitle: 'Linear Algebra & Organic Synthesis',
    icon: GraduationCap,
  },
  {
    category: 'Career',
    subtitle: 'Quant Cases & Technical Portfolios',
    icon: Briefcase,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterMarketplace,
  onOpenMentorDesk,
  onOpenWallet,
  onOpenLeaderboard,
  onSelectCategory,
}) => {
  const { state, activeMember, activeBalance } = useSkillSwap();

  const nowMs = Date.now();

  const creditsInCirculation = useMemo(
    () =>
      state.members.reduce(
        (sum, m) => sum + getMemberBalance(state.ledger, m.id),
        0
      ),
    [state.members, state.ledger]
  );

  const openOffersCount = useMemo(
    () =>
      state.offers.filter((o) =>
        o.slots.some((s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs)
      ).length,
    [state.offers, nowMs]
  );

  const accounting = getMemberAccounting(state.ledger, activeMember.id);
  const recentLedger = getMemberLedger(state.ledger, activeMember.id).slice(0, 3);

  const featuredMentors = useMemo(() => {
    return state.members
      .map((member) => {
        const completedTaught = state.bookings.filter(
          (b) => b.mentorId === member.id && b.status === 'Completed'
        ).length;
        const creditsEarned = state.ledger
          .filter((l) => l.memberId === member.id && l.type === 'Earning')
          .reduce((sum, l) => sum + l.amount, 0);
        const memberOffers = state.offers.filter((o) => o.mentorId === member.id);
        const allRatings = memberOffers.flatMap((o) => o.ratings);
        const avgRating =
          allRatings.length > 0
            ? allRatings.reduce((s, r) => s + r, 0) / allRatings.length
            : 0;
        return {
          member,
          completedTaught,
          creditsEarned,
          avgRating,
          offerCount: memberOffers.length,
        };
      })
      .sort(
        (a, b) =>
          b.completedTaught - a.completedTaught ||
          b.creditsEarned - a.creditsEarned ||
          b.avgRating - a.avgRating
      )
      .slice(0, 4);
  }, [state.members, state.bookings, state.ledger, state.offers]);

  return (
    <div className="w-full">
      {/* 1. FULL-VIEWPORT HERO SECTION (ABOVE THE FOLD) */}
      <section className="relative overflow-hidden border-b border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9]/95 dark:bg-[#191C1F]/95 min-h-[calc(100dvh-4rem)] flex items-center">
        <GuillocheWatermark />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6 stagger-item">
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#F7F5F0] dark:bg-[#111315] shadow-sm">
                  <ShieldCheck
                    className="w-4 h-4 text-[#0B5D51] dark:text-[#2DD4BF]"
                    aria-hidden="true"
                  />
                  <span className="font-mono text-xs font-bold tracking-wider uppercase tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
                    Student Roll No: 2601070054
                  </span>
                </div>

                <span className="serial-stamp px-2.5 py-1 text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                  ARCHIVAL CLEARINGHOUSE · 1H = 1CR
                </span>
              </div>

              <h1 className="font-serif text-4xl sm:text-5xl xl:text-[3.5rem] font-bold tracking-tight leading-[1.08] text-[#18181B] dark:text-[#F4F1EA]">
                Teach What You Know. Learn What You Need.{' '}
                <span className="text-[#0B5D51] dark:text-[#2DD4BF]">
                  Paid in Pure Time.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#57534E] dark:text-[#9CA3AF] max-w-2xl leading-relaxed">
                SkillSwap is a reciprocal peer skill-exchange clearinghouse for university
                students. Every 1-hour session settles in transparent, double-entry time
                credits—with clash-free slot enforcement, a fair 2-hour cancellation rule,
                and zero currency fees.
              </p>

              {/* Primary CTA Buttons with Shimmer Sweep & Press Feedback */}
              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onEnterMarketplace}
                  className="btn-shimmer inline-flex items-center gap-2.5 px-6 py-3.5 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315] text-sm font-mono font-bold uppercase tracking-wider shadow-[0_10px_28px_-8px_rgba(11,93,81,0.45)] dark:shadow-[0_10px_28px_-8px_rgba(45,212,191,0.35)] focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF]"
                >
                  <span>Enter Skill Marketplace →</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenMentorDesk}
                  className="btn-shimmer inline-flex items-center gap-2 px-6 py-3.5 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] hover:border-[#B45309] dark:hover:border-[#F59E0B] hover:text-[#B45309] dark:hover:text-[#F59E0B] text-sm font-mono font-bold uppercase tracking-wider focus:outline-none focus:ring-2 focus:ring-[#B45309]"
                >
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                  <span>Open Mentor Desk</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-mono text-[#57534E] dark:text-[#9CA3AF]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
                  10 Starting Credits
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
                  Max 3 Active Bookings Guard
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
                  CSV Ledger Audit
                </span>
              </div>
            </div>

            {/* Right Column: Gyroscope Rings + Interactive 3D Tilt Holographic Specimen Pass */}
            <div className="lg:col-span-5 relative flex items-center justify-center">
              <GyroscopeAstrolabe3D className="absolute -inset-8 flex items-center justify-center z-0" />

              <Tilt3DCard
                maxTilt={10}
                className="relative z-10 w-full border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] shadow-[0_24px_60px_-15px_rgba(11,93,81,0.22)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.75)] p-5 sm:p-6 space-y-5 hover:border-[#0B5D51]/60 dark:hover:border-[#2DD4BF]/60 transition-colors"
              >
                {/* Pass Header with Multi-Plane Z-Space Pop */}
                <div className="preserve-3d flex items-start justify-between gap-3 pb-4 border-b border-[#DCD7CC] dark:border-[#2A2E33]">
                  <div className="preserve-3d flex items-center gap-3">
                    <div className="z-pop-lg shrink-0">
                      <AstrolabeEmblem size={48} />
                    </div>
                    <div className="z-pop-md">
                      <div className="text-[10px] font-mono uppercase tracking-widest text-[#B45309] dark:text-[#F59E0B]">
                        Time-Credit Specimen Pass
                      </div>
                      <div className="font-serif text-lg font-bold text-[#18181B] dark:text-[#F4F1EA]">
                        {activeMember.name}
                      </div>
                      <div className="text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
                        {activeMember.department} · Roll 2601070054
                      </div>
                    </div>
                  </div>

                  <div className="z-pop-lg text-right">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] block">
                      Wallet
                    </span>
                    <span className="serial-stamp inline-block mt-1 px-2.5 py-1 text-base font-bold text-[#0B5D51] dark:text-[#2DD4BF] border-[#0B5D51]/45 dark:border-[#2DD4BF]/45 shadow-sm">
                      {activeBalance} CR
                    </span>
                  </div>
                </div>

                {/* Live Real-Time Clearinghouse Stats */}
                <div className="preserve-3d grid grid-cols-3 gap-2.5">
                  <div className="z-pop-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9]/95 dark:bg-[#191C1F]/95 p-3">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Skill Offers
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA]">
                      {state.offers.length}
                    </div>
                    <div className="text-[10px] font-mono text-[#0B5D51] dark:text-[#2DD4BF]">
                      {openOffersCount} open now
                    </div>
                  </div>

                  <div className="z-pop-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9]/95 dark:bg-[#191C1F]/95 p-3">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Circulating
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                      {creditsInCirculation} CR
                    </div>
                    <div className="text-[10px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
                      5 wallets
                    </div>
                  </div>

                  <div className="z-pop-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9]/95 dark:bg-[#191C1F]/95 p-3">
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Integrity
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#047857] dark:text-[#6EE7B7]">
                      100%
                    </div>
                    <div className="text-[10px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
                      Reconciled
                    </div>
                  </div>
                </div>

                {/* Live Ledger Preview Strip */}
                <div className="z-pop-sm space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                    <span className="inline-flex items-center gap-1.5">
                      <Landmark className="w-3 h-3 text-[#0B5D51] dark:text-[#2DD4BF]" aria-hidden="true" />
                      Live Ledger Preview ({accounting.initialGrant} {accounting.postGrantNet >= 0 ? `+ ${accounting.postGrantNet}` : `- ${Math.abs(accounting.postGrantNet)}`} = {accounting.totalBalance} CR)
                    </span>
                    <button
                      type="button"
                      onClick={onOpenWallet}
                      className="underline hover:text-[#0B5D51] dark:hover:text-[#2DD4BF]"
                    >
                      Full Statement
                    </button>
                  </div>

                  <div className="divide-y divide-[#DCD7CC] dark:divide-[#2A2E33] border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9]/95 dark:bg-[#191C1F]/95">
                    {recentLedger.map((entry) => {
                      const pos = entry.amount >= 0;
                      return (
                        <div
                          key={entry.id}
                          className="px-3 py-2 flex items-center justify-between gap-2 text-xs hover:bg-[#F7F5F0] dark:hover:bg-[#111315] transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <SerialStamp value={entry.relatedId} />
                            <span className="truncate text-[#18181B] dark:text-[#F4F1EA]">
                              {entry.description}
                            </span>
                          </div>
                          <span
                            className={`font-mono font-bold tabular-nums shrink-0 ${
                              pos
                                ? 'text-[#047857] dark:text-[#6EE7B7]'
                                : 'text-[#BE123C] dark:text-[#FDA4AF]'
                            }`}
                          >
                            {pos ? `+${entry.amount}` : entry.amount} CR
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Tilt3DCard>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW THE TIME-CREDIT PROTOCOL WORKS (3-STEP VISUAL BENTO GRID WITH 3D TILT) */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#DCD7CC] dark:border-[#2A2E33]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-[#0B5D51] dark:text-[#2DD4BF]">
              Clearinghouse Mechanics
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
              How the Time-Credit Protocol Works
            </h2>
          </div>
          <p className="text-sm text-[#57534E] dark:text-[#9CA3AF] max-w-md">
            Every transaction is double-entry verified inside a single deterministic reducer
            so wallet balances and ledgers never drift.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Step 01 */}
          <Tilt3DCard
            maxTilt={8}
            liftOnHover
            style={{ animationDelay: '40ms' }}
            className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#B45309]/60 dark:hover:border-[#F59E0B]/60 hover:shadow-[0_18px_40px_-14px_rgba(180,83,9,0.22)] dark:hover:shadow-[0_18px_40px_-14px_rgba(245,158,11,0.22)] p-6 flex flex-col justify-between gap-5 transition-colors"
          >
            <div className="preserve-3d space-y-3">
              <div className="z-pop-md flex items-center justify-between">
                <SerialStamp label="Step" value="01" accent />
                <Coins className="w-5 h-5 text-[#B45309] dark:text-[#F59E0B] transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              </div>
              <h3 className="z-pop-md font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                Claim 10 Starting Credits
              </h3>
              <p className="z-pop-sm text-sm text-[#57534E] dark:text-[#9CA3AF] leading-relaxed">
                Every verified university member receives an instant endowment of 10 time
                credits upon credential issuance—zero platform fees or cash deposits.
              </p>
            </div>
            <div className="z-pop-sm perforated-divider pt-3 font-mono text-[11px] text-[#0B5D51] dark:text-[#2DD4BF]">
              GRANT-2026 · +10 CR BASE ENDOWMENT
            </div>
          </Tilt3DCard>

          {/* Step 02 */}
          <Tilt3DCard
            maxTilt={8}
            liftOnHover
            style={{ animationDelay: '110ms' }}
            className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/60 dark:hover:border-[#2DD4BF]/60 hover:shadow-[0_18px_40px_-14px_rgba(11,93,81,0.22)] dark:hover:shadow-[0_18px_40px_-14px_rgba(45,212,191,0.22)] p-6 flex flex-col justify-between gap-5 transition-colors"
          >
            <div className="preserve-3d space-y-3">
              <div className="z-pop-md flex items-center justify-between">
                <SerialStamp label="Step" value="02" accent />
                <CalendarCheck className="w-5 h-5 text-[#0B5D51] dark:text-[#2DD4BF] transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              </div>
              <h3 className="z-pop-md font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                Book 1-on-1 Peer Sessions
              </h3>
              <p className="z-pop-sm text-sm text-[#57534E] dark:text-[#9CA3AF] leading-relaxed">
                Reserve clash-free 30m or 60m slots with strict overlap checks, a 3-active
                session cap, and fair 2-hour notice cancellation refunds (100% vs 50% floor).
              </p>
            </div>
            <div className="z-pop-sm perforated-divider pt-3 font-mono text-[11px] text-[#57534E] dark:text-[#9CA3AF]">
              5 MANDATORY BOOKING GUARDS ENFORCED
            </div>
          </Tilt3DCard>

          {/* Step 03 */}
          <Tilt3DCard
            maxTilt={8}
            liftOnHover
            style={{ animationDelay: '180ms' }}
            className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#047857]/60 dark:hover:border-[#34D399]/60 hover:shadow-[0_18px_40px_-14px_rgba(4,120,87,0.22)] dark:hover:shadow-[0_18px_40px_-14px_rgba(52,211,153,0.22)] p-6 flex flex-col justify-between gap-5 transition-colors"
          >
            <div className="preserve-3d space-y-3">
              <div className="z-pop-md flex items-center justify-between">
                <SerialStamp label="Step" value="03" accent />
                <Sparkles className="w-5 h-5 text-[#047857] dark:text-[#6EE7B7] transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
              </div>
              <h3 className="z-pop-md font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                Teach &amp; Earn Time Credits
              </h3>
              <p className="z-pop-sm text-sm text-[#57534E] dark:text-[#9CA3AF] leading-relaxed">
                Publish your own skill offers on the Mentor Desk. Once a booked session starts,
                marking it Completed transfers full session credits straight to your wallet.
              </p>
            </div>
            <div className="z-pop-sm perforated-divider pt-3 font-mono text-[11px] text-[#047857] dark:text-[#6EE7B7]">
              VERIFIED COMPLETION · +EARNING ENTRY
            </div>
          </Tilt3DCard>
        </div>
      </section>

      {/* 3. FEATURED PEER MENTORS & LIVE SKILL CATEGORIES SHOWCASE */}
      <section className="relative z-10 border-t border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 space-y-12">
          {/* Live Skill Categories Horizontal Showcase */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#B45309] dark:text-[#F59E0B]">
                  Live Catalog Disciplines
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                  Explore Live Skill Categories
                </h2>
              </div>
              <span className="text-xs font-mono text-[#57534E] dark:text-[#9CA3AF]">
                Select any discipline to jump into the filtered Marketplace
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
              {CATEGORY_META.map(({ category, subtitle, icon: Icon }) => {
                const catOffers = state.offers.filter((o) => o.category === category);
                const catOpenSlots = catOffers.reduce(
                  (sum, o) =>
                    sum +
                    o.slots.filter(
                      (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
                    ).length,
                  0
                );

                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => onSelectCategory(category)}
                    className="corner-brackets group relative text-left border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51] dark:hover:border-[#2DD4BF] hover:-translate-y-2 hover:shadow-[0_18px_36px_-14px_rgba(11,93,81,0.24)] dark:hover:shadow-[0_18px_36px_-14px_rgba(45,212,191,0.24)] active:scale-[0.98] p-4 flex flex-col justify-between gap-4 transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF]"
                  >
                    {/* Animated Corner Brackets */}
                    <span aria-hidden="true" className="corner-bracket corner-bracket-tl top-1.5 left-1.5 border-t border-l border-transparent group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]" />
                    <span aria-hidden="true" className="corner-bracket corner-bracket-tr top-1.5 right-1.5 border-t border-r border-transparent group-hover:border-[#B45309] dark:group-hover:border-[#F59E0B]" />
                    <span aria-hidden="true" className="corner-bracket corner-bracket-bl bottom-1.5 left-1.5 border-b border-l border-transparent group-hover:border-[#B45309] dark:group-hover:border-[#F59E0B]" />
                    <span aria-hidden="true" className="corner-bracket corner-bracket-br bottom-1.5 right-1.5 border-b border-r border-transparent group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]" />

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="w-8 h-8 flex items-center justify-center border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#0B5D51] dark:text-[#2DD4BF] group-hover:bg-[#0B5D51] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#111315] transition-all duration-300">
                          <Icon className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-[#57534E] dark:text-[#9CA3AF] group-hover:translate-x-1 group-hover:text-[#0B5D51] dark:group-hover:text-[#2DD4BF] transition-all"
                          aria-hidden="true"
                        />
                      </div>
                      <div>
                        <h3 className="font-serif text-base font-bold text-[#18181B] dark:text-[#F4F1EA]">
                          {category}
                        </h3>
                        <p className="text-[11px] text-[#57534E] dark:text-[#9CA3AF] mt-0.5 leading-snug">
                          {subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="perforated-divider pt-2.5 flex items-center justify-between text-[10px] font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                      <span>{catOffers.length} offers</span>
                      <span className="text-[#0B5D51] dark:text-[#2DD4BF] font-semibold">
                        {catOpenSlots} slots
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Featured Peer Mentors */}
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-widest text-[#0B5D51] dark:text-[#2DD4BF]">
                  Peer Faculty
                </span>
                <h2 className="mt-1 font-serif text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                  Featured Peer Mentors
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenLeaderboard}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0B5D51] dark:text-[#2DD4BF] hover:underline self-start sm:self-auto"
              >
                <Award className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Full Leaderboard →</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {featuredMentors.map((item) => (
                <SpotlightCard
                  key={item.member.id}
                  className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-4 space-y-3 hover:border-[#0B5D51]/50 dark:hover:border-[#2DD4BF]/50"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-9 h-9 shrink-0 flex items-center justify-center font-mono text-xs font-bold border border-[#0B5D51]/40 dark:border-[#2DD4BF]/40 bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10 text-[#0B5D51] dark:text-[#2DD4BF] transition-transform duration-300 group-hover:scale-105">
                      {item.member.monogram}
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-serif text-base font-bold text-[#18181B] dark:text-[#F4F1EA] truncate">
                        {item.member.name}
                      </h3>
                      <p className="text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF] truncate">
                        {item.member.department}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] leading-relaxed line-clamp-2 mt-2">
                    {item.member.bio}
                  </p>

                  <div className="perforated-divider pt-2.5 mt-3 flex items-center justify-between text-[11px] font-mono tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#F59E0B]">
                      <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                      {item.avgRating > 0 ? item.avgRating.toFixed(1) : 'New'}
                    </span>
                    <span className="text-[#57534E] dark:text-[#9CA3AF]">
                      {item.offerCount} offers
                    </span>
                    <span className="text-[#047857] dark:text-[#6EE7B7] font-semibold">
                      +{item.creditsEarned} CR
                    </span>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </div>

          {/* Final Call-To-Action Banner */}
          <div className="relative overflow-hidden border border-[#0B5D51]/40 dark:border-[#2DD4BF]/40 bg-[#FDFCF9] dark:bg-[#191C1F] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <GuillocheWatermark />
            <div className="relative z-10 space-y-1.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#0B5D51] dark:text-[#2DD4BF]">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Ready for Peer Exchange · Roll No: 2601070054</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                Start swapping skills with verified university peers today.
              </h2>
              <p className="text-sm text-[#57534E] dark:text-[#9CA3AF]">
                Browse open 1-on-1 slots in the Marketplace or publish your first skill
                offering from the Mentor Desk.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onEnterMarketplace}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315] text-xs font-mono font-bold uppercase tracking-wider"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Enter Skill Marketplace →</span>
              </button>
              <button
                type="button"
                onClick={onOpenMentorDesk}
                className="btn-shimmer inline-flex items-center gap-2 px-5 py-3 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] hover:border-[#B45309] dark:hover:border-[#F59E0B] text-xs font-mono font-bold uppercase tracking-wider"
              >
                <span>Open Mentor Desk</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
