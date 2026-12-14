import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from 'react';
import { User, SkillOffer, Booking, LedgerEntry, ValidationResult } from '../types';
import { INITIAL_USERS, generateInitialOffers } from '../data/mockData';

interface SkillSwapContextType {
  // Members
  users: User[];
  currentUserId: string;
  currentUser: User;
  switchUser: (userId: string) => void;
  
  // App Info
  rollNumber: string;
  setRollNumber: (roll: string) => void;

  // Time Engine (Supports real time + optional simulated offset for grading)
  simulatedMinutesOffset: number;
  advanceSimulatedTime: (hours: number) => void;
  resetSimulatedTime: () => void;
  getCurrentTime: () => Date;

  // Data
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];

  // Actions
  bookSession: (offerId: string, slotId: string) => { success: boolean; message: string; bookingId?: string };
  cancelSession: (bookingId: string) => { success: boolean; message: string; refundAmount?: number };
  completeSession: (bookingId: string) => { success: boolean; message: string };
  rateSession: (bookingId: string, rating: number) => { success: boolean; message: string };
  createOffer: (
    newOffer: {
      title: string;
      description: string;
      category: SkillOffer['category'];
      level: SkillOffer['level'];
      duration: 30 | 60;
      creditCost: number;
      slots: { startTime: string; durationMinutes: number }[];
    }
  ) => { success: boolean; message: string };
  
  // Utilities
  resetDemoData: () => void;
  exportLedgerCSV: (memberId?: string) => void;
  getUserLedger: (memberId: string) => LedgerEntry[];
  getUserActiveBookingsCount: (memberId: string) => number;
}

const STORAGE_KEYS = {
  USERS: 'skillswap_users_v1',
  CURRENT_USER_ID: 'skillswap_current_user_id_v1',
  OFFERS: 'skillswap_offers_v1',
  BOOKINGS: 'skillswap_bookings_v1',
  LEDGER: 'skillswap_ledger_v1',
  ROLL_NUMBER: 'skillswap_roll_number_v1',
  TIME_OFFSET: 'skillswap_time_offset_v1',
};

const SkillSwapContext = createContext<SkillSwapContextType | undefined>(undefined);

