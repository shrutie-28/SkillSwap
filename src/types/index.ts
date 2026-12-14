export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type Category = 
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Music'
  | 'Academic'
  | 'Marketing';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  bio: string;
  balance: number; // starts at 10
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO 8601 string
  endTime: string;   // ISO 8601 string
  isBooked: boolean;
  bookedBy?: string; // userId
  bookingId?: string;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  category: Category;
  level: SkillLevel;
  duration: 30 | 60; // in minutes
  creditCost: number; // 1 to 5
  mentorId: string;
  mentorName: string;
  mentorAvatar: string;
  averageRating: number;
  totalRatings: number;
  ratingsSum: number;
  timeSlots: TimeSlot[];
  createdAt: string;
}

export type LedgerEntryType = 'BOOKING' | 'REFUND' | 'EARNING';

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerEntryType;
  amount: number; // Negative for BOOKING, positive for REFUND and EARNING
  date: string; // ISO string
  sessionId: string; // references bookingId
  sessionTitle: string;
  description: string;
}

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export interface Booking {
  id: string; // Unique booking ID, e.g. "BK-1042"
  offerId: string;
  offerTitle: string;
  category: Category;
  level: SkillLevel;
  mentorId: string;
  mentorName: string;
  learnerId: string;
  learnerName: string;
  slotId: string;
  startTime: string; // ISO
  endTime: string;   // ISO
  duration: 30 | 60;
  creditCost: number;
  status: BookingStatus;
  createdAt: string;
  cancelledAt?: string;
  refundAmount?: number;
  completedAt?: string;
  rating?: number;
  ratedAt?: string;
}

export interface ValidationResult {
  valid: boolean;
  message?: string;
  code?: 'INSUFFICIENT_CREDITS' | 'SLOT_UNAVAILABLE' | 'LIMIT_REACHED' | 'TIME_OVERLAP' | 'SELF_BOOKING';
}
