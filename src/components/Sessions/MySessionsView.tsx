import React, { useState } from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { Booking } from '../../types';
import { 
  Calendar, 
  Clock, 
  Coins, 
  AlertCircle, 
  CheckCircle2, 
  XCircle, 
  Star, 
  HelpCircle,
  ExternalLink,
  ShieldCheck,
  Info
} from 'lucide-react';

export const MySessionsView: React.FC = () => {
  const { 
    bookings, 
    currentUser, 
    cancelSession, 
    rateSession, 
    getCurrentTime 
  } = useSkillSwap();

  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [ratingBooking, setRatingBooking] = useState<Booking | null>(null);
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [hoverStars, setHoverStars] = useState<number>(0);
  const [actionNotice, setActionNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const now = getCurrentTime();

  // Filter learner's sessions
  const myBookings = bookings
    .filter(b => b.learnerId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Helper to preview cancellation refund
  const getRefundPreview = (booking: Booking) => {
    const sessionStart = new Date(booking.startTime).getTime();
    const diffHours = (sessionStart - now.getTime()) / (1000 * 60 * 60);

    if (diffHours >= 2) {
      return {
        refund: booking.creditCost,
        percent: '100%',
        rule: 'Cancellation is at least 2 hours before start (Full refund).',
        isFull: true,
      };
    } else {
      const half = Math.floor(booking.creditCost * 0.5);
      return {
        refund: half,
        percent: '50% (rounded down)',
        rule: 'Cancellation is less than 2 hours before start (50% refund rounded down).',
        isFull: false,
      };
    }
  };

  const handleExecuteCancel = () => {
    if (!cancellingBooking) return;
    const res = cancelSession(cancellingBooking.id);
    if (res.success) {
      setActionNotice({ type: 'success', message: res.message });
      setCancellingBooking(null);
    } else {
      setActionNotice({ type: 'error', message: res.message });
    }
  };

  const handleExecuteRating = () => {
    if (!ratingBooking) return;
    const res = rateSession(ratingBooking.id, selectedStars);
    if (res.success) {
      setActionNotice({ type: 'success', message: res.message });
      setRatingBooking(null);
    } else {
      setActionNotice({ type: 'error', message: res.message });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-indigo-600" />
            <span>My Booked Learning Sessions</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track upcoming learning sessions, manage cancellations, and review mentors upon completion.
          </p>
        </div>

        {/* 2-Hour Cancellation Rule Reminder Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 max-w-sm">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
            <span>Cancellation Policy Rule</span>
          </div>
          <div className="space-y-0.5 text-[11px]">
            <p>• <strong>$\ge$ 2 hours before:</strong> 100% full refund</p>
            <p>• <strong>&lt; 2 hours before:</strong> 50% refund (rounded down)</p>
          </div>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionNotice && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs ${
          actionNotice.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {actionNotice.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{actionNotice.message}</span>
          </div>
          <button 
            onClick={() => setActionNotice(null)}
            className="text-slate-400 hover:text-slate-600 font-bold ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Sessions List */}
      {myBookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
          <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Sessions Booked Yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Browse the Skill Marketplace to book a 1-on-1 peer exchange session with campus mentors!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {myBookings.map(booking => {
            const isBooked = booking.status === 'Booked';
            const isCompleted = booking.status === 'Completed';
            const isCancelled = booking.status === 'Cancelled';

            const startTime = new Date(booking.startTime);
            const endTime = new Date(booking.endTime);
            const diffHours = (startTime.getTime() - now.getTime()) / (1000 * 60 * 60);

            return (
              <div
                key={booking.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden transition hover:border-slate-300"
              >
                <div className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  {/* Left: Session Info */}
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-200">
                        {booking.id}
                      </span>
                      
                      {/* Status Badge */}
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        isBooked ? 'bg-blue-100 text-blue-800' :
                        isCompleted ? 'bg-emerald-100 text-emerald-800' :
                        'bg-slate-100 text-slate-600 line-through'
                      }`}>
                        {booking.status}
                      </span>

                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {booking.category}
                      </span>
                    </div>

                    <h3 className="font-bold text-base text-slate-900 truncate">
                      {booking.offerTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-slate-600 pt-1">
                      <span className="flex items-center gap-1 font-medium">
                        Mentor: <strong>{booking.mentorName}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {startTime.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })},{' '}
                        {startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({booking.duration} mins)
                      </span>
                      <span className="flex items-center gap-1 font-bold text-indigo-700">
                        <Coins className="w-3.5 h-3.5" />
                        {booking.creditCost} Credits
                      </span>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                    {/* If Booked: show time remaining & Cancel button */}
                    {isBooked && (
                      <div className="flex items-center gap-3">
                        <div className="text-right hidden sm:block">
                          <span className="text-[11px] font-semibold text-slate-500 block">
                            {diffHours > 0 
                              ? `Starts in ${diffHours >= 24 ? `${Math.floor(diffHours/24)}d ` : ''}${Math.floor(diffHours % 24)}h ${Math.round((diffHours * 60) % 60)}m` 
                              : 'Session time has arrived'
                            }
                          </span>
                          <span className={`text-[10px] font-bold ${diffHours >= 2 ? 'text-emerald-600' : 'text-amber-600'}`}>
                            {diffHours >= 2 ? '100% Refundable' : '50% Refundable (2h rule)'}
                          </span>
                        </div>

                        <button
                          onClick={() => setCancellingBooking(booking)}
                          className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 rounded-xl text-xs font-bold transition flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Cancel Booking</span>
                        </button>
                      </div>
                    )}

                    {/* If Completed: show Rating button or rated score */}
                    {isCompleted && (
                      <div>
                        {booking.rating ? (
                          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 rounded-xl text-xs font-bold text-amber-900">
                            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                            <span>Rated {booking.rating} / 5 Stars (Locked)</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedStars(5);
                              setRatingBooking(booking);
                            }}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
                          >
                            <Star className="w-3.5 h-3.5" />
                            <span>Rate Session (1-5★)</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* If Cancelled: show details */}
                    {isCancelled && (
                      <div className="text-right text-xs">
                        <span className="font-semibold text-slate-500 block">Session Cancelled</span>
                        <span className="text-[11px] font-bold text-emerald-600">
                          +{booking.refundAmount ?? 0} Credits Refunded
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Cancellation Confirmation Modal */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>

              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900">Confirm Session Cancellation</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Are you sure you want to cancel "{cancellingBooking.offerTitle}"?
                </p>
              </div>

              {/* Exact 2-Hour Rule Refund Breakdown */}
              {(() => {
                const preview = getRefundPreview(cancellingBooking);
                return (
                  <div className={`p-4 rounded-xl border text-xs space-y-2 ${
                    preview.isFull 
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900' 
                      : 'bg-amber-50 border-amber-200 text-amber-900'
                  }`}>
                    <div className="font-bold flex items-center gap-1.5">
                      <Info className="w-4 h-4" />
                      <span>Cancellation Policy Calculation</span>
                    </div>
                    <p className="text-[11px] leading-relaxed">{preview.rule}</p>
                    <div className="pt-2 border-t border-current/20 flex justify-between items-center font-bold">
                      <span>Refund to be Credited:</span>
                      <span className="font-mono text-sm">+{preview.refund} Credits ({preview.percent})</span>
                    </div>
                  </div>
                );
              })()}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCancellingBooking(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Keep Booking
                </button>
                <button
                  type="button"
                  onClick={handleExecuteCancel}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition shadow-xs"
                >
                  Confirm Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rating Modal */}
      {ratingBooking && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 space-y-4 text-center">
              <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto">
                <Star className="w-6 h-6 fill-amber-500 text-amber-500" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900">Rate Completed Session</h3>
                <p className="text-xs text-slate-500 mt-1">
                  How was your session with <strong>{ratingBooking.mentorName}</strong>?
                </p>
                <p className="text-[11px] text-amber-800 bg-amber-50 rounded-lg p-2 mt-2 font-medium">
                  Note: A completed session can be rated only once. The offer's average rating will update immediately.
                </p>
              </div>

              {/* Star Selector */}
              <div className="flex justify-center items-center gap-2 py-3">
                {[1, 2, 3, 4, 5].map(star => {
                  const filled = (hoverStars || selectedStars) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverStars(star)}
                      onMouseLeave={() => setHoverStars(0)}
                      onClick={() => setSelectedStars(star)}
                      className="p-1 text-slate-300 hover:scale-110 transition"
                    >
                      <Star
                        className={`w-8 h-8 ${
                          filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              <div className="text-xs font-bold text-slate-700">
                {selectedStars} Star{selectedStars !== 1 ? 's' : ''} Selected
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingBooking(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleExecuteRating}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-xs"
                >
                  Submit Rating
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
