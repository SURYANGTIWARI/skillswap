import React, { useEffect, useState } from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { SerialStamp, StatusBadge } from '../ui/ArchivalBadges';
import { SpotlightCard } from '../ui/Tilt3DCard';
import { formatDateTime, formatRelativeCountdown } from '../../utils/formatters';
import { Calendar, Clock, Lock, Star, XCircle } from 'lucide-react';

export const MySessionsView: React.FC = () => {
  const { state, activeMember, cancelBooking, rateBooking } = useSkillSwap();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [hoverStars, setHoverStars] = useState<Record<string, number>>({});

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const myBookings = state.bookings
    .filter((b) => b.learnerId === activeMember.id)
    .sort((a, b) => {
      const order = { Booked: 0, Completed: 1, Cancelled: 2 };
      const diff = order[a.status] - order[b.status];
      if (diff !== 0) return diff;
      return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
    });

  return (
    <div className="space-y-6">
      <section className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
              My Learning Sessions
            </h2>
            <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF] mt-1">
              Cancellation Policy: <strong className="font-mono">≥ 2h</strong> notice refunds 100% ·{' '}
              <strong className="font-mono">&lt; 2h</strong> notice refunds 50% rounded down (
              <code className="font-mono text-xs">floor(cost / 2)</code>).
            </p>
          </div>
          <SerialStamp
            label="Active Limit"
            value={`${myBookings.filter((b) => b.status === 'Booked').length} / 3 Booked`}
            accent
          />
        </div>
      </section>

      {myBookings.length === 0 ? (
        <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-12 text-center">
          <p className="font-serif text-xl text-[#18181B] dark:text-[#F4F1EA]">
            No learning sessions recorded yet
          </p>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#9CA3AF]">
            Reserve a 1-on-1 slot from the Marketplace to receive your booking stub.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map((booking, idx) => {
            const countdown = formatRelativeCountdown(booking.startTime, nowMs);
            const twoHoursMs = 2 * 3_600_000;
            const startMs = new Date(booking.startTime).getTime();
            const isFullRefund = startMs - nowMs >= twoHoursMs;
            const previewRefund = isFullRefund
              ? booking.creditCost
              : Math.floor(booking.creditCost / 2);

            const hoverStar = hoverStars[booking.id] ?? 0;

            return (
              <SpotlightCard
                key={booking.id}
                accentTone={booking.status === 'Booked' ? 'brass' : 'brand'}
                style={{ animationDelay: `${Math.min(idx * 50, 250)}ms` }}
                className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/50 dark:hover:border-[#2DD4BF]/50 p-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Serial + Title + Schedule */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <SerialStamp label="Booking" value={booking.id} accent />
                      <StatusBadge status={booking.status} />
                      {booking.status === 'Booked' && (
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-mono tabular-nums border ${
                            countdown.isUnderTwoHours
                              ? 'border-[#B45309]/40 bg-[#FFFBEB] text-[#B45309] dark:bg-[#451A03]/40 dark:text-[#FCD34D]'
                              : 'border-[#DCD7CC] dark:border-[#2A2E33] text-[#57534E] dark:text-[#9CA3AF]'
                          }`}
                        >
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          <span>{countdown.label}</span>
                        </span>
                      )}
                    </div>

                    <h3 className="font-serif text-xl font-semibold text-[#18181B] dark:text-[#F4F1EA]">
                      {booking.offerTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                      <span>
                        Mentor: <strong className="text-[#18181B] dark:text-[#F4F1EA]">{booking.mentorName}</strong>
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                        {formatDateTime(booking.startTime)} ({booking.durationMins}m)
                      </span>
                      <span className="font-mono tabular-nums">
                        Paid: <strong className="text-[#B45309] dark:text-[#F59E0B]">{booking.creditCost} CR</strong>
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions (Cancel or Rate) */}
                  <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-2.5 shrink-0">
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          type="button"
                          onClick={() => cancelBooking(booking.id)}
                          className="btn-shimmer inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border border-[#BE123C]/45 bg-[#FFF1F2] text-[#BE123C] hover:bg-[#BE123C] hover:text-white dark:bg-[#4C0519]/50 dark:text-[#FDA4AF] dark:border-[#F43F5E]/45 dark:hover:bg-[#BE123C] dark:hover:text-white"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Cancel Session</span>
                        </button>
                        <span className="text-[11px] font-mono tabular-nums text-[#57534E] dark:text-[#9CA3AF]">
                          {isFullRefund ? '≥ 2h: 100% Refund' : '< 2h: 50% Floor Refund'} (+{previewRefund} CR)
                        </span>
                      </>
                    )}

                    {booking.status === 'Cancelled' && (
                      <div className="text-right font-mono text-xs text-[#BE123C] dark:text-[#FDA4AF]">
                        Refunded: +{booking.refundAmount ?? 0} CR · Slot Reopened
                      </div>
                    )}

                    {booking.status === 'Completed' && (
                      <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] px-3.5 py-2.5">
                        {booking.ratingSubmitted !== undefined ? (
                          <div className="flex items-center gap-2 text-xs font-mono">
                            <Lock className="w-3.5 h-3.5 text-[#047857] dark:text-[#6EE7B7]" aria-hidden="true" />
                            <span className="text-[#047857] dark:text-[#6EE7B7] font-semibold">
                              Rated {booking.ratingSubmitted} / 5 ★ (Locked)
                            </span>
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            <span className="block text-[10px] font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]">
                              One-Time Peer Rating
                            </span>
                            <div
                              className="flex items-center gap-1"
                              role="group"
                              aria-label={`Rate ${booking.offerTitle}`}
                            >
                              {[1, 2, 3, 4, 5].map((star) => {
                                const filled = star <= hoverStar;
                                return (
                                  <button
                                    key={star}
                                    type="button"
                                    aria-label={`Submit ${star} star rating`}
                                    onMouseEnter={() =>
                                      setHoverStars((prev) => ({ ...prev, [booking.id]: star }))
                                    }
                                    onMouseLeave={() =>
                                      setHoverStars((prev) => ({ ...prev, [booking.id]: 0 }))
                                    }
                                    onClick={() => rateBooking(booking.id, star)}
                                    className="p-1 text-[#B45309] dark:text-[#F59E0B] hover:scale-125 active:scale-95 transition-transform focus:outline-none focus:ring-2 focus:ring-[#B45309]"
                                  >
                                    <Star
                                      className={`w-4 h-4 ${filled ? 'fill-current' : 'opacity-45'}`}
                                      aria-hidden="true"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
