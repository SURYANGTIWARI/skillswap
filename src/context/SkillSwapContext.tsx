import React, { createContext, useContext, useEffect, useReducer } from 'react';
import {
  Booking,
  FeedbackNotice,
  LedgerEntry,
  Member,
  PublishOfferInput,
  SkillOffer,
  SkillSwapState,
  ThemeMode,
} from '../types/skillswap';
import { createSeedState } from '../data/seedData';

const STORAGE_KEY = 'skillswap_clearinghouse_v1';

export function getMemberLedger(ledger: LedgerEntry[], memberId: string): LedgerEntry[] {
  return ledger
    .filter((entry) => entry.memberId === memberId)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

/**
 * Single Source of Truth for credit balance:
 * Initial Grant (10) + post-grant net activity === sum(all member ledger entries)
 */
export function getMemberAccounting(ledger: LedgerEntry[], memberId: string) {
  const entries = ledger.filter((e) => e.memberId === memberId);
  const initialGrant = entries
    .filter((e) => e.type === 'Initial Grant')
    .reduce((sum, e) => sum + e.amount, 0);
  const postGrantNet = entries
    .filter((e) => e.type !== 'Initial Grant')
    .reduce((sum, e) => sum + e.amount, 0);
  const totalBalance = initialGrant + postGrantNet;

  return {
    initialGrant,
    postGrantNet,
    totalBalance,
  };
}

export function getMemberBalance(ledger: LedgerEntry[], memberId: string): number {
  return getMemberAccounting(ledger, memberId).totalBalance;
}

type Action =
  | { type: 'SET_THEME'; theme: ThemeMode }
  | { type: 'SWITCH_MEMBER'; memberId: string }
  | { type: 'RESET_DEMO' }
  | { type: 'CLEAR_NOTICE' }
  | { type: 'SET_NOTICE'; notice: FeedbackNotice }
  | { type: 'BOOK_SESSION'; offerId: string; slotId: string; nowMs: number }
  | { type: 'CANCEL_BOOKING'; bookingId: string; nowMs: number }
  | { type: 'COMPLETE_BOOKING'; bookingId: string; nowMs: number }
  | { type: 'RATE_BOOKING'; bookingId: string; rating: number }
  | { type: 'PUBLISH_OFFER'; input: PublishOfferInput; nowMs: number }
  | { type: 'DELETE_OFFER'; offerId: string };

function makeNotice(
  kind: FeedbackNotice['kind'],
  title: string,
  detail: string
): FeedbackNotice {
  return {
    id: `ntc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    kind,
    title,
    detail,
  };
}

function skillSwapReducer(state: SkillSwapState, action: Action): SkillSwapState {
  switch (action.type) {
    case 'SET_THEME':
      return { ...state, theme: action.theme };

    case 'SWITCH_MEMBER': {
      const target = state.members.find((m) => m.id === action.memberId);
      if (!target) return state;
      return {
        ...state,
        activeMemberId: action.memberId,
        lastNotice: makeNotice(
          'info',
          `Switched Credential to ${target.name}`,
          `Active balance: ${getMemberBalance(state.ledger, target.id)} credits`
        ),
      };
    }

    case 'RESET_DEMO': {
      const fresh = createSeedState(state.theme);
      return {
        ...fresh,
        lastNotice: makeNotice(
          'info',
          'Clearinghouse Demo Restored',
          'All wallets, 14 offers, and pre-seeded test sessions reset to initial state.'
        ),
      };
    }

    case 'CLEAR_NOTICE':
      return { ...state, lastNotice: null };

    case 'SET_NOTICE':
      return { ...state, lastNotice: action.notice };

    case 'BOOK_SESSION': {
      const { offerId, slotId, nowMs } = action;
      const learner = state.members.find((m) => m.id === state.activeMemberId);
      const offer = state.offers.find((o) => o.id === offerId);
      if (!learner || !offer) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Booking Blocked', 'Offer or member not found.'),
        };
      }

      // Block 5: Self-booking
      if (offer.mentorId === learner.id) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Self-booking blocked',
            'Self-booking blocked: you cannot book your own offer.'
          ),
        };
      }

      // Block 2: Slot availability or past timestamp
      const slot = offer.slots.find((s) => s.id === slotId);
      const slotStartMs = slot ? new Date(slot.startTime).getTime() : 0;
      if (!slot || slot.isBooked || slotStartMs <= nowMs) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Slot Unavailable',
            'Slot unavailable or already in the past.'
          ),
        };
      }

      // Block 1: Insufficient credits
      const currentBalance = getMemberBalance(state.ledger, learner.id);
      if (currentBalance < offer.creditCost) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Insufficient Credits',
            `Insufficient credits: you need ${offer.creditCost} credits (you have ${currentBalance}).`
          ),
        };
      }

      // Block 3: Max 3 active ('Booked') sessions
      const activeBookings = state.bookings.filter(
        (b) => b.learnerId === learner.id && b.status === 'Booked'
      );
      if (activeBookings.length >= 3) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Booking Limit Reached',
            'Booking limit reached: maximum 3 active bookings allowed.'
          ),
        };
      }

      // Block 4: Schedule overlap check [startTime, startTime + duration]
      const slotEndMs = slotStartMs + offer.durationMins * 60_000;
      const conflict = activeBookings.find((b) => {
        const bStart = new Date(b.startTime).getTime();
        const bEnd = bStart + b.durationMins * 60_000;
        return slotStartMs < bEnd && bStart < slotEndMs;
      });
      if (conflict) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Schedule Conflict',
            `Schedule conflict: overlaps with an existing booking (${conflict.id} · ${conflict.offerTitle}).`
          ),
        };
      }

      const mentor = state.members.find((m) => m.id === offer.mentorId);
      const bookingId = `BK-${state.nextBookingSeq}`;
      const nowIso = new Date(nowMs).toISOString();

      const newBooking: Booking = {
        id: bookingId,
        offerId: offer.id,
        offerTitle: offer.title,
        category: offer.category,
        mentorId: offer.mentorId,
        mentorName: mentor ? mentor.name : 'Mentor',
        learnerId: learner.id,
        learnerName: learner.name,
        slotId: slot.id,
        startTime: slot.startTime,
        durationMins: offer.durationMins,
        creditCost: offer.creditCost,
        status: 'Booked',
        createdAt: nowIso,
      };

      const newLedgerEntry: LedgerEntry = {
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: learner.id,
        timestamp: nowIso,
        type: 'Booking',
        amount: -offer.creditCost,
        relatedId: bookingId,
        description: `Booked: ${offer.title} (${mentor?.name ?? 'Mentor'})`,
      };

      const updatedOffers = state.offers.map((o) =>
        o.id !== offer.id
          ? o
          : {
              ...o,
              slots: o.slots.map((s) =>
                s.id !== slot.id
                  ? s
                  : {
                      ...s,
                      isBooked: true,
                      bookingId,
                      bookedByMemberId: learner.id,
                    }
              ),
            }
      );

      return {
        ...state,
        offers: updatedOffers,
        bookings: [newBooking, ...state.bookings],
        ledger: [newLedgerEntry, ...state.ledger],
        nextBookingSeq: state.nextBookingSeq + 1,
        lastNotice: makeNotice(
          'success',
          `Confirmed · Stub ${bookingId}`,
          `${offer.title} booked for ${offer.creditCost} credit${offer.creditCost > 1 ? 's' : ''}. New balance: ${currentBalance - offer.creditCost} CR.`
        ),
      };
    }

    case 'CANCEL_BOOKING': {
      const { bookingId, nowMs } = action;
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Not Found', 'Booking record not found.'),
        };
      }
      if (booking.learnerId !== state.activeMemberId) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Unauthorized', 'Only the learner can cancel this booking.'),
        };
      }
      if (booking.status !== 'Booked') {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Cancellation Blocked',
            `Only active Booked sessions can be cancelled (current status: ${booking.status}).`
          ),
        };
      }

      const startMs = new Date(booking.startTime).getTime();
      const diffMs = startMs - nowMs;
      const twoHoursMs = 2 * 3_600_000;
      const isFullRefund = diffMs >= twoHoursMs;
      const refundAmount = isFullRefund
        ? booking.creditCost
        : Math.floor(booking.creditCost / 2);

      const nowIso = new Date(nowMs).toISOString();

      const updatedBookings = state.bookings.map((b) =>
        b.id !== booking.id
          ? b
          : {
              ...b,
              status: 'Cancelled' as const,
              cancelledAt: nowIso,
              refundAmount,
            }
      );

      // Reopen the time slot so it becomes bookable again
      const updatedOffers = state.offers.map((o) =>
        o.id !== booking.offerId
          ? o
          : {
              ...o,
              slots: o.slots.map((s) =>
                s.id !== booking.slotId
                  ? s
                  : {
                      ...s,
                      isBooked: false,
                      bookingId: undefined,
                      bookedByMemberId: undefined,
                    }
              ),
            }
      );

      const refundEntry: LedgerEntry = {
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: booking.learnerId,
        timestamp: nowIso,
        type: 'Refund',
        amount: refundAmount,
        relatedId: booking.id,
        description: isFullRefund
          ? `100% Refund (>= 2h notice): ${booking.offerTitle}`
          : `50% Floor Refund (< 2h notice): ${booking.offerTitle}`,
      };

      return {
        ...state,
        offers: updatedOffers,
        bookings: updatedBookings,
        ledger: [refundEntry, ...state.ledger],
        lastNotice: makeNotice(
          'info',
          `Cancelled ${booking.id}`,
          `${isFullRefund ? '100% full refund' : '50% rounded-down refund'} applied: +${refundAmount} CR credited & slot reopened.`
        ),
      };
    }

    case 'COMPLETE_BOOKING': {
      const { bookingId, nowMs } = action;
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Not Found', 'Booking not found.'),
        };
      }
      if (booking.mentorId !== state.activeMemberId) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Unauthorized',
            'Only the assigned mentor can mark this session completed.'
          ),
        };
      }
      if (booking.status === 'Cancelled') {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Cannot Complete Cancelled Session',
            `Session ${booking.id} was cancelled and cannot be marked as completed.`
          ),
        };
      }
      if (booking.status === 'Completed') {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Already Completed',
            `Session ${booking.id} is already completed.`
          ),
        };
      }

      const startMs = new Date(booking.startTime).getTime();
      if (nowMs < startMs) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Session Has Not Started',
            `Cannot mark ${booking.id} as completed before its scheduled start time.`
          ),
        };
      }

      const nowIso = new Date(nowMs).toISOString();
      const updatedBookings = state.bookings.map((b) =>
        b.id !== booking.id
          ? b
          : {
              ...b,
              status: 'Completed' as const,
              completedAt: nowIso,
            }
      );

      const earningEntry: LedgerEntry = {
        id: `led-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        memberId: booking.mentorId,
        timestamp: nowIso,
        type: 'Earning',
        amount: booking.creditCost,
        relatedId: booking.id,
        description: `Completed session taught to ${booking.learnerName}: ${booking.offerTitle}`,
      };

      return {
        ...state,
        bookings: updatedBookings,
        ledger: [earningEntry, ...state.ledger],
        lastNotice: makeNotice(
          'success',
          `Completed · +${booking.creditCost} CR`,
          `Transferred ${booking.creditCost} credits to your wallet for ${booking.id}.`
        ),
      };
    }

    case 'RATE_BOOKING': {
      const { bookingId, rating } = action;
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return state;

      if (booking.learnerId !== state.activeMemberId) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Rating Blocked', 'Only the learner can rate this session.'),
        };
      }
      if (booking.status !== 'Completed') {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Rating Blocked', 'Only Completed sessions can be rated.'),
        };
      }
      if (booking.ratingSubmitted !== undefined) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Already Rated', 'This session has already been rated once.'),
        };
      }
      if (rating < 1 || rating > 5) return state;

      const updatedBookings = state.bookings.map((b) =>
        b.id !== booking.id ? b : { ...b, ratingSubmitted: rating }
      );

      const updatedOffers = state.offers.map((o) => {
        if (o.id !== booking.offerId) return o;
        const nextRatings = [...o.ratings, rating];
        const sum = nextRatings.reduce((acc, r) => acc + r, 0);
        const avg = Math.round((sum / nextRatings.length) * 100) / 100;
        return {
          ...o,
          ratings: nextRatings,
          avgRating: avg,
          reviewCount: nextRatings.length,
        };
      });

      return {
        ...state,
        bookings: updatedBookings,
        offers: updatedOffers,
        lastNotice: makeNotice(
          'success',
          `Rated ${rating} / 5 Stars`,
          `Recorded verified review for ${booking.offerTitle} (${booking.id}).`
        ),
      };
    }

    case 'PUBLISH_OFFER': {
      const { input, nowMs } = action;
      const title = input.title.trim();
      const description = input.description.trim();

      if (!title || title.length < 4) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Invalid Title', 'Offer title must be at least 4 characters.'),
        };
      }
      if (!description || description.length < 10) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Invalid Description', 'Please provide a concise description (10+ characters).'),
        };
      }
      if (input.creditCost < 1 || input.creditCost > 5 || !Number.isInteger(input.creditCost)) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Invalid Credit Cost', 'Credit cost must be between 1 and 5.'),
        };
      }
      if (input.slotTimes.length === 0) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Missing Time Slots', 'Add at least 1 future date/time slot.'),
        };
      }

      const validFutureSlots = input.slotTimes.filter((iso) => {
        const ms = new Date(iso).getTime();
        return !Number.isNaN(ms) && ms > nowMs;
      });
      if (validFutureSlots.length !== input.slotTimes.length) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Past Time Slot Rejected',
            'All published session slots must be strictly in the future.'
          ),
        };
      }

      const uniqueSortedSlots = Array.from(new Set(validFutureSlots)).sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
      );

      const newOfferId = `off-${Date.now()}`;
      const newOffer: SkillOffer = {
        id: newOfferId,
        mentorId: state.activeMemberId,
        title,
        description,
        category: input.category,
        level: input.level,
        durationMins: input.durationMins,
        creditCost: input.creditCost,
        slots: uniqueSortedSlots.map((iso, idx) => ({
          id: `slot-${newOfferId}-${idx + 1}`,
          startTime: iso,
          isBooked: false,
        })),
        ratings: [],
        avgRating: 0,
        reviewCount: 0,
        createdAt: new Date(nowMs).toISOString(),
      };

      return {
        ...state,
        offers: [newOffer, ...state.offers],
        lastNotice: makeNotice(
          'success',
          'Skill Offer Published',
          `"${title}" is now live in the Marketplace with ${uniqueSortedSlots.length} open slot${uniqueSortedSlots.length > 1 ? 's' : ''}.`
        ),
      };
    }

    case 'DELETE_OFFER': {
      const offer = state.offers.find((o) => o.id === action.offerId);
      if (!offer) {
        return {
          ...state,
          lastNotice: makeNotice('error', 'Offer Not Found', 'The selected offer could not be found.'),
        };
      }
      if (offer.mentorId !== state.activeMemberId) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Unauthorized',
            'You can only delete skill offers you published.'
          ),
        };
      }

      const hasActiveBooked = state.bookings.some(
        (b) => b.offerId === offer.id && b.status === 'Booked'
      );
      if (hasActiveBooked) {
        return {
          ...state,
          lastNotice: makeNotice(
            'error',
            'Deletion Blocked',
            'Cannot delete offer with active booked sessions'
          ),
        };
      }

      return {
        ...state,
        offers: state.offers.filter((o) => o.id !== offer.id),
        lastNotice: makeNotice(
          'success',
          'Offer Deleted',
          `"${offer.title}" has been removed from the Marketplace.`
        ),
      };
    }

    default:
      return state;
  }
}

