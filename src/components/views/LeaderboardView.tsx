import React, { useMemo } from 'react';
import { getMemberBalance, useSkillSwap } from '../../context/SkillSwapContext';
import { SerialStamp } from '../ui/ArchivalBadges';
import { SpotlightCard } from '../ui/Tilt3DCard';
import { Award, BookOpen, Coins, Star } from 'lucide-react';

export const LeaderboardView: React.FC = () => {
  const { state, activeMember } = useSkillSwap();

  const rankedMentors = useMemo(() => {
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
          reviewCount: allRatings.length,
          offerCount: memberOffers.length,
          currentBalance: getMemberBalance(state.ledger, member.id),
        };
      })
      .sort(
        (a, b) =>
          b.completedTaught - a.completedTaught ||
          b.creditsEarned - a.creditsEarned ||
          b.avgRating - a.avgRating
      );
  }, [state.members, state.bookings, state.ledger, state.offers]);

  return (
    <div className="space-y-6">
      <section className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#B45309] dark:text-[#F59E0B]">
              <Award className="w-3.5 h-3.5" aria-hidden="true" />
              <span>University Peer Faculty Honors</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
              Top Mentors Clearinghouse Leaderboard
            </h2>
          </div>
          <span className="text-xs font-mono text-[#57534E] dark:text-[#9CA3AF]">
            Ranked by verified completions · credits earned · peer rating
          </span>
        </div>
      </section>

      <div className="space-y-3">
        {rankedMentors.map((row, idx) => {
          const isCurrent = row.member.id === activeMember.id;
          return (
            <SpotlightCard
              key={row.member.id}
              accentTone={idx === 0 ? 'brass' : 'brand'}
              style={{ animationDelay: `${idx * 55}ms` }}
              className={`stagger-item border p-4 sm:p-5 ${
                isCurrent
                  ? 'border-[#0B5D51] dark:border-[#2DD4BF] bg-[#FDFCF9] dark:bg-[#191C1F]'
                  : 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/50 dark:hover:border-[#2DD4BF]/50'
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div
                    className={`w-10 h-10 shrink-0 flex items-center justify-center font-mono text-sm font-bold border transition-transform duration-300 group-hover:scale-105 ${
                      idx === 0
                        ? 'border-[#B45309] bg-[#B45309]/15 text-[#B45309] dark:border-[#F59E0B] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B]'
                        : 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA]'
                    }`}
                  >
                    #{idx + 1}
                  </div>

                  <div className="w-10 h-10 shrink-0 flex items-center justify-center font-mono text-xs font-bold border border-[#0B5D51]/40 dark:border-[#2DD4BF]/40 bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10 text-[#0B5D51] dark:text-[#2DD4BF]">
                    {row.member.monogram}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F4F1EA]">
                        {row.member.name}
                      </h3>
                      {isCurrent && (
                        <SerialStamp label="Active" value="YOU" accent />
                      )}
                    </div>
                    <p className="text-xs text-[#57534E] dark:text-[#9CA3AF]">
                      {row.member.department} · {row.member.year}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:gap-5 shrink-0 border-t md:border-t-0 pt-3 md:pt-0 border-[#DCD7CC] dark:border-[#2A2E33]">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Completed
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#18181B] dark:text-[#F4F1EA] flex items-center gap-1">
                      <BookOpen className="w-3.5 h-3.5 text-[#0B5D51] dark:text-[#2DD4BF]" aria-hidden="true" />
                      {row.completedTaught}
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Earned
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#047857] dark:text-[#6EE7B7] flex items-center gap-1">
                      <Coins className="w-3.5 h-3.5" aria-hidden="true" />
                      +{row.creditsEarned} CR
                    </div>
                  </div>

                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                      Avg Rating
                    </div>
                    <div className="mt-0.5 font-mono text-base font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B] flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      {row.reviewCount > 0 ? row.avgRating.toFixed(2) : '—'}
                      <span className="text-[11px] font-normal text-[#57534E] dark:text-[#9CA3AF]">
                        ({row.reviewCount})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </div>
    </div>
  );
};
