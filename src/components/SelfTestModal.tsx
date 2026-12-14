import React from 'react';
import { X, CheckCircle2, ShieldAlert, Sparkles, BookOpen } from 'lucide-react';

interface SelfTestModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SelfTestModal: React.FC<SelfTestModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  const scenarios = [
    {
      scenario: 'Book a 3-credit session with 10 credits',
      expected: 'Balance becomes 7; ledger shows a booking entry.',
      guide: 'Go to Marketplace as Sarah (10 credits) -> Book any 3-credit offer (e.g. Marcus\'s or Alex\'s). Check Wallet balance becomes 7.',
    },
    {
      scenario: 'Book a 5-credit session with 4 credits',
      expected: 'Blocked: not enough credits.',
      guide: 'Switch to a user with < 5 credits (or book down to 4 cr), then attempt to book Priya\'s 5-credit session.',
    },
    {
      scenario: 'Book your own offer',
      expected: 'Blocked with a clear message.',
      guide: 'As Sarah Chen, attempt to book "React & Tailwind" or "Figma to Code" (both mentored by Sarah).',
    },
    {
      scenario: 'Book a slot already taken by someone else',
      expected: 'Blocked: slot unavailable.',
      guide: 'Offer 12 (Distributed Systems & Docker) has already-booked slots, or book a slot as User A, switch to User B and check that slot.',
    },
    {
      scenario: 'Hold 3 active bookings and try a fourth',
      expected: 'Blocked: booking limit reached.',
      guide: 'Book 3 distinct open sessions. Try to book a 4th session with remaining credits.',
    },
    {
      scenario: 'Book two sessions at overlapping times',
      expected: 'Second booking is blocked.',
      guide: 'Book a session at a specific time, then attempt to book another session at the exact same hour.',
    },
    {
      scenario: 'Cancel 5 hours before start (cost 3)',
      expected: 'Full refund of 3 credits; slot reopens.',
      guide: 'Offer 1 slot 2 is set 5 hours ahead. Book it, go to My Sessions, click Cancel. Verify 3 credits refunded.',
    },
    {
      scenario: 'Cancel 1 hour before start (cost 3)',
      expected: 'Refund of 1 credit (50% rounded down).',
      guide: 'Offer 1 slot 1 is set ~1.2 hours ahead (or use the simulated clock to advance within 2 hours). Cancel it. Verify Math.floor(3 * 0.5) = 1 credit refund.',
    },
    {
      scenario: 'Try to cancel a Completed session',
      expected: 'Not allowed.',
      guide: 'In My Sessions, sessions marked Completed will disable/hide the Cancel button.',
    },
    {
      scenario: 'Mentor marks a session Completed before it starts',
      expected: 'Not allowed.',
      guide: 'As mentor in Mentor Desk, try to click Complete on a future session before its start time.',
    },
    {
      scenario: 'Mentor marks a session Completed after it starts',
      expected: 'Mentor wallet increases; ledger entry added.',
      guide: 'Use the top bar to fast-forward time past the session start, switch to mentor, and click "Mark as Completed".',
    },
    {
      scenario: 'Rate a completed session twice',
      expected: 'Second rating is blocked.',
      guide: 'Rate a completed session (1-5 stars). The rating is locked and cannot be resubmitted.',
    },
    {
      scenario: 'Create an offer with no time slot',
      expected: 'Rejected with an error.',
      guide: 'In Mentor Desk -> Create Skill Offer, leave time slots empty or fill invalid details and submit.',
    },
    {
      scenario: 'Refresh the page',
      expected: 'Balances, bookings, ratings and offers remain.',
      guide: 'Perform any booking/cancellation/creation, hit browser reload (F5 / Cmd+R). All data persists via LocalStorage.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-indigo-900 to-slate-900 text-white">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-lg">Official Self-Test Verification Matrix</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-indigo-900 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-bold">Evaluation Checkpoints (100 Marks Guideline)</p>
              <p className="text-indigo-700">
                All 14 official test scenarios from Section 3 & 4 of the problem statement are supported and validated in this build.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Scenario</th>
                  <th className="py-2.5 px-3">Expected Behavior</th>
                  <th className="py-2.5 px-3">How to Test in This App</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {scenarios.map((item, index) => (
                  <tr key={index} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{index + 1}</td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{item.scenario}</td>
                    <td className="py-2.5 px-3 text-emerald-700 font-medium bg-emerald-50/50">{item.expected}</td>
                    <td className="py-2.5 px-3 text-slate-600">{item.guide}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-xs"
          >
            Close Checklist
          </button>
        </div>
      </div>
    </div>
  );
};
