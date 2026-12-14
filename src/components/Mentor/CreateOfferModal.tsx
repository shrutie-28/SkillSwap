import React, { useState } from 'react';
import { useSkillSwap } from '../../context/SkillSwapContext';
import { Category, SkillLevel } from '../../types';
import { X, Plus, Trash2, Clock, AlertCircle, Coins, Sparkles } from 'lucide-react';

interface CreateOfferModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateOfferModal: React.FC<CreateOfferModalProps> = ({ isOpen, onClose }) => {
  const { createOffer, getCurrentTime } = useSkillSwap();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Programming');
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [duration, setDuration] = useState<30 | 60>(60);
  const [creditCost, setCreditCost] = useState<number>(3);
  
  // Slots: default with one slot tomorrow at 14:00
  const getDefaultDateTime = (daysAhead: number, hours: number) => {
    const d = new Date(getCurrentTime().getTime() + daysAhead * 24 * 3600 * 1000);
    d.setHours(hours, 0, 0, 0);
    // Format YYYY-MM-DDTHH:mm
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const [slots, setSlots] = useState<{ id: string; startTime: string }[]>([
    { id: '1', startTime: getDefaultDateTime(1, 14) }
  ]);

  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const handleAddSlot = () => {
    setSlots(prev => [
      ...prev,
      { id: Date.now().toString(), startTime: getDefaultDateTime(prev.length + 1, 10) }
    ]);
  };

  const handleRemoveSlot = (id: string) => {
    if (slots.length <= 1) {
      setError('You must provide at least one time slot for the offer.');
      return;
    }
    setSlots(prev => prev.filter(s => s.id !== id));
  };

  const handleUpdateSlotTime = (id: string, newTime: string) => {
    setSlots(prev => prev.map(s => s.id === id ? { ...s, startTime: newTime } : s));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Pre-validations
    if (!title.trim() || title.trim().length < 3) {
      setError('Title must be at least 3 characters long.');
      return;
    }

    if (!description.trim() || description.trim().length < 10) {
      setError('Description must be at least 10 characters long.');
      return;
    }

    if (creditCost < 1 || creditCost > 5) {
      setError('Credit cost per session must be between 1 and 5 credits.');
      return;
    }

    if (slots.length === 0) {
      setError('At least one time slot is required.');
      return;
    }

    const formattedSlots = slots.map(s => ({
      startTime: new Date(s.startTime).toISOString(),
      durationMinutes: duration,
    }));

    const res = createOffer({
      title,
      description,
      category,
      level,
      duration,
      creditCost,
      slots: formattedSlots,
    });

    if (!res.success) {
      setError(res.message);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 transition-all">
      <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200/80 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-brand-50 border border-brand-200/60 flex items-center justify-center text-brand-600 shadow-2xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-brand-600">
                Peer Marketplace
              </span>
              <h3 className="font-display font-bold text-slate-900 text-base">Create New Skill Offer</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-all duration-150"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Skill Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Master Next.js App Router & Server Components"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Description *
            </label>
            <textarea
              placeholder="Explain what the learner will gain from this session..."
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:outline-none"
              required
            />
          </div>

          {/* Category & Level */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="Programming">Programming</option>
                <option value="Design">Design</option>
                <option value="Languages">Languages</option>
                <option value="Music">Music</option>
                <option value="Academic">Academic</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Skill Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as SkillLevel)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Duration & Credit Cost */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Duration
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as 30 | 60)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium focus:outline-none"
              >
                <option value={30}>30 Minutes</option>
                <option value={60}>60 Minutes (1 Hour)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Credit Cost (1 to 5 Credits) *
              </label>
              <input
                type="number"
                min={1}
                max={5}
                value={creditCost}
                onChange={(e) => setCreditCost(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Time Slots Section */}
          <div className="pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Availability Slots (At least 1 required)
              </label>
              <button
                type="button"
                onClick={handleAddSlot}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Slot</span>
              </button>
            </div>

            <div className="space-y-2">
              {slots.map((slot, index) => (
                <div key={slot.id} className="flex items-center gap-2">
                  <div className="flex-1 relative">
                    <input
                      type="datetime-local"
                      value={slot.startTime}
                      onChange={(e) => handleUpdateSlotTime(slot.id, e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
                      required
                    />
                  </div>
                  {slots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSlot(slot.id)}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition"
                      title="Remove Slot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
            >
              <Coins className="w-3.5 h-3.5" />
              <span>Publish Offer</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
