import React, { useEffect, useState } from 'react';
import { SkillCategory, SkillLevel } from '../../types/skillswap';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { SerialStamp, StatusBadge } from '../ui/ArchivalBadges';
import { SpotlightCard } from '../ui/Tilt3DCard';
import {
  formatDateTime,
  formatRelativeCountdown,
  toLocalDateTimeInputValue,
} from '../../utils/formatters';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Coins,
  Plus,
  Trash2,
} from 'lucide-react';

const CATEGORIES: SkillCategory[] = [
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Academics',
  'Career',
];
const LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export const MentorDeskView: React.FC = () => {
  const { state, activeMember, completeBooking, publishOffer, deleteOffer } = useSkillSwap();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  // Form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Intermediate');
  const [durationMins, setDurationMins] = useState<30 | 60>(60);
  const [creditCost, setCreditCost] = useState<number>(2);
  const [slotInput, setSlotInput] = useState(() =>
    toLocalDateTimeInputValue(new Date(Date.now() + 24 * 3_600_000))
  );
  const [slots, setSlots] = useState<string[]>(() => [
    new Date(Date.now() + 24 * 3_600_000).toISOString(),
  ]);
  const [formError, setFormError] = useState<string | null>(null);

  const mentorBookings = state.bookings
    .filter((b) => b.mentorId === activeMember.id)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const myPublishedOffers = state.offers.filter((o) => o.mentorId === activeMember.id);

  const handleAddSlot = () => {
    setFormError(null);
    if (!slotInput) {
      setFormError('Select a date and time before adding a slot.');
      return;
    }
    const parsed = new Date(slotInput);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= Date.now()) {
      setFormError('Past time slot rejected: choose a strictly future date and time.');
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setFormError('That timestamp is already queued.');
      return;
    }
    setSlots((prev) => [...prev, iso]);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (title.trim().length < 4) {
      setFormError('Offer title must be at least 4 characters.');
      return;
    }
    if (description.trim().length < 10) {
      setFormError('Provide a concise description (at least 10 characters).');
      return;
    }
    if (slots.length === 0) {
      setFormError('Add at least 1 future date/time slot.');
      return;
    }
    const hasPast = slots.some((iso) => new Date(iso).getTime() <= Date.now());
    if (hasPast) {
      setFormError('One or more queued slots are in the past. Remove past slots first.');
      return;
    }

    const ok = publishOffer({
      title,
      description,
      category,
      level,
      durationMins,
      creditCost,
      slotTimes: slots,
    });

    if (ok) {
      setTitle('');
      setDescription('');
      const nextDefault = new Date(Date.now() + 24 * 3_600_000);
      setSlotInput(toLocalDateTimeInputValue(nextDefault));
      setSlots([nextDefault.toISOString()]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Scheduled Sessions + My Published Offers */}
      <div className="lg:col-span-7 space-y-8">
        {/* Scheduled Sessions Section */}
        <section className="space-y-4">
          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
                  Mentor Desk — Scheduled Sessions
                </h2>
                <p className="text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF] mt-1">
                  Chronological ledger of peer bookings on {activeMember.name}&apos;s offers.
                </p>
              </div>
              <SerialStamp
                label="Sessions"
                value={`${mentorBookings.length} total`}
                accent
              />
            </div>
          </div>

          {mentorBookings.length === 0 ? (
            <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-10 text-center">
              <p className="font-serif text-lg text-[#18181B] dark:text-[#F4F1EA]">
                No incoming learner bookings yet
              </p>
              <p className="mt-1 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                Publish an offer on the right or switch to another member credential to test incoming sessions.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {mentorBookings.map((booking, idx) => {
                const countdown = formatRelativeCountdown(booking.startTime, nowMs);
                const startMs = new Date(booking.startTime).getTime();
                const canComplete = booking.status === 'Booked' && nowMs >= startMs;

                return (
                  <SpotlightCard
                    key={booking.id}
                    accentTone={canComplete ? 'brand' : 'brass'}
                    style={{ animationDelay: `${Math.min(idx * 45, 220)}ms` }}
                    className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/50 dark:hover:border-[#2DD4BF]/50 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <SerialStamp label="Booking" value={booking.id} accent />
                        <StatusBadge status={booking.status} />
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
                          <Clock className="w-3 h-3" aria-hidden="true" />
                          {countdown.label}
                        </span>
                      </div>

                      <span className="font-mono text-xs font-bold tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                        Payout: +{booking.creditCost} CR
                      </span>
                    </div>

                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F4F1EA]">
                        {booking.offerTitle}
                      </h3>
                      <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-1">
                        Learner: <strong className="text-[#18181B] dark:text-[#F4F1EA]">{booking.learnerName}</strong> ·{' '}
                        <span className="font-mono tabular-nums">
                          {formatDateTime(booking.startTime)} ({booking.durationMins}m)
                        </span>
                      </p>
                    </div>

                    <div className="perforated-divider pt-3 flex flex-wrap items-center justify-between gap-2">
                      {booking.status === 'Completed' ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#047857] dark:text-[#6EE7B7]">
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          Completed · +{booking.creditCost} CR transferred to wallet
                        </span>
                      ) : (
                        <>
                          <span className="text-[11px] font-mono text-[#57534E] dark:text-[#9CA3AF]">
                            {booking.status === 'Cancelled'
                              ? 'Session cancelled by learner — completion blocked'
                              : canComplete
                              ? 'Session start time reached — ready for credit settlement'
                              : 'Available only after scheduled start time'}
                          </span>
                          <button
                            type="button"
                            onClick={() => completeBooking(booking.id)}
                            aria-disabled={!canComplete}
                            className={`px-3.5 py-2 text-xs font-mono font-bold uppercase tracking-wider border ${
                              canComplete
                                ? 'btn-shimmer border-[#047857] bg-[#047857] text-white dark:border-[#10B981] dark:bg-[#10B981] dark:text-[#111315]'
                                : 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#57534E] dark:text-[#9CA3AF] opacity-75 hover:opacity-100 active:scale-[0.98] transition-colors'
                            }`}
                          >
                            Mark as Completed
                          </button>
                        </>
                      )}
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </section>

        {/* My Published Offers Section (with Delete Offer & Active Booking Guard) */}
        <section aria-labelledby="published-offers-heading" className="space-y-4">
          <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2
                  id="published-offers-heading"
                  className="font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]"
                >
                  My Published Offers
                </h2>
                <p className="text-xs text-[#57534E] dark:text-[#9CA3AF] mt-1">
                  Manage active Marketplace listings authored by {activeMember.name}. Offers with active booked sessions cannot be deleted.
                </p>
              </div>
              <SerialStamp
                label="Listings"
                value={`${myPublishedOffers.length}`}
                accent
              />
            </div>
          </div>

          {myPublishedOffers.length === 0 ? (
            <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-8 text-center">
              <p className="font-serif text-lg text-[#18181B] dark:text-[#F4F1EA]">
                No published offers yet
              </p>
              <p className="mt-1 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                Use the Publish a Skill Offer form on the right to add a new listing.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myPublishedOffers.map((offer, idx) => {
                const activeBookedCount = state.bookings.filter(
                  (b) => b.offerId === offer.id && b.status === 'Booked'
                ).length;
                const openSlotsCount = offer.slots.filter(
                  (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
                ).length;
                const isBlocked = activeBookedCount > 0;

                return (
                  <SpotlightCard
                    key={offer.id}
                    accentTone={isBlocked ? 'brass' : 'brand'}
                    style={{ animationDelay: `${Math.min(idx * 40, 200)}ms` }}
                    className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/50 dark:hover:border-[#2DD4BF]/50 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-[#DCD7CC] dark:border-[#2A2E33] text-[#0B5D51] dark:text-[#2DD4BF]">
                            {offer.category}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-[#DCD7CC] dark:border-[#2A2E33] text-[#57534E] dark:text-[#9CA3AF]">
                            {offer.level}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums text-[#B45309] dark:text-[#F59E0B]">
                            <Coins className="w-3 h-3" aria-hidden="true" />
                            {offer.creditCost} CR · {offer.durationMins}m
                          </span>
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F4F1EA]">
                          {offer.title}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteOffer(offer.id)}
                        title={isBlocked ? 'Cannot delete offer with active booked sessions' : 'Delete this published offer'}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-wider border shrink-0 transition-colors ${
                          isBlocked
                            ? 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#57534E] dark:text-[#9CA3AF] hover:border-[#BE123C]/50 hover:text-[#BE123C] dark:hover:text-[#FDA4AF]'
                            : 'btn-shimmer border-[#BE123C]/45 bg-[#FFF1F2] text-[#BE123C] hover:bg-[#BE123C] hover:text-white dark:bg-[#4C0519]/50 dark:text-[#FDA4AF] dark:border-[#F43F5E]/45 dark:hover:bg-[#BE123C] dark:hover:text-white'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Delete Offer</span>
                      </button>
                    </div>

                    <div className="perforated-divider pt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-[#57534E] dark:text-[#9CA3AF]">
                        {openSlotsCount} open slot{openSlotsCount === 1 ? '' : 's'} · {offer.slots.length} total
                      </span>
                      {isBlocked ? (
                        <span className="text-[#B45309] dark:text-[#F59E0B] font-semibold">
                          {activeBookedCount} active Booked session{activeBookedCount > 1 ? 's' : ''} (Protected)
                        </span>
                      ) : (
                        <span className="text-[#047857] dark:text-[#6EE7B7]">
                          0 active bookings · Safe to delete
                        </span>
                      )}
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right Column: Publish New Skill Offer */}
      <section className="lg:col-span-5 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-5 space-y-4">
        <div className="pb-3 border-b border-[#DCD7CC] dark:border-[#2A2E33]">
          <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-widest text-[#0B5D51] dark:text-[#2DD4BF]">
            <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New Clearinghouse Listing</span>
          </div>
          <h2 className="mt-1 font-serif text-xl font-bold text-[#18181B] dark:text-[#F4F1EA]">
            Publish a Skill Offer
          </h2>
        </div>

        {formError && (
          <div
            role="alert"
            className="page-enter p-3 border border-[#BE123C]/40 bg-[#FFF1F2] text-[#BE123C] dark:bg-[#4C0519]/50 dark:text-[#FDA4AF] text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="offer-title"
              className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
            >
              Skill Title *
            </label>
            <input
              id="offer-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Rust Ownership & Lifetimes Workshop"
              className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-category"
                className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
              >
                Category
              </label>
              <select
                id="offer-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-level"
                className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
              >
                Level
              </label>
              <select
                id="offer-level"
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              >
                {LEVELS.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="offer-duration"
                className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
              >
                Duration
              </label>
              <select
                id="offer-duration"
                value={durationMins}
                onChange={(e) => setDurationMins(Number(e.target.value) as 30 | 60)}
                className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              >
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="offer-cost"
                className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
              >
                Credit Cost (1–5)
              </label>
              <select
                id="offer-cost"
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              >
                {[1, 2, 3, 4, 5].map((c) => (
                  <option key={c} value={c}>
                    {c} Credit{c > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="offer-desc"
              className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] mb-1"
            >
              Session Syllabus / Description *
            </label>
            <textarea
              id="offer-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline what the learner will practice in this 1-on-1 session..."
              className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
            />
          </div>

          {/* Future Time Slot Builder */}
          <div className="space-y-2 pt-1">
            <label
              htmlFor="offer-slot-picker"
              className="block text-xs font-mono uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF]"
            >
              1-on-1 Future Date / Time Slots *
            </label>
            <div className="flex gap-2">
              <input
                id="offer-slot-picker"
                type="datetime-local"
                value={slotInput}
                onChange={(e) => setSlotInput(e.target.value)}
                className="flex-1 px-3 py-2 text-xs font-mono border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              />
              <button
                type="button"
                onClick={handleAddSlot}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-mono font-bold border border-[#0B5D51] dark:border-[#2DD4BF] text-[#0B5D51] dark:text-[#2DD4BF] hover:bg-[#0B5D51]/10 active:scale-[0.98] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                Add
              </button>
            </div>

            {slots.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {slots.map((iso) => (
                  <li
                    key={iso}
                    className="px-3 py-1.5 border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] flex items-center justify-between text-xs font-mono tabular-nums"
                  >
                    <span>{formatDateTime(iso)}</span>
                    <button
                      type="button"
                      aria-label={`Remove slot ${formatDateTime(iso)}`}
                      onClick={() => setSlots((prev) => prev.filter((s) => s !== iso))}
                      className="text-[#BE123C] dark:text-[#FDA4AF] hover:opacity-75 p-0.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="submit"
            className="btn-shimmer w-full py-2.5 px-4 border border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315] text-xs font-mono font-bold uppercase tracking-wider"
          >
            Publish Offer as {activeMember.name}
          </button>
        </form>
      </section>
    </div>
  );
};
