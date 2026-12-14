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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">
              Session Booking
            </span>
            <h3 className="text-lg font-bold text-slate-900 truncate max-w-md">
              {offer.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {successReceipt ? (
            /* Booking Confirmation Receipt */
            <div className="text-center space-y-4 py-3">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h4 className="text-xl font-extrabold text-slate-900">Booking Confirmed!</h4>
                <p className="text-sm text-slate-500 mt-1">
                  Your credits have been debited and your session is locked in.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                  <span className="text-slate-500">Booking Reference ID:</span>
                  <span className="font-mono font-bold text-indigo-600 text-sm">{successReceipt.bookingId}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Skill Offer:</span>
                  <span className="font-semibold text-slate-900">{offer.title}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Mentor:</span>
                  <span className="font-semibold text-slate-900">{offer.mentorName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Scheduled Time:</span>
                  <span className="font-semibold text-slate-900">
                    {new Date(successReceipt.slot.startTime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })},{' '}
                    {new Date(successReceipt.slot.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -{' '}
                    {new Date(successReceipt.slot.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                  <span className="text-slate-500">Credits Deducted:</span>
                  <span className="font-bold text-red-600">-{offer.creditCost} Credits</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">New Learner Balance:</span>
                  <span className="font-bold text-slate-900">{currentUser.balance} Credits</span>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    onClose();
                    onViewMySessions();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-xs"
                >
                  <span>Go to My Sessions</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Mentor & Offer summary */}
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                <img
                  src={offer.mentorAvatar}
                  alt={offer.mentorName}
                  className="w-11 h-11 rounded-lg object-cover border border-white shadow-2xs"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500">Mentored by</p>
                  <p className="text-sm font-bold text-slate-900">{offer.mentorName}</p>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 font-extrabold text-sm">
                    <Coins className="w-3.5 h-3.5" />
                    {offer.creditCost} Credits
                  </span>
                  <p className="text-[10px] text-slate-500 mt-0.5">{offer.duration} min session</p>
                </div>
              </div>

              {/* Pre-validation warnings */}
              {isOwnOffer && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-800">
                  <ShieldAlert className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Self-booking blocked: </span>
                    You are the mentor of this offer. You cannot book your own session.
                  </div>
                </div>
              )}

              {!isOwnOffer && hasInsufficientCredits && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2 text-xs text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Insufficient balance: </span>
                    This session costs {offer.creditCost} credits, but your wallet only has {currentUser.balance} credits.
                  </div>
                </div>
              )}

              {!isOwnOffer && hasMaxBookings && (
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl flex items-start gap-2 text-xs text-purple-900">
                  <AlertCircle className="w-4 h-4 text-purple-600 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-bold">Booking limit reached: </span>
                    You already have 3 active bookings. You must complete or cancel an existing session before booking another.
                  </div>
                </div>
              )}

              {/* Slot Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Select an Available Time Slot ({validSlots.length} available)
                </label>

                {validSlots.length === 0 ? (
                  <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl">
                    <Clock className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-sm font-semibold text-slate-700">No Open Slots Available</p>
                    <p className="text-xs text-slate-500 mt-1">
                      All slots for this offer are either fully booked or in the past.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto pr-1">
                    {validSlots.map(slot => {
                      const start = new Date(slot.startTime);
                      const isSelected = selectedSlotId === slot.id;

                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => handleSelectSlot(slot)}
                          className={`p-3 rounded-xl border text-left transition relative flex flex-col justify-between ${
                            isSelected
                              ? 'bg-indigo-50 border-indigo-600 ring-2 ring-indigo-500/20'
                              : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-slate-900">
                              {start.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                            </span>
                            {isSelected && (
                              <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                            )}
                          </div>
                          <div className="text-xs font-mono text-slate-600 mt-1 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({offer.duration}m)
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Dynamic error message if any */}
              {errorMessage && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <div className="text-xs text-slate-500">
                  Wallet Balance: <span className="font-bold text-slate-900">{currentUser.balance} credits</span>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmBooking}
                    disabled={isOwnOffer || validSlots.length === 0}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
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
