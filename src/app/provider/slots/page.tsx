'use client';

import Navbar from '@/components/Navbar';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/Providers';
import { formatInTimezone, convertLocalToUTC } from '@/lib/timezone';
import { SlotSchema } from '@/validations';
import { Calendar, Clock, Trash2, CalendarPlus, CheckCircle } from 'lucide-react';

interface Slot {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export default function ManageSlots() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);

  // Form states
  const [date, setDate] = useState('');
  const [startTimeInput, setStartTimeInput] = useState('');
  const [endTimeInput, setEndTimeInput] = useState('');

  const timezone = session?.user?.timezone || 'UTC';

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/provider/slots');
      const data = await res.json();
      if (res.ok) {
        setSlots(data.slots || []);
      }
    } catch (err) {
      console.error(err);
      toast('Failed to load slots.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (session) {
      fetchSlots();
    }
  }, [session, fetchSlots]);

  const handleCreateSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !startTimeInput || !endTimeInput) {
      toast('Please fill in all slot fields.', 'error');
      return;
    }

    setSubmitLoading(true);

    try {
      // 1. Construct local date-time strings
      const localStartStr = `${date}T${startTimeInput}:00`;
      const localEndStr = `${date}T${endTimeInput}:00`;

      // 2. Convert to UTC dates using timezone utilities
      const utcStart = convertLocalToUTC(localStartStr, timezone);
      const utcEnd = convertLocalToUTC(localEndStr, timezone);

      // Validate inputs with client-side SlotSchema validation
      const validationResult = SlotSchema.safeParse({
        startTime: utcStart,
        endTime: utcEnd,
      });

      if (!validationResult.success) {
        const errorMsgs = validationResult.error.flatten().fieldErrors;
        const msg = errorMsgs.startTime?.[0] || errorMsgs.endTime?.[0] || 'Validation failed.';
        toast(msg, 'error');
        setSubmitLoading(false);
        return;
      }

      // 3. Post to API
      const res = await fetch('/api/provider/slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startTime: utcStart.toISOString(),
          endTime: utcEnd.toISOString(),
        }),
      });

      const data = await res.json();

      if (res.ok) {
        toast('Availability slot created successfully!', 'success');
        setStartTimeInput('');
        setEndTimeInput('');
        fetchSlots();
      } else {
        toast(data.message || 'Failed to create slot.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong during slot creation.', 'error');
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    try {
      const res = await fetch(`/api/provider/slots/${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (res.ok) {
        toast('Slot deleted successfully.', 'success');
        fetchSlots();
      } else {
        toast(data.message || 'Failed to delete slot.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong during slot deletion.', 'error');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Create Slot Form */}
        <div className="lg:col-span-1">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 sticky top-28 shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <CalendarPlus className="w-5 h-5 text-indigo-400" />
              Create Time Slot
            </h2>
            <p className="text-slate-400 text-xs mb-6 font-light">
              Add your availability slots in your current display timezone:{' '}
              <span className="text-indigo-400 font-semibold">{timezone}</span>.
            </p>

            <form onSubmit={handleCreateSlot} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTimeInput}
                    onChange={(e) => setStartTimeInput(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                    End Time
                  </label>
                  <input
                    type="time"
                    value={endTimeInput}
                    onChange={(e) => setEndTimeInput(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-lg text-sm shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/45 transition-all cursor-pointer"
              >
                {submitLoading ? 'Creating...' : 'Create Availability'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Side: Slots Table */}
        <div className="lg:col-span-2">
          <div className="glass-panel p-6 rounded-2xl border border-white/10 h-full flex flex-col justify-between shadow-2xl">
            <div>
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                Your Availability Slots
              </h2>

              {loading ? (
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-slate-900 border border-white/5 rounded-xl animate-pulse"></div>
                  ))}
                </div>
              ) : slots.length === 0 ? (
                <div className="p-12 text-center">
                  <Calendar className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400 text-sm">No slots created yet. Use the form to add availability.</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-xl border border-white/5 bg-slate-900/40">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-white/5 text-slate-300 text-[10px] font-semibold uppercase tracking-wider">
                          <th className="px-4 py-3">Date</th>
                          <th className="px-4 py-3">Time Range ({timezone})</th>
                          <th className="px-4 py-3">Booked</th>
                          <th className="px-4 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-xs">
                        {slots.map((slot) => {
                          const dateText = formatInTimezone(new Date(slot.startTime), timezone, 'eee, MMM d, yyyy');
                          const timeRangeText = `${formatInTimezone(new Date(slot.startTime), timezone, 'hh:mm a')} - ${formatInTimezone(
                            new Date(slot.endTime),
                            timezone,
                            'hh:mm a'
                          )}`;

                          const isFuture = new Date(slot.startTime) > new Date();
                          const canDelete = isFuture && !slot.isBooked;

                          return (
                            <tr key={slot.id} className="hover:bg-white/5 transition-colors">
                              <td className="px-4 py-3 text-slate-200 font-medium">{dateText}</td>
                              <td className="px-4 py-3 text-slate-300">{timeRangeText}</td>
                              <td className="px-4 py-3">
                                {slot.isBooked ? (
                                  <span className="inline-flex items-center gap-1 text-emerald-400">
                                    <CheckCircle className="w-3.5 h-3.5" /> Yes
                                  </span>
                                ) : (
                                  <span className="text-slate-400">No</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-right">
                                {canDelete ? (
                                  <button
                                    onClick={() => handleDeleteSlot(slot.id)}
                                    className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 border border-rose-500/20 rounded-md transition-colors cursor-pointer"
                                    title="Delete Slot"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                ) : (
                                  <span className="text-[10px] text-slate-500 italic">
                                    {!isFuture ? 'Past slot' : 'Booked slot'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
