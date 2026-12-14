import React, { useMemo, useState } from 'react';
import {
  SkillCategory,
  SkillLevel,
  SkillOffer,
} from '../../types/skillswap';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { SerialStamp } from '../ui/ArchivalBadges';
import { Tilt3DCard } from '../ui/Tilt3DCard';
import { formatShortSlot } from '../../utils/formatters';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Filter,
  Search,
  Sparkles,
  Star,
  UserCheck,
} from 'lucide-react';

const CATEGORIES: Array<'All' | SkillCategory> = [
  'All',
  'Programming',
  'Design',
  'Music',
  'Languages',
  'Academics',
  'Career',
];

const LEVELS: Array<'All' | SkillLevel> = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
];

type SortOption = 'rating-desc' | 'cost-asc' | 'cost-desc';

interface MarketplaceViewProps {
  categoryFilter: 'All' | SkillCategory;
  onCategoryFilterChange: (cat: 'All' | SkillCategory) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  categoryFilter,
  onCategoryFilterChange,
}) => {
  const { state, activeMember, bookSession } = useSkillSwap();

  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<'All' | SkillLevel>('All');
  const [sortBy, setSortBy] = useState<SortOption>('rating-desc');
  const [selectedSlotByOffer, setSelectedSlotByOffer] = useState<Record<string, string>>({});
  const [confirmedStub, setConfirmedStub] = useState<{
    bookingId: string;
    title: string;
    cost: number;
  } | null>(null);

  const nowMs = Date.now();

  const memberMap = useMemo(() => {
    const map = new Map(state.members.map((m) => [m.id, m]));
    return map;
  }, [state.members]);

  // "Curated For You" recommendations
  const { curatedOffers, curatedReason } = useMemo(() => {
    const pastBookings = state.bookings.filter((b) => b.learnerId === activeMember.id);
    const bookedCategories = new Set(pastBookings.map((b) => b.category));

    const bookableOffers = state.offers.filter((offer) => {
      const hasOpen = offer.slots.some(
        (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
      );
      return hasOpen && offer.mentorId !== activeMember.id;
    });

    if (bookedCategories.size > 0) {
      const matched = bookableOffers
        .filter((o) => bookedCategories.has(o.category))
        .sort((a, b) => b.avgRating - a.avgRating)
        .slice(0, 3);
      if (matched.length > 0) {
        return {
          curatedOffers: matched,
          curatedReason: `Matched to your past sessions in ${Array.from(bookedCategories).join(', ')}`,
        };
      }
    }

    const beginnerPicks = bookableOffers
      .filter((o) => o.level === 'Beginner')
      .sort((a, b) => b.avgRating - a.avgRating || a.creditCost - b.creditCost)
      .slice(0, 3);

    return {
      curatedOffers: beginnerPicks,
      curatedReason: 'Highest-rated Beginner offers for your first peer exchange',
    };
  }, [state.offers, state.bookings, activeMember.id, nowMs]);

  const filteredOffers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.offers
      .filter((offer) => {
        if (categoryFilter !== 'All' && offer.category !== categoryFilter) {
          return false;
        }
        if (levelFilter !== 'All' && offer.level !== levelFilter) {
          return false;
        }
        if (q) {
          const mentorName = (memberMap.get(offer.mentorId)?.name ?? '').toLowerCase();
          const titleMatch = offer.title.toLowerCase().includes(q);
          const descMatch = offer.description.toLowerCase().includes(q);
          const mentorMatch = mentorName.includes(q);
          if (!titleMatch && !descMatch && !mentorMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'cost-asc') return a.creditCost - b.creditCost || b.avgRating - a.avgRating;
        if (sortBy === 'cost-desc') return b.creditCost - a.creditCost || b.avgRating - a.avgRating;
        return b.avgRating - a.avgRating || b.reviewCount - a.reviewCount;
      });
  }, [state.offers, categoryFilter, levelFilter, search, sortBy, memberMap]);

  const handleBook = (offer: SkillOffer) => {
    const openSlots = offer.slots.filter(
      (s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now()
    );
    const chosenSlotId =
      selectedSlotByOffer[offer.id] ?? openSlots[0]?.id ?? offer.slots[0]?.id ?? '';

    const prevBookingId = `BK-${state.nextBookingSeq}`;
    const ok = bookSession(offer.id, chosenSlotId);
    if (ok) {
      setConfirmedStub({
        bookingId: prevBookingId,
        title: offer.title,
        cost: offer.creditCost,
      });
    }
  };

  return (
    <div className="space-y-7">
      {/* Booking Confirmation Stub Banner */}
      {confirmedStub && (
        <div
          role="status"
          className="page-enter border border-[#047857]/40 bg-[#ECFDF5] dark:bg-[#064E3B]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#047857] dark:text-[#6EE7B7] shrink-0" />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#047857] dark:text-[#6EE7B7]">
                  Booking Confirmed
                </span>
                <SerialStamp label="Stub" value={confirmedStub.bookingId} accent />
              </div>
              <p className="text-xs text-[#18181B] dark:text-[#F4F1EA] mt-0.5">
                Reserved <strong>{confirmedStub.title}</strong> · {confirmedStub.cost} credit
                {confirmedStub.cost > 1 ? 's' : ''} debited from your clearinghouse wallet.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmedStub(null)}
            className="text-xs font-mono underline text-[#047857] dark:text-[#6EE7B7] hover:opacity-80"
          >
            Dismiss Stub
          </button>
        </div>
      )}

      {/* Curated For You Recommendation Strip */}
      {curatedOffers.length > 0 && (
        <section
          aria-labelledby="curated-heading"
          className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-4 sm:p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#DCD7CC] dark:border-[#2A2E33]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#B45309] dark:text-[#F59E0B]" aria-hidden="true" />
              <h2
                id="curated-heading"
                className="font-serif text-lg font-semibold text-[#18181B] dark:text-[#F4F1EA]"
              >
                Curated For {activeMember.name.split(' ')[0]}
              </h2>
            </div>
            <span className="text-xs font-mono text-[#57534E] dark:text-[#9CA3AF]">
              {curatedReason}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {curatedOffers.map((offer, i) => {
              const mentor = memberMap.get(offer.mentorId);
              const nextOpen = offer.slots.find(
                (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
              );
              const short = nextOpen ? formatShortSlot(nextOpen.startTime) : null;

              return (
                <div
                  key={`rec-${offer.id}`}
                  style={{ animationDelay: `${i * 55}ms` }}
                  className="stagger-item corner-brackets group border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] hover:border-[#0B5D51] dark:hover:border-[#2DD4BF] hover:-translate-y-1.5 hover:shadow-[0_14px_30px_-12px_rgba(11,93,81,0.22)] dark:hover:shadow-[0_14px_30px_-12px_rgba(45,212,191,0.2)] p-3.5 flex flex-col justify-between gap-3 transition-all duration-300 ease-out"
                >
                  <span aria-hidden="true" className="corner-bracket corner-bracket-tl top-1 left-1 border-t border-l border-transparent group-hover:border-[#0B5D51] dark:group-hover:border-[#2DD4BF]" />
                  <span aria-hidden="true" className="corner-bracket corner-bracket-tr top-1 right-1 border-t border-r border-transparent group-hover:border-[#B45309] dark:group-hover:border-[#F59E0B]" />
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#0B5D51] dark:text-[#2DD4BF] font-semibold">
                        {offer.category} · {offer.level}
                      </span>
                      <SerialStamp value={`${offer.creditCost} CR`} accent />
                    </div>
                    <h3 className="mt-1.5 font-serif text-base font-semibold text-[#18181B] dark:text-[#F4F1EA] leading-snug">
                      {offer.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#57534E] dark:text-[#9CA3AF]">
                      Mentor: {mentor?.name ?? 'Peer'} · ★{' '}
                      <span className="font-mono tabular-nums">
                        {offer.reviewCount > 0 ? offer.avgRating.toFixed(1) : 'New'}
                      </span>
                    </p>
                  </div>

                  {nextOpen && short && (
                    <button
                      type="button"
                      onClick={() => {
                        const prevBookingId = `BK-${state.nextBookingSeq}`;
                        const ok = bookSession(offer.id, nextOpen.id);
                        if (ok) {
                          setConfirmedStub({
                            bookingId: prevBookingId,
                            title: offer.title,
                            cost: offer.creditCost,
                          });
                        }
                      }}
                      className="btn-shimmer w-full py-1.5 px-3 border border-[#0B5D51] dark:border-[#2DD4BF] text-[#0B5D51] dark:text-[#2DD4BF] hover:bg-[#0B5D51] hover:text-white dark:hover:bg-[#2DD4BF] dark:hover:text-[#111315] text-xs font-mono font-semibold"
                    >
                      Quick Reserve · {short.dayLabel} {short.timeLabel}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Search, Filter & Sort Specimen Bar */}
      <section
        aria-label="Marketplace Filters"
        className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-4 space-y-4"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="md:col-span-5 relative">
            <label htmlFor="market-search" className="sr-only">
              Search skill offers or mentor name
            </label>
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF]"
              aria-hidden="true"
            />
            <input
              id="market-search"
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search offer title, topic, or mentor name..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] placeholder-[#57534E]/70 dark:placeholder-[#9CA3AF]/60 focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
            />
          </div>

          {/* Category Dropdown */}
          <div className="md:col-span-2">
            <label htmlFor="category-filter" className="sr-only">
              Filter by Category
            </label>
            <select
              id="category-filter"
              value={categoryFilter}
              onChange={(e) => onCategoryFilterChange(e.target.value as 'All' | SkillCategory)}
              className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          {/* Level Dropdown */}
          <div className="md:col-span-2">
            <label htmlFor="level-filter" className="sr-only">
              Filter by Level
            </label>
            <select
              id="level-filter"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'All' | SkillLevel)}
              className="w-full px-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
            >
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl === 'All' ? 'All Levels' : lvl}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-3">
            <label htmlFor="sort-offers" className="sr-only">
              Sort Offers
            </label>
            <div className="relative">
              <Filter
                className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#57534E] dark:text-[#9CA3AF] pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="sort-offers"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full pl-8 pr-3 py-2 text-sm border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA] focus:outline-none focus:border-[#0B5D51] dark:focus:border-[#2DD4BF]"
              >
                <option value="rating-desc">Sort: Rating (High – Low)</option>
                <option value="cost-asc">Sort: Credit Cost (Low – High)</option>
                <option value="cost-desc">Sort: Credit Cost (High – Low)</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#57534E] dark:text-[#9CA3AF]">
          <span>
            Showing <strong className="text-[#18181B] dark:text-[#F4F1EA]">{filteredOffers.length}</strong> of{' '}
            {state.offers.length} peer skill offers
          </span>
          {(search || categoryFilter !== 'All' || levelFilter !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                onCategoryFilterChange('All');
                setLevelFilter('All');
              }}
              className="underline hover:text-[#0B5D51] dark:hover:text-[#2DD4BF]"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Offers Catalog Grid with Tilt3DCard & Holographic Foil */}
      {filteredOffers.length === 0 ? (
        <div className="border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] p-12 text-center">
          <p className="font-serif text-xl text-[#18181B] dark:text-[#F4F1EA]">
            No matching skill offers found
          </p>
          <p className="mt-1 text-sm text-[#57534E] dark:text-[#9CA3AF]">
            Adjust your category, difficulty level, or search query to inspect available peer sessions.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredOffers.map((offer, idx) => {
            const mentor = memberMap.get(offer.mentorId);
            const isOwnOffer = offer.mentorId === activeMember.id;
            const openSlots = offer.slots.filter(
              (s) => !s.isBooked && new Date(s.startTime).getTime() > nowMs
            );
            const isFullyBooked = openSlots.length === 0;

            const activeSlotId =
              selectedSlotByOffer[offer.id] &&
              openSlots.some((s) => s.id === selectedSlotByOffer[offer.id])
                ? selectedSlotByOffer[offer.id]
                : openSlots[0]?.id ?? '';

            return (
              <Tilt3DCard
                key={offer.id}
                maxTilt={7}
                liftOnHover
                style={{ animationDelay: `${Math.min(idx * 40, 320)}ms` }}
                className="stagger-item border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] hover:border-[#0B5D51]/70 dark:hover:border-[#2DD4BF]/65 hover:shadow-[0_20px_44px_-16px_rgba(11,93,81,0.24)] dark:hover:shadow-[0_20px_44px_-16px_rgba(45,212,191,0.22)] flex flex-col justify-between transition-colors"
              >
                {/* Card Top Specimen Header with Z-Space Depth */}
                <div className="preserve-3d p-5 space-y-3">
                  <div className="preserve-3d flex items-start justify-between gap-2">
                    <div className="z-pop-sm flex flex-wrap items-center gap-1.5">
                      <SerialStamp value={`NO.${String(idx + 1).padStart(2, '0')}`} />
                      <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-[#DCD7CC] dark:border-[#2A2E33] text-[#0B5D51] dark:text-[#2DD4BF]">
                        {offer.category}
                      </span>
                      <span className="px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider border border-[#DCD7CC] dark:border-[#2A2E33] text-[#57534E] dark:text-[#9CA3AF]">
                        {offer.level}
                      </span>
                    </div>

                    <div className="z-pop-md serial-stamp px-2.5 py-1 flex items-center gap-1 text-[#B45309] dark:text-[#F59E0B] border-[#B45309]/40 dark:border-[#F59E0B]/40 shrink-0 shadow-sm">
                      <Coins className="w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-12" aria-hidden="true" />
                      <span className="text-xs font-bold">{offer.creditCost} CR</span>
                    </div>
                  </div>

                  <div className="z-pop-md">
                    <h3 className="font-serif text-xl font-semibold text-[#18181B] dark:text-[#F4F1EA] leading-snug">
                      {offer.title}
                    </h3>
                    <p className="mt-1.5 text-xs sm:text-sm text-[#57534E] dark:text-[#9CA3AF] leading-relaxed">
                      {offer.description}
                    </p>
                  </div>

                  {/* Mentor & Rating Row */}
                  <div className="z-pop-sm pt-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 shrink-0 flex items-center justify-center font-mono text-[10px] font-bold border border-[#DCD7CC] dark:border-[#2A2E33] bg-[#F7F5F0] dark:bg-[#111315] text-[#18181B] dark:text-[#F4F1EA]">
                        {mentor?.monogram ?? '??'}
                      </span>
                      <span className="font-medium text-[#18181B] dark:text-[#F4F1EA] truncate">
                        {mentor?.name ?? 'Peer Mentor'}
                      </span>
                      {isOwnOffer && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono uppercase bg-[#B45309]/10 text-[#B45309] dark:bg-[#F59E0B]/15 dark:text-[#F59E0B] border border-[#B45309]/30">
                          <UserCheck className="w-2.5 h-2.5" aria-hidden="true" />
                          Yours
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1 text-[#B45309] dark:text-[#F59E0B]">
                        <Star className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                        <span className="font-semibold">
                          {offer.reviewCount > 0 ? offer.avgRating.toFixed(1) : 'New'}
                        </span>
                        <span className="text-[#57534E] dark:text-[#9CA3AF]">
                          ({offer.reviewCount})
                        </span>
                      </span>
                      <span className="text-[#DCD7CC] dark:text-[#2A2E33]">|</span>
                      <span className="inline-flex items-center gap-1 text-[#57534E] dark:text-[#9CA3AF]">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {offer.durationMins}m
                      </span>
                    </div>
                  </div>
                </div>

                {/* Perforated Ticket Stub Footer: Time Slots + Reserve Action */}
                <div className="relative z-10 perforated-divider p-4 sm:p-5 bg-[#F7F5F0]/75 dark:bg-[#111315]/70 space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className="uppercase tracking-wider text-[#57534E] dark:text-[#9CA3AF] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                      1-on-1 Time Slots
                    </span>
                    {isFullyBooked ? (
                      <span className="px-2 py-0.5 font-bold uppercase tracking-wider border border-[#BE123C]/40 bg-[#FFF1F2] text-[#BE123C] dark:bg-[#4C0519]/50 dark:text-[#FDA4AF] dark:border-[#F43F5E]/40">
                        Fully Booked
                      </span>
                    ) : (
                      <span className="text-[#0B5D51] dark:text-[#2DD4BF] font-semibold">
                        {openSlots.length} open
                      </span>
                    )}
                  </div>

                  {isFullyBooked ? (
                    <div className="p-2.5 border border-dashed border-[#BE123C]/35 dark:border-[#F43F5E]/35 text-xs font-mono text-[#BE123C] dark:text-[#FDA4AF] flex items-center gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>All scheduled 1-on-1 slots are currently reserved.</span>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-1.5" role="radiogroup" aria-label={`Available slots for ${offer.title}`}>
                      {openSlots.map((slot) => {
                        const { dayLabel, timeLabel } = formatShortSlot(slot.startTime);
                        const isSelected = activeSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() =>
                              setSelectedSlotByOffer((prev) => ({
                                ...prev,
                                [offer.id]: slot.id,
                              }))
                            }
                            className={`px-3 py-1.5 text-left text-xs font-mono tabular-nums border flex items-center justify-between active:scale-[0.99] transition-all ${
                              isSelected
                                ? 'border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51]/10 dark:bg-[#2DD4BF]/10 text-[#18181B] dark:text-[#F4F1EA] font-semibold'
                                : 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#FDFCF9] dark:bg-[#191C1F] text-[#57534E] dark:text-[#9CA3AF] hover:border-[#0B5D51]/50'
                            }`}
                          >
                            <span>{dayLabel}</span>
                            <span>{timeLabel}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={isFullyBooked}
                    onClick={() => handleBook(offer)}
                    className={`btn-shimmer w-full py-2.5 px-4 text-xs font-mono font-bold uppercase tracking-wider border focus:outline-none focus:ring-2 focus:ring-[#0B5D51] dark:focus:ring-[#2DD4BF] ${
                      isFullyBooked
                        ? 'border-[#DCD7CC] dark:border-[#2A2E33] bg-[#EFECE4] dark:bg-[#202428] text-[#57534E]/60 dark:text-[#9CA3AF]/50 cursor-not-allowed'
                        : isOwnOffer
                        ? 'border-[#B45309]/50 dark:border-[#F59E0B]/50 bg-[#FDFCF9] dark:bg-[#191C1F] text-[#B45309] dark:text-[#F59E0B] hover:bg-[#B45309]/10'
                        : 'border-[#0B5D51] dark:border-[#2DD4BF] bg-[#0B5D51] dark:bg-[#2DD4BF] text-white dark:text-[#111315]'
                    }`}
                  >
                    {isFullyBooked
                      ? 'Fully Booked — Unavailable'
                      : isOwnOffer
                      ? 'Your Offer (Self-Booking Blocked)'
                      : `Reserve Slot · ${offer.creditCost} CR`}
                  </button>
                </div>
              </Tilt3DCard>
            );
          })}
        </div>
      )}
    </div>
  );
};
