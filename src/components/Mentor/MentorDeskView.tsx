import React, { useState } from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { CreateOfferModal } from './CreateOfferModal';
import { Booking } from '../../types';
import { 
  GraduationCap, 
  Plus, 
  Clock, 
  Coins, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  User as UserIcon, 
  Layers, 
  ShieldCheck,
  FastForward,
  Star
} from 'lucide-react';

export const MentorDeskView: React.FC = () => {
  const { 
    currentUser, 
    offers, 
    bookings, 
    completeSession, 
    getCurrentTime,
    advanceSimulatedTime
  } = useSkillSwap();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [actionAlert, setActionAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const now = getCurrentTime();

  // Mentor's skill offers
  const myOffers = offers.filter(o => o.mentorId === currentUser.id);

  // Bookings made on this mentor's offers, SORTED BY START TIME as required by spec!
  const mentorBookings = bookings
    .filter(b => b.mentorId === currentUser.id)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const handleComplete = (booking: Booking) => {
    setActionAlert(null);
    const res = completeSession(booking.id);
    if (res.success) {
      setActionAlert({ type: 'success', message: res.message });
    } else {
      setActionAlert({ type: 'error', message: res.message });
    }
  };

  // Metrics
  const completedCount = mentorBookings.filter(b => b.status === 'Completed').length;
  const bookedCount = mentorBookings.filter(b => b.status === 'Booked').length;
  const earnedCredits = mentorBookings.filter(b => b.status === 'Completed').reduce((sum, b) => sum + b.creditCost, 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200/60 shadow-2xs">
              <GraduationCap className="w-6 h-6" />
            </span>
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                Mentor Desk: {currentUser.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Manage your teaching offers, track learner bookings, and complete sessions to earn time credits.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 hover:bg-brand-700 active:scale-95 text-white rounded-xl text-xs font-bold transition-all duration-150 shadow-sm hover:shadow-brand-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Skill Offer</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-600 border border-brand-200/60 flex items-center justify-center font-bold text-sm shadow-2xs">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Published Offers</p>
            <p className="font-display text-xl font-extrabold text-slate-900 mt-0.5">{myOffers.length} Skills</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 border border-sky-200/60 flex items-center justify-center font-bold text-sm shadow-2xs">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Upcoming Bookings</p>
            <p className="font-display text-xl font-extrabold text-slate-900 mt-0.5">{bookedCount} Learners</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200/60 flex items-center justify-center font-bold text-sm shadow-2xs">
            <Coins className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Teaching Credits Earned</p>
            <p className="font-display text-xl font-extrabold text-emerald-600 mt-0.5">+{earnedCredits} Credits</p>
          </div>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionAlert && (
        <div className={`p-4 rounded-xl text-xs font-semibold flex items-center justify-between shadow-xs ${
          actionAlert.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
            : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          <div className="flex items-center gap-2">
            {actionAlert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span>{actionAlert.message}</span>
          </div>
          <button 
            onClick={() => setActionAlert(null)}
            className="text-slate-400 hover:text-slate-600 font-bold ml-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Section 1: Bookings on My Offers (Sorted by Start Time) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Learner Bookings on Your Offers (Sorted by Start Time)
            </h3>
            <p className="text-xs text-slate-500">
              Rule: Mark as Completed is enabled ONLY after the session start time has arrived.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {mentorBookings.length} Total Booking{mentorBookings.length !== 1 ? 's' : ''}
          </span>
        </div>

        {mentorBookings.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Clock className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="text-sm font-bold text-slate-700">No Bookings Received Yet</h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Switch to another member from the top dropdown, book one of {currentUser.name}'s offers, then switch back to view it here!
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {mentorBookings.map(booking => {
              const start = new Date(booking.startTime);
              const hasStarted = now.getTime() >= start.getTime();
              const isBooked = booking.status === 'Booked';
              const isCompleted = booking.status === 'Completed';
              const isCancelled = booking.status === 'Cancelled';

              return (
                <div key={booking.id} className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:bg-slate-50/60 transition">
                  {/* Left */}
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                        {booking.id}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        isBooked ? 'bg-blue-100 text-blue-800' :
                        isCompleted ? 'bg-emerald-100 text-emerald-800' :
                        'bg-slate-100 text-slate-600 line-through'
                      }`}>
                        {booking.status}
                      </span>
                      <span className="text-xs text-slate-600 font-medium">
                        Learner: <strong className="text-slate-900">{booking.learnerName}</strong>
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {booking.offerTitle}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {start.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })},{' '}
                        {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({booking.duration} mins)
                      </span>
                      <span className="flex items-center gap-1 font-bold text-indigo-600">
                        <Coins className="w-3.5 h-3.5" />
                        {booking.creditCost} Credits to Earn
                      </span>
                      {booking.rating && (
                        <span className="flex items-center gap-1 font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          Rated: {booking.rating}/5
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Right: Completion trigger */}
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                    {isBooked && (
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        {!hasStarted ? (
                          <div className="text-right">
                            <span className="text-[11px] text-amber-600 font-semibold block">
                              Scheduled for future
                            </span>
                            <button
                              onClick={() => advanceSimulatedTime(2)}
                              className="text-[10px] text-indigo-600 hover:underline font-bold flex items-center gap-1"
                              title="Advance simulated clock past start time to test completion"
                            >
                              <FastForward className="w-3 h-3" />
                              Advance time to start
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-emerald-600 font-semibold">
                            Ready for completion
                          </span>
                        )}

                        <button
                          onClick={() => handleComplete(booking)}
                          disabled={!hasStarted}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                            hasStarted
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                          title={hasStarted ? 'Mark session completed and receive credits' : 'Cannot mark completed before scheduled start time'}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark as Completed (+{booking.creditCost} cr)</span>
                        </button>
                      </div>
                    )}

                    {isCompleted && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Completed & Paid</span>
                      </span>
                    )}

                    {isCancelled && (
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-slate-100 text-slate-500 rounded-xl text-xs font-medium">
                        Cancelled (Cannot Complete)
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Published Skill Offers */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Your Published Skill Offers
            </h3>
            <p className="text-xs text-slate-500">Skills you are offering to teach on SkillSwap</p>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            {myOffers.length} Active Offer{myOffers.length !== 1 ? 's' : ''}
          </span>
        </div>

        {myOffers.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            You have not created any skill offers yet. Click "Create New Skill Offer" above to list your first skill!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {myOffers.map(offer => (
              <div key={offer.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-700">
                      {offer.category}
                    </span>
                    <span className="text-xs font-bold text-slate-900">{offer.title}</span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-1">{offer.description}</p>
                  <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                    <span>{offer.duration} mins</span>
                    <span>•</span>
                    <span className="font-bold text-indigo-600">{offer.creditCost} credits/session</span>
                    <span>•</span>
                    <span>{offer.timeSlots.length} slot(s) configured</span>
                    <span>•</span>
                    <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {offer.averageRating.toFixed(1)} ({offer.totalRatings} reviews)
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    {offer.timeSlots.filter(s => !s.isBooked).length} slots open
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create Offer Modal */}
      <CreateOfferModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};
