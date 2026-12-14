import React, { useState } from 'react';
import { SkillOffer, TimeSlot } from '../../types';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { 
  X, 
  Calendar, 
  Clock, 
  Coins, 
  AlertCircle, 
  CheckCircle2, 
  User as UserIcon, 
  ArrowRight,
  Sparkles,
  ShieldAlert
} from 'lucide-react';

interface BookingModalProps {
  offer: SkillOffer | null;
  onClose: () => void;
  onViewMySessions: () => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ 
  offer, 
  onClose,
  onViewMySessions 
}) => {
  const { 
    currentUser, 
    bookSession, 
    getCurrentTime, 
    getUserActiveBookingsCount,
    bookings 
  } = useSkillSwap();

  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successReceipt, setSuccessReceipt] = useState<{
    bookingId: string;
    slot: TimeSlot;
  } | null>(null);

  if (!offer) return null;

  const now = getCurrentTime();
  const activeBookingsCount = getUserActiveBookingsCount(currentUser.id);
  const isOwnOffer = currentUser.id === offer.mentorId;
  const hasInsufficientCredits = currentUser.balance < offer.creditCost;
  const hasMaxBookings = activeBookingsCount >= 3;

  // Filter slots
  const validSlots = offer.timeSlots.filter(s => {
    const start = new Date(s.startTime);
    return !s.isBooked && start.getTime() > now.getTime();
  });

  const handleSelectSlot = (slot: TimeSlot) => {
    setSelectedSlotId(slot.id);
    setErrorMessage('');

    // Pre-check for time overlap warning
    const slotStart = new Date(slot.startTime).getTime();
    const slotEnd = new Date(slot.endTime).getTime();

    const activeBookings = bookings.filter(b => b.learnerId === currentUser.id && b.status === 'Booked');
    const overlap = activeBookings.find(b => {
      const bStart = new Date(b.startTime).getTime();
      const bEnd = new Date(b.endTime).getTime();
      return Math.max(slotStart, bStart) < Math.min(slotEnd, bEnd);
    });

    if (overlap) {
      setErrorMessage(`Notice: This slot conflicts with your booked session "${overlap.offerTitle}" at ${new Date(overlap.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`);
    }
  };

  const handleConfirmBooking = () => {
    if (!selectedSlotId) {
      setErrorMessage('Please select a time slot to book.');
      return;
    }

    const res = bookSession(offer.id, selectedSlotId);
    if (!res.success) {
      setErrorMessage(res.message);
    } else {
      const slot = offer.timeSlots.find(s => s.id === selectedSlotId)!;
      setSuccessReceipt({
        bookingId: res.bookingId!,
        slot,
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 transition-all">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md border border-brand-200/60">
              Session Reservation
            </span>
            <h3 className="font-display text-lg font-bold text-slate-900 truncate max-w-md mt-1">
              {offer.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-all duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {successReceipt ? (
            /* Booking Confirmation Receipt */
            <div className="text-center space-y-5 py-2">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner border border-emerald-200">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div>
                <h4 className="font-display text-xl font-extrabold text-slate-900">Session Confirmed!</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Your credits have been debited to the system audit escrow and your time slot is locked in.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4.5 text-left space-y-2.5 text-xs shadow-2xs">
                <div className="flex justify-between items-center pb-2.5 border-b border-slate-200/80">
                  <span className="text-slate-500 font-medium">Booking Reference</span>
                  <span className="font-mono font-bold text-brand-600 text-xs bg-brand-50 px-2 py-0.5 rounded border border-brand-200">
                    {successReceipt.bookingId}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Skill Offer</span>
                  <span className="font-semibold text-slate-900 truncate max-w-[240px]">{offer.title}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Mentor</span>
                  <span className="font-semibold text-slate-900">{offer.mentorName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Scheduled Time</span>
                  <span className="font-semibold text-slate-900 font-mono text-[11px]">
                    {new Date(successReceipt.slot.startTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })},{' '}
                    {new Date(successReceipt.slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2.5 border-t border-slate-200/80">
                  <span className="text-slate-500 font-medium">Debit Amount</span>
                  <span className="font-mono font-extrabold text-rose-600">-{offer.creditCost} Credits</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-medium">Remaining Wallet Balance</span>
                  <span className="font-mono font-extrabold text-slate-900">{currentUser.balance} Credits</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-50 active:scale-95 transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onViewMySessions();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition shadow-sm hover:shadow-brand-500/20"
                >
                  <span>Go to My Sessions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mentor & Offer summary */}
              <div className="flex items-center gap-3.5 p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/80">
                <img
                  src={offer.mentorAvatar}
                  alt={offer.mentorName}
                  className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-xs"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Instructor</p>
                  <p className="text-sm font-bold text-slate-900 truncate">{offer.mentorName}</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-brand-50 border border-brand-200 text-brand-700 font-mono font-extrabold text-sm shadow-2xs">
                    <Coins className="w-3.5 h-3.5 text-amber-500" />
                    {offer.creditCost} Credits
                  </span>
                  <p className="text-[10px] text-slate-400 mt-0.5">{offer.duration} min session</p>
                </div>
              </div>

              {/* Pre-validation warnings */}
              {isOwnOffer && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-900">
                  <ShieldAlert className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Self-booking blocked: </span>
                    You are the mentor of this offer. You cannot book your own session.
                  </div>
                </div>
              )}

              {!isOwnOffer && hasInsufficientCredits && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Insufficient balance: </span>
                    This session costs {offer.creditCost} credits, but your wallet only has {currentUser.balance} credits.
                  </div>
                </div>
              )}

              {!isOwnOffer && hasMaxBookings && (
                <div className="p-3.5 bg-purple-50 border border-purple-200 rounded-xl flex items-start gap-2.5 text-xs text-purple-900">
                  <AlertCircle className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Booking limit reached: </span>
                    You already have 3 active bookings. You must complete or cancel an existing session before booking another.
                  </div>
                </div>
              )}

              {/* Slot Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Select Time Slot
                  </label>
                  <span className="text-[11px] text-slate-400 font-medium">
                    {validSlots.length} slot{validSlots.length !== 1 ? 's' : ''} available
                  </span>
                </div>

                {validSlots.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-300 rounded-2xl">
                    <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No Open Slots Available</p>
                    <p className="text-xs text-slate-500 mt-1">
                      All slots for this offer are either fully booked or in the past.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-52 overflow-y-auto pr-1">
                    {validSlots.map(slot => {
                      const start = new Date(slot.startTime);
                      const isSelected = selectedSlotId === slot.id;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => handleSelectSlot(slot)}
                          className={`p-3 rounded-xl border text-left transition-all duration-200 relative flex flex-col justify-between ${
                            isSelected
                              ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/20 shadow-xs'
                              : 'bg-white border-slate-200/90 hover:border-slate-300 hover:bg-slate-50/80'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900">
                              {start.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-brand-600" />
                            )}
                          </div>
                          <div className="text-xs font-mono text-slate-600 mt-1.5 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({offer.duration}m)</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dynamic error message if any */}
              {errorMessage && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-3 flex items-center justify-between border-t border-slate-100">
                <div className="text-xs text-slate-500 font-medium">
                  Wallet: <span className="font-mono font-bold text-slate-900">{currentUser.balance} cr</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 active:scale-95 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmBooking}
                    disabled={isOwnOffer || validSlots.length === 0}
                    className="px-5 py-2 bg-brand-600 hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center gap-1.5 active:scale-95 transition shadow-sm hover:shadow-brand-500/20"
                  >
                    <Coins className="w-3.5 h-3.5" />
                    <span>Confirm & Pay {offer.creditCost} Credits</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
