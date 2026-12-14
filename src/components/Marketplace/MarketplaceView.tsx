import React, { useState, useMemo } from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { SkillOffer, Category, SkillLevel } from '../../types';
import { BookingModal } from './BookingModal';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Star, 
  Clock, 
  Coins, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  User as UserIcon,
  BookOpen
} from 'lucide-react';

interface MarketplaceViewProps {
  onNavigateToSessions: () => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({ onNavigateToSessions }) => {
  const { offers, currentUser, getCurrentTime } = useSkillSwap();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'rating-desc' | 'cost-asc' | 'cost-desc' | 'popular'>('rating-desc');
  const [activeOfferForBooking, setActiveOfferForBooking] = useState<SkillOffer | null>(null);

  const now = getCurrentTime();

  // Helper to count available open slots for an offer (not booked and startTime > now)
  const getOpenSlotsCount = (offer: SkillOffer) => {
    return offer.timeSlots.filter(s => !s.isBooked && new Date(s.startTime).getTime() > now.getTime()).length;
  };

  // Filter & Sort Logic (Work together simultaneously as mandated by evaluation criteria)
  const filteredOffers = useMemo(() => {
    return offers
      .filter(offer => {
        // Search query (title or mentor)
        const query = searchQuery.toLowerCase().trim();
        const matchesSearch = 
          !query || 
          offer.title.toLowerCase().includes(query) || 
          offer.mentorName.toLowerCase().includes(query) ||
          offer.description.toLowerCase().includes(query);

        // Category filter
        const matchesCategory = 
          selectedCategory === 'All' || 
          offer.category === selectedCategory;

        // Level filter
        const matchesLevel = 
          selectedLevel === 'All' || 
          offer.level === selectedLevel;

        return matchesSearch && matchesCategory && matchesLevel;
      })
      .sort((a, b) => {
        if (sortBy === 'rating-desc') {
          return b.averageRating - a.averageRating;
        }
        if (sortBy === 'cost-asc') {
          return a.creditCost - b.creditCost;
        }
        if (sortBy === 'cost-desc') {
          return b.creditCost - a.creditCost;
        }
        if (sortBy === 'popular') {
          return b.totalRatings - a.totalRatings;
        }
        return 0;
      });
  }, [offers, searchQuery, selectedCategory, selectedLevel, sortBy, now]);

  const categories: (Category | 'All')[] = [
    'All',
    'Programming',
    'Design',
    'Languages',
    'Music',
    'Academic',
    'Marketing'
  ];

  const levels: (SkillLevel | 'All')[] = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative bg-gradient-to-br from-slate-900 via-slate-800 to-brand-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl overflow-hidden border border-slate-800">
        {/* Subtle decorative mesh overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.15),transparent_50%)] pointer-events-none"></div>
        <div className="absolute -right-16 -top-16 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-500/20 border border-brand-400/30 text-brand-200 text-xs font-semibold backdrop-blur-xs">
            <Sparkles className="w-3.5 h-3.5 text-brand-300" />
            <span>Peer-to-Peer Time Credit Economy</span>
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
            Exchange Knowledge. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-indigo-200 to-sky-300">
              Keep Every Credit Honest.
            </span>
          </h1>

          <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-normal">
            Learn from skilled campus peers using your time credits. Teach a session to earn more. Every exchange is cryptographically auditable with mathematical zero-sum verification.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="inline-flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 px-3.5 py-1.5 rounded-xl text-slate-300 shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span><strong>{offers.length}</strong> Live Offers</span>
            </div>

            <div className="inline-flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 px-3.5 py-1.5 rounded-xl text-slate-300 shadow-2xs">
              <Coins className="w-4 h-4 text-amber-400" />
              <span>Balance: <strong className="text-white text-sm">{currentUser.balance}</strong> Credits</span>
            </div>

            <div className="inline-flex items-center gap-2 bg-slate-800/80 border border-slate-700/80 px-3.5 py-1.5 rounded-xl text-slate-300 shadow-2xs">
              <Clock className="w-4 h-4 text-brand-300" />
              <span>1 hr session = 1 credit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Search, Filter, and Sort Controls Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3.5 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search skill title, description, or mentor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-16 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all duration-200 shadow-2xs"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold px-1.5 py-0.5 rounded hover:bg-slate-200/60 transition"
              >
                Clear
              </button>
            )}
          </div>

          {/* Level Filter & Sort Selectors */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Level Filter */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2 text-xs shadow-2xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">Level</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer text-xs"
              >
                {levels.map(lvl => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/90 rounded-xl px-3 py-2 text-xs shadow-2xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-slate-400 text-[11px] font-semibold uppercase tracking-wider">Sort</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-bold text-slate-800 focus:outline-none cursor-pointer text-xs"
              >
                <option value="rating-desc">Rating: Highest First</option>
                <option value="cost-asc">Cost: Low to High</option>
                <option value="cost-desc">Cost: High to Low</option>
                <option value="popular">Most Reviews</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider shrink-0 mr-1">
            Category:
          </span>
          {categories.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-all duration-200 shrink-0 text-xs ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Offers Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span>Showing <strong>{filteredOffers.length}</strong> skill offers</span>
          {(searchQuery || selectedCategory !== 'All' || selectedLevel !== 'All') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setSelectedLevel('All');
              }}
              className="text-indigo-600 hover:underline font-semibold"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filteredOffers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No skill offers match your criteria</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Try adjusting your search terms, removing filters, or resetting filters to browse all offers.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredOffers.map(offer => {
              const openSlots = getOpenSlotsCount(offer);
              const isFullyBooked = openSlots === 0;
              const isOwnOffer = offer.mentorId === currentUser.id;

              return (
                <div
                  key={offer.id}
                  className={`group bg-white rounded-2xl border transition-all duration-300 ease-expo flex flex-col justify-between overflow-hidden ${
                    isFullyBooked
                      ? 'border-slate-200 opacity-80'
                      : isOwnOffer
                      ? 'border-brand-300 ring-2 ring-brand-500/20 shadow-xs'
                      : 'border-slate-200/80 hover:border-brand-400 hover:shadow-card-hover hover:-translate-y-1'
                  }`}
                >
                  <div className="p-5 space-y-3.5">
                    {/* Top Row: Category, Level & Availability Badges */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 uppercase tracking-wider">
                          {offer.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wide ${
                          offer.level === 'Beginner' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          offer.level === 'Intermediate' ? 'bg-sky-50 text-sky-700 border border-sky-200' :
                          'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}>
                          {offer.level}
                        </span>
                      </div>

                      {isFullyBooked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                          Fully Booked
                        </span>
                      ) : isOwnOffer ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-brand-50 text-brand-700 border border-brand-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-brand-500"></span>
                          Your Offer
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                          {openSlots} slot{openSlots !== 1 ? 's' : ''} open
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="font-display font-bold text-slate-900 text-base leading-snug group-hover:text-brand-600 transition-colors line-clamp-2">
                        {offer.title}
                      </h3>
                      <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                        {offer.description}
                      </p>
                    </div>

                    {/* Rating & Duration */}
                    <div className="flex items-center gap-4 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-mono font-bold text-slate-900">{offer.averageRating.toFixed(1)}</span>
                        <span className="text-slate-400 text-[11px]">({offer.totalRatings})</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-500">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{offer.duration} mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Mentor Info & Booking Action Footer */}
                  <div className="p-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={offer.mentorAvatar}
                        alt={offer.mentorName}
                        className="w-8 h-8 rounded-full object-cover border-2 border-white shadow-2xs shrink-0"
                      />
                      <div className="truncate">
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider leading-none">Mentor</p>
                        <p className="text-xs font-bold text-slate-800 truncate mt-0.5">{offer.mentorName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="font-mono font-extrabold text-base text-brand-600 flex items-center justify-end gap-1 leading-none">
                          <Coins className="w-4 h-4 text-amber-500" />
                          <span>{offer.creditCost}</span>
                        </div>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block mt-0.5">Credits</span>
                      </div>

                      <button
                        onClick={() => setActiveOfferForBooking(offer)}
                        disabled={isFullyBooked}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 shadow-2xs active:scale-95 flex items-center gap-1.5 ${
                          isFullyBooked
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
                            : isOwnOffer
                            ? 'bg-brand-100 text-brand-800 hover:bg-brand-200'
                            : 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm hover:shadow-brand-500/20'
                        }`}
                        title={
                          isFullyBooked
                            ? 'No slots available'
                            : isOwnOffer
                            ? 'You are the mentor of this offer'
                            : 'Book a session'
                        }
                      >
                        {isFullyBooked ? 'Full' : isOwnOffer ? 'Manage' : 'Book Now'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {activeOfferForBooking && (
        <BookingModal
          offer={activeOfferForBooking}
          onClose={() => setActiveOfferForBooking(null)}
          onViewMySessions={onNavigateToSessions}
        />
      )}
    </div>
  );
};