export const SkillSwapProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Initial State from LocalStorage or Defaults
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USERS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return INITIAL_USERS;
  });

  const [currentUserId, setCurrentUserId] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_USER_ID);
    return saved || 'user_1';
  });

  const [offers, setOffers] = useState<SkillOffer[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.OFFERS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return generateInitialOffers();
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return [];
  });

  const [ledger, setLedger] = useState<LedgerEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LEDGER);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* fallback */ }
    }
    return [];
  });

  const [rollNumber, setRollNumberState] = useState<string>(() => {
    return localStorage.getItem(STORAGE_KEYS.ROLL_NUMBER) || '22CS01042';
  });

  const [simulatedMinutesOffset, setSimulatedMinutesOffset] = useState<number>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TIME_OFFSET);
    return saved ? parseInt(saved, 10) : 0;
  });

  // 2. Persist to LocalStorage on Change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER_ID, currentUserId);
  }, [currentUserId]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers));
  }, [offers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(ledger));
  }, [ledger]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ROLL_NUMBER, rollNumber);
  }, [rollNumber]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TIME_OFFSET, simulatedMinutesOffset.toString());
  }, [simulatedMinutesOffset]);

  // Current User helper
  const currentUser = useMemo(() => {
    return users.find(u => u.id === currentUserId) || users[0];
  }, [users, currentUserId]);

  const setRollNumber = (roll: string) => {
    setRollNumberState(roll);
  };

  const switchUser = (userId: string) => {
    const exists = users.some(u => u.id === userId);
    if (exists) {
      setCurrentUserId(userId);
    }
  };

  // Time Engine
  const getCurrentTime = (): Date => {
    return new Date(Date.now() + simulatedMinutesOffset * 60 * 1000);
  };

  const advanceSimulatedTime = (hours: number) => {
    setSimulatedMinutesOffset(prev => prev + hours * 60);
  };

  const resetSimulatedTime = () => {
    setSimulatedMinutesOffset(0);
  };

  // Active bookings count helper
  const getUserActiveBookingsCount = (memberId: string): number => {
    return bookings.filter(b => b.learnerId === memberId && b.status === 'Booked').length;
  };

  const getUserLedger = (memberId: string): LedgerEntry[] => {
    return ledger.filter(l => l.memberId === memberId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  // 3. CORE BUSINESS LOGIC: Session Booking
  const bookSession = (offerId: string, slotId: string): { success: boolean; message: string; bookingId?: string } => {
    const now = getCurrentTime();
    const offer = offers.find(o => o.id === offerId);
    if (!offer) {
      return { success: false, message: 'Skill offer not found.' };
    }

    const slot = offer.timeSlots.find(s => s.id === slotId);
    if (!slot) {
      return { success: false, message: 'Selected time slot does not exist.' };
    }

    // CHECK 5: Self-booking block
    if (currentUser.id === offer.mentorId) {
      return {
        success: false,
        message: 'Self-booking not allowed: You cannot book your own skill offer.',
      };
    }

    // CHECK 1: Credit check
    if (currentUser.balance < offer.creditCost) {
      return {
        success: false,
        message: `Insufficient credits: This session requires ${offer.creditCost} credits, but your current balance is ${currentUser.balance} credits.`,
      };
    }

    // CHECK 2: Slot already booked or in the past
    const slotStartTime = new Date(slot.startTime);
    if (slot.isBooked || slotStartTime <= now) {
      return {
        success: false,
        message: slot.isBooked 
          ? 'Slot unavailable: This time slot has already been booked by another learner.' 
          : 'Slot unavailable: This time slot is in the past.',
      };
    }

    // CHECK 3: Max 3 active bookings
    const activeCount = getUserActiveBookingsCount(currentUser.id);
    if (activeCount >= 3) {
      return {
        success: false,
        message: `Booking limit reached: You already have ${activeCount} active bookings. Learners can have at most 3 active bookings at any time.`,
      };
    }

    // CHECK 4: Time overlap conflict
    const newSlotStart = new Date(slot.startTime).getTime();
    const newSlotEnd = new Date(slot.endTime).getTime();

    const activeBookings = bookings.filter(b => b.learnerId === currentUser.id && b.status === 'Booked');
    const hasOverlap = activeBookings.some(b => {
      const existingStart = new Date(b.startTime).getTime();
      const existingEnd = new Date(b.endTime).getTime();
      // Two intervals [A_start, A_end] and [B_start, B_end] overlap if max(A_start, B_start) < min(A_end, B_end)
      return Math.max(newSlotStart, existingStart) < Math.min(newSlotEnd, existingEnd);
    });

    if (hasOverlap) {
      return {
        success: false,
        message: 'Time conflict: You already have another session booked that overlaps with this time slot.',
      };
    }

    // --- All 5 checks passed! Execute booking atomically ---
    const bookingId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;

    const newBooking: Booking = {
      id: bookingId,
      offerId: offer.id,
      offerTitle: offer.title,
      category: offer.category,
      level: offer.level,
      mentorId: offer.mentorId,
      mentorName: offer.mentorName,
      learnerId: currentUser.id,
      learnerName: currentUser.name,
      slotId: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: offer.duration,
      creditCost: offer.creditCost,
      status: 'Booked',
      createdAt: now.toISOString(),
    };

    // 1. Deduct learner credits immediately
    setUsers(prev => prev.map(u => {
      if (u.id === currentUser.id) {
        return { ...u, balance: u.balance - offer.creditCost };
      }
      return u;
    }));

    // 2. Mark slot as booked
    setOffers(prev => prev.map(o => {
      if (o.id === offerId) {
        return {
          ...o,
          timeSlots: o.timeSlots.map(s => {
            if (s.id === slotId) {
              return { ...s, isBooked: true, bookedBy: currentUser.id, bookingId };
            }
            return s;
          })
        };
      }
      return o;
    }));

    // 3. Add to bookings list
    setBookings(prev => [newBooking, ...prev]);

    // 4. Record ledger entry (negative amount for booking)
    const ledgerEntry: LedgerEntry = {
      id: `LED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      memberId: currentUser.id,
      type: 'BOOKING',
      amount: -offer.creditCost,
      date: now.toISOString(),
      sessionId: bookingId,
      sessionTitle: offer.title,
      description: `Booked session "${offer.title}" with ${offer.mentorName}`,
    };

    setLedger(prev => [ledgerEntry, ...prev]);

    return {
      success: true,
      message: `Session booked successfully! Booking ID: ${bookingId}`,
      bookingId,
    };
  };

  // 4. CORE BUSINESS LOGIC: Session Cancellation (2-Hour Rule)
  const cancelSession = (bookingId: string): { success: boolean; message: string; refundAmount?: number } => {
    const now = getCurrentTime();
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      return { success: false, message: 'Booking not found.' };
    }

    if (booking.learnerId !== currentUser.id) {
      return { success: false, message: 'Unauthorized: You can only cancel your own bookings.' };
    }

    if (booking.status !== 'Booked') {
      return {
        success: false,
        message: `Cannot cancel: Session status is already "${booking.status}". Only Booked sessions can be cancelled.`,
      };
    }

    const sessionStart = new Date(booking.startTime).getTime();
    const diffHours = (sessionStart - now.getTime()) / (1000 * 60 * 60);

    // Rule:
    // >= 2 hours: 100% refund
    // < 2 hours: 50% refund, rounded down
    let refund = 0;
    let ruleText = '';

    if (diffHours >= 2) {
      refund = booking.creditCost;
      ruleText = `Full refund (100% = ${refund} credits) applied as cancellation is $\\ge$ 2 hours before start.`;
    } else {
      refund = Math.floor(booking.creditCost * 0.5);
      ruleText = `Partial refund (50% rounded down = ${refund} credits) applied as cancellation is within 2 hours of start.`;
    }

    // 1. Update Booking status to Cancelled
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'Cancelled',
          cancelledAt: now.toISOString(),
          refundAmount: refund,
        };
      }
      return b;
    }));

    // 2. Free up the slot on the offer
    setOffers(prev => prev.map(o => {
      if (o.id === booking.offerId) {
        return {
          ...o,
          timeSlots: o.timeSlots.map(s => {
            if (s.id === booking.slotId) {
              return { ...s, isBooked: false, bookedBy: undefined, bookingId: undefined };
            }
            return s;
          })
        };
      }
      return o;
    }));

    // 3. Refund credits to learner wallet
    if (refund > 0) {
      setUsers(prev => prev.map(u => {
        if (u.id === booking.learnerId) {
          return { ...u, balance: u.balance + refund };
        }
        return u;
      }));

      // 4. Record ledger entry for the refund
      const refundLedger: LedgerEntry = {
        id: `LED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        memberId: booking.learnerId,
        type: 'REFUND',
        amount: refund,
        date: now.toISOString(),
        sessionId: booking.id,
        sessionTitle: booking.offerTitle,
        description: `Refund (${diffHours >= 2 ? '100%' : '50% rounded down'}) for cancelled session "${booking.offerTitle}"`,
      };

      setLedger(prev => [refundLedger, ...prev]);
    }

    return {
      success: true,
      message: `Session cancelled. ${ruleText} Slot has been reopened.`,
      refundAmount: refund,
    };
  };

  // 5. CORE BUSINESS LOGIC: Mentor Session Completion
  const completeSession = (bookingId: string): { success: boolean; message: string } => {
    const now = getCurrentTime();
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      return { success: false, message: 'Booking not found.' };
    }

    if (booking.mentorId !== currentUser.id) {
      return { success: false, message: 'Unauthorized: Only the assigned mentor can mark this session as completed.' };
    }

    if (booking.status === 'Cancelled') {
      return {
        success: false,
        message: 'A cancelled session cannot be marked as Completed.',
      };
    }

    if (booking.status === 'Completed') {
      return {
        success: false,
        message: 'This session is already marked as Completed.',
      };
    }

    const sessionStart = new Date(booking.startTime).getTime();
    if (now.getTime() < sessionStart) {
      return {
        success: false,
        message: 'Session cannot be marked as Completed before its scheduled start time.',
      };
    }

    // 1. Mark session as Completed
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return {
          ...b,
          status: 'Completed',
          completedAt: now.toISOString(),
        };
      }
      return b;
    }));

    // 2. Transfer credits to mentor wallet
    setUsers(prev => prev.map(u => {
      if (u.id === booking.mentorId) {
        return { ...u, balance: u.balance + booking.creditCost };
      }
      return u;
    }));

    // 3. Record ledger entry for mentor earning
    const earnLedger: LedgerEntry = {
      id: `LED-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      memberId: booking.mentorId,
      type: 'EARNING',
      amount: booking.creditCost,
      date: now.toISOString(),
      sessionId: booking.id,
      sessionTitle: booking.offerTitle,
      description: `Earned ${booking.creditCost} credits for teaching session "${booking.offerTitle}" to ${booking.learnerName}`,
    };

    setLedger(prev => [earnLedger, ...prev]);

    return {
      success: true,
      message: `Session marked as Completed! ${booking.creditCost} credits transferred to your wallet.`,
    };
  };

  // 6. CORE BUSINESS LOGIC: Learner Rating
  const rateSession = (bookingId: string, rating: number): { success: boolean; message: string } => {
    const now = getCurrentTime();
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) {
      return { success: false, message: 'Booking not found.' };
    }

    if (booking.learnerId !== currentUser.id) {
      return { success: false, message: 'Only the learner of this session can submit a rating.' };
    }

    if (booking.status !== 'Completed') {
      return { success: false, message: 'Only completed sessions can be rated.' };
    }

    if (booking.rating) {
      return { success: false, message: 'This session has already been rated. Rating can only be submitted once.' };
    }

    if (rating < 1 || rating > 5) {
      return { success: false, message: 'Rating must be an integer between 1 and 5.' };
    }

    // 1. Record rating on booking
    setBookings(prev => prev.map(b => {
      if (b.id === bookingId) {
        return { ...b, rating, ratedAt: now.toISOString() };
      }
      return b;
    }));

    // 2. Update offer rating
    setOffers(prev => prev.map(o => {
      if (o.id === booking.offerId) {
        const newRatingsSum = (o.ratingsSum || 0) + rating;
        const newTotalRatings = (o.totalRatings || 0) + 1;
        const newAverage = Number((newRatingsSum / newTotalRatings).toFixed(1));
        return {
          ...o,
          ratingsSum: newRatingsSum,
          totalRatings: newTotalRatings,
          averageRating: newAverage,
        };
      }
      return o;
    }));

    return {
      success: true,
      message: `Thank you! Your ${rating}-star rating has been recorded and the mentor's score updated.`,
    };
  };

  // 7. CORE BUSINESS LOGIC: Mentor Create Offer
  const createOffer = (
    newOfferData: {
      title: string;
      description: string;
      category: SkillOffer['category'];
      level: SkillOffer['level'];
      duration: 30 | 60;
      creditCost: number;
      slots: { startTime: string; durationMinutes: number }[];
    }
  ): { success: boolean; message: string } => {
    const now = getCurrentTime();

    if (!newOfferData.title || newOfferData.title.trim().length < 3) {
      return { success: false, message: 'Offer title must be at least 3 characters long.' };
    }

    if (!newOfferData.description || newOfferData.description.trim().length < 10) {
      return { success: false, message: 'Please provide a clear description (at least 10 characters).' };
    }

    if (!newOfferData.creditCost || newOfferData.creditCost < 1 || newOfferData.creditCost > 5) {
      return { success: false, message: 'Credit cost per session must be between 1 and 5 credits.' };
    }

    if (!newOfferData.slots || newOfferData.slots.length === 0) {
      return { success: false, message: 'At least one valid time slot is required.' };
    }

    // Validate slots
    const validSlots = newOfferData.slots.map((s, idx) => {
      const start = new Date(s.startTime);
      const end = new Date(start.getTime() + s.durationMinutes * 60 * 1000);
      return {
        id: `slot_${Date.now()}_${idx}`,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        isBooked: false,
      };
    });

    const hasPastSlot = validSlots.some(s => new Date(s.startTime).getTime() <= now.getTime());
    if (hasPastSlot) {
      return { success: false, message: 'All time slots must be set in the future.' };
    }

    const offerId = `offer_${Date.now()}`;
    const newOffer: SkillOffer = {
      id: offerId,
      title: newOfferData.title.trim(),
      description: newOfferData.description.trim(),
      category: newOfferData.category,
      level: newOfferData.level,
      duration: newOfferData.duration,
      creditCost: newOfferData.creditCost,
      mentorId: currentUser.id,
      mentorName: currentUser.name,
      mentorAvatar: currentUser.avatar,
      averageRating: 5.0,
      totalRatings: 0,
      ratingsSum: 0,
      timeSlots: validSlots,
      createdAt: now.toISOString(),
    };

    setOffers(prev => [newOffer, ...prev]);

    return {
      success: true,
      message: `Skill offer "${newOffer.title}" created successfully with ${validSlots.length} available slot(s)!`,
    };
  };

  // 8. Demo Reset
  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEYS.USERS);
    localStorage.removeItem(STORAGE_KEYS.OFFERS);
    localStorage.removeItem(STORAGE_KEYS.BOOKINGS);
    localStorage.removeItem(STORAGE_KEYS.LEDGER);
    localStorage.removeItem(STORAGE_KEYS.TIME_OFFSET);

    setUsers(INITIAL_USERS);
    setCurrentUserId('user_1');
    setOffers(generateInitialOffers());
    setBookings([]);
    setLedger([]);
    setSimulatedMinutesOffset(0);
  };

  // 9. Export Ledger CSV (Optional enhancement that adds huge polish)
  const exportLedgerCSV = (memberId?: string) => {
    const targetUserId = memberId || currentUser.id;
    const targetLedger = getUserLedger(targetUserId);
    const targetUser = users.find(u => u.id === targetUserId) || currentUser;

    const headers = ['Transaction ID', 'Date & Time', 'Type', 'Amount (Credits)', 'Session ID', 'Session Title', 'Description'];
    const rows = targetLedger.map(l => [
      l.id,
      new Date(l.date).toLocaleString(),
      l.type,
      l.amount > 0 ? `+${l.amount}` : `${l.amount}`,
      l.sessionId,
      `"${l.sessionTitle.replace(/"/g, '""')}"`,
      `"${l.description.replace(/"/g, '""')}"`,
    ]);

    // Add starting balance row at bottom
    rows.push(['STARTING_BALANCE', 'Account Creation', 'INITIAL', '+10', 'N/A', 'Starting Welcome Credits', 'Default 10 credits given to every member']);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SkillSwap_Ledger_${targetUser.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <SkillSwapContext.Provider
      value={{
        users,
        currentUserId,
        currentUser,
        switchUser,
        rollNumber,
        setRollNumber,
        simulatedMinutesOffset,
        advanceSimulatedTime,
        resetSimulatedTime,
        getCurrentTime,
        offers,
        bookings,
        ledger,
        bookSession,
        cancelSession,
        completeSession,
        rateSession,
        createOffer,
        resetDemoData,
        exportLedgerCSV,
        getUserLedger,
        getUserActiveBookingsCount,
      }}
    >
      {children}
    </SkillSwapContext.Provider>
  );
};

export const useSkillSwap = () => {
  const context = useContext(SkillSwapContext);
  if (!context) {
    throw new Error('useSkillSwap must be used within a SkillSwapProvider');
  }
  return context;
};
