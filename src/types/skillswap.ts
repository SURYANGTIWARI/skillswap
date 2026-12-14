export type ThemeMode = 'light' | 'dark';

export type NavTab =
  | 'landing'
  | 'marketplace'
  | 'wallet'
  | 'sessions'
  | 'mentor-desk'
  | 'leaderboard';

export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Music'
  | 'Languages'
  | 'Academics'
  | 'Career';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerEntryType =
  | 'Initial Grant'
  | 'Booking'
  | 'Refund'
  | 'Earning';

export interface Member {
  id: string;
  name: string;
  monogram: string;
  department: string;
  year: string;
  bio: string;
  initialCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO 8601 timestamp
  isBooked: boolean;
  bookingId?: string;
  bookedByMemberId?: string;
}

export interface SkillOffer {
  id: string;
  mentorId: string;
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMins: 30 | 60;
  creditCost: number; // 1 to 5
  slots: TimeSlot[];
  ratings: number[];
  avgRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., BK-2048
  offerId: string;
  offerTitle: string;
  category: SkillCategory;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  slotId: string;
  startTime: string;
  durationMins: 30 | 60;
  creditCost: number;
  status: BookingStatus;
  ratingSubmitted?: number;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  refundAmount?: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  timestamp: string;
  type: LedgerEntryType;
  amount: number; // Positive or negative integer
  relatedId: string; // Booking ID or Offer/Grant ref
  description: string;
}

export interface FeedbackNotice {
  id: string;
  kind: 'success' | 'error' | 'info';
  title: string;
  detail: string;
}

export interface SkillSwapState {
  version: number;
  theme: ThemeMode;
  activeMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  nextBookingSeq: number;
  lastNotice: FeedbackNotice | null;
}

export interface PublishOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  durationMins: 30 | 60;
  creditCost: number;
  slotTimes: string[]; // ISO strings
}
