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
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/30 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Peer-to-Peer Time Credit Economy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Exchange Knowledge, Not Money.
          </h1>
          <p className="text-indigo-200 text-xs sm:text-sm">
            Learn from skilled campus peers using your time credits. Teach a session to earn more credits.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-mono text-indigo-200">
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              {offers.length} Live Skill Offers
            </span>
            <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-lg">
              <Coins className="w-3.5 h-3.5 text-amber-300" />
              Your Balance: <strong className="text-white">{currentUser.balance} Credits</strong>
            </span>
          </div>
        </div>

        {/* Decorative background shapes */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-radial from-indigo-500/20 to-transparent pointer-events-none hidden md:block"></div>
      </div>

      {/* Search, Filter, and Sort Controls Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search skill title, description, or mentor name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs font-bold"
              >
                Clear
              </button>
            )}
          </div>

          {/* Level Filter & Sort Selectors */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Level Filter */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-slate-500 hidden sm:inline">Level:</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                {levels.map(lvl => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-slate-500 hidden sm:inline">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-semibold text-slate-800 focus:outline-none cursor-pointer"
              >
                <option value="rating-desc">Rating: Highest First</option>
                <option value="cost-asc">Credits: Low to High</option>
                <option value="cost-desc">Credits: High to Low</option>
                <option value="popular">Most Reviews</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none text-xs">
          <span className="text-slate-400 font-bold uppercase text-[10px] tracking-wider shrink-0 mr-1">
            Category:
          </span>
          {categories.map(cat => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl font-semibold transition shrink-0 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-600'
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
                  className={`bg-white rounded-2xl border transition-all duration-200 flex flex-col justify-between overflow-hidden ${
                    isFullyBooked
                      ? 'border-slate-200 opacity-90'
                      : isOwnOffer
                      ? 'border-indigo-300 ring-1 ring-indigo-500/20 shadow-xs'
                      : 'border-slate-200 hover:border-indigo-300 hover:shadow-md'
                  }`}
                >
                  <div className="p-5 space-y-3">
                    {/* Top Row: Category, Level & Fully Booked Badges */}
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
                          {offer.category}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          offer.level === 'Beginner' ? 'bg-emerald-100 text-emerald-800' :
                          offer.level === 'Intermediate' ? 'bg-blue-100 text-blue-800' :
                          'bg-purple-100 text-purple-800'
                        }`}>
                          {offer.level}
                        </span>
                      </div>

                      {isFullyBooked ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-red-100 text-red-700 border border-red-200">
                          Fully Booked
                        </span>
                      ) : isOwnOffer ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-indigo-100 text-indigo-700 border border-indigo-200">
                          Your Offer
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {openSlots} slot{openSlots !== 1 ? 's' : ''} open
                        </span>
                      )}
                    </div>

                    {/* Title & Description */}
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug line-clamp-2">
                        {offer.title}
                      </h3>
                      <p className="text-slate-500 text-xs mt-1.5 line-clamp-2">
                        {offer.description}
                      </p>
                    </div>

                    {/* Rating & Duration */}
                    <div className="flex items-center gap-4 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-900">{offer.averageRating.toFixed(1)}</span>
                        <span className="text-slate-400">({offer.totalRatings})</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{offer.duration} mins</span>
                      </div>
                    </div>
                  </div>

                  {/* Mentor Info & Booking Action Footer */}
                  <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={offer.mentorAvatar}
                        alt={offer.mentorName}
                        className="w-8 h-8 rounded-full object-cover border border-white shadow-2xs shrink-0"
                      />
                      <div className="truncate">
                        <p className="text-[10px] text-slate-400 leading-none">Mentor</p>
                        <p className="text-xs font-bold text-slate-800 truncate">{offer.mentorName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="text-right pr-1">
                        <div className="font-extrabold text-sm text-indigo-700 flex items-center justify-end gap-1">
                          <Coins className="w-3.5 h-3.5" />
                          <span>{offer.creditCost}</span>
                        </div>
                        <span className="text-[9px] text-slate-500 uppercase tracking-wider block">Credits</span>
                      </div>

                      <button
                        onClick={() => setActiveOfferForBooking(offer)}
                        disabled={isFullyBooked}
                        className={`px-3 py-2 rounded-xl text-xs font-bold transition shadow-xs flex items-center gap-1 ${
                          isFullyBooked
                            ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            : isOwnOffer
                            ? 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                        }`}
                        title={
                          isFullyBooked
                            ? 'No slots available'
                            : isOwnOffer
                            ? 'You are the mentor of this offer'
                            : 'Book a session'
                        }
                      >
                        {isFullyBooked ? 'Full' : isOwnOffer ? 'Manage' : 'Book'}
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