function loadInitialState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (
        parsed &&
        parsed.version === 1 &&
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.offers) &&
        Array.isArray(parsed.bookings) &&
        Array.isArray(parsed.ledger)
      ) {
        return { ...parsed, lastNotice: null };
      }
    }
  } catch {
    // Fall back to fresh seed state on malformed storage
  }
  return createSeedState('light');
}

interface SkillSwapContextValue {
  state: SkillSwapState;
  activeMember: Member;
  activeBalance: number;
  setTheme: (theme: ThemeMode) => void;
  switchMember: (memberId: string) => void;
  resetDemo: () => void;
  clearNotice: () => void;
  bookSession: (offerId: string, slotId: string) => boolean;
  cancelBooking: (bookingId: string) => void;
  completeBooking: (bookingId: string) => void;
  rateBooking: (bookingId: string, rating: number) => void;
  publishOffer: (input: PublishOfferInput) => boolean;
  deleteOffer: (offerId: string) => void;
}

const SkillSwapContext = createContext<SkillSwapContextValue | null>(null);

export const SkillSwapProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(skillSwapReducer, undefined, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastNotice: null }));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.theme]);

  useEffect(() => {
    if (!state.lastNotice) return;
    const timer = window.setTimeout(() => {
      dispatch({ type: 'CLEAR_NOTICE' });
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [state.lastNotice]);

  const activeMember =
    state.members.find((m) => m.id === state.activeMemberId) ?? state.members[0];
  const activeBalance = getMemberBalance(state.ledger, activeMember.id);

  const bookSession = (offerId: string, slotId: string): boolean => {
    const nowMs = Date.now();
    const prevCount = state.bookings.length;
    dispatch({ type: 'BOOK_SESSION', offerId, slotId, nowMs });
    // Quick pre-check to let modal know if booking succeeded so it can close cleanly
    const offer = state.offers.find((o) => o.id === offerId);
    const slot = offer?.slots.find((s) => s.id === slotId);
    if (!offer || !slot || offer.mentorId === activeMember.id || slot.isBooked) return false;
    if (new Date(slot.startTime).getTime() <= nowMs) return false;
    if (activeBalance < offer.creditCost) return false;
    const activeBookings = state.bookings.filter(
      (b) => b.learnerId === activeMember.id && b.status === 'Booked'
    );
    if (activeBookings.length >= 3) return false;
    const slotStart = new Date(slot.startTime).getTime();
    const slotEnd = slotStart + offer.durationMins * 60_000;
    const overlaps = activeBookings.some((b) => {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = bStart + b.durationMins * 60_000;
      return slotStart < bEnd && bStart < slotEnd;
    });
    void prevCount;
    return !overlaps;
  };

  const publishOffer = (input: PublishOfferInput): boolean => {
    const nowMs = Date.now();
    if (!input.title.trim() || input.title.trim().length < 4) {
      dispatch({ type: 'PUBLISH_OFFER', input, nowMs });
      return false;
    }
    if (!input.description.trim() || input.description.trim().length < 10) {
      dispatch({ type: 'PUBLISH_OFFER', input, nowMs });
      return false;
    }
    if (input.creditCost < 1 || input.creditCost > 5 || input.slotTimes.length === 0) {
      dispatch({ type: 'PUBLISH_OFFER', input, nowMs });
      return false;
    }
    const allFuture = input.slotTimes.every((iso) => {
      const ms = new Date(iso).getTime();
      return !Number.isNaN(ms) && ms > nowMs;
    });
    dispatch({ type: 'PUBLISH_OFFER', input, nowMs });
    return allFuture;
  };

  return (
    <SkillSwapContext.Provider
      value={{
        state,
        activeMember,
        activeBalance,
        setTheme: (theme) => dispatch({ type: 'SET_THEME', theme }),
        switchMember: (memberId) => dispatch({ type: 'SWITCH_MEMBER', memberId }),
        resetDemo: () => dispatch({ type: 'RESET_DEMO' }),
        clearNotice: () => dispatch({ type: 'CLEAR_NOTICE' }),
        bookSession,
        cancelBooking: (bookingId) =>
          dispatch({ type: 'CANCEL_BOOKING', bookingId, nowMs: Date.now() }),
        completeBooking: (bookingId) =>
          dispatch({ type: 'COMPLETE_BOOKING', bookingId, nowMs: Date.now() }),
        rateBooking: (bookingId, rating) =>
          dispatch({ type: 'RATE_BOOKING', bookingId, rating }),
        publishOffer,
        deleteOffer: (offerId) => dispatch({ type: 'DELETE_OFFER', offerId }),
      }}
    >
      {children}
    </SkillSwapContext.Provider>
  );
};

export function useSkillSwap(): SkillSwapContextValue {
  const ctx = useContext(SkillSwapContext);
  if (!ctx) throw new Error('useSkillSwap must be used inside SkillSwapProvider');
  return ctx;
}
