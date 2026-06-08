'use client';

import Navbar from '@/components/Navbar';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/Providers';
import { formatInTimezone } from '@/lib/timezone';
import { Calendar, XCircle, RotateCcw, Info } from 'lucide-react';

interface ProviderInfo {
  id: string;
  name: string;
  email: string;
}

interface Slot {
  id: string;
  providerId: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  provider: ProviderInfo;
}

interface Booking {
  id: string;
  slotId: string;
  userId: string;
  status: 'ACTIVE' | 'CANCELLED';
  createdAt: string;
  slot: Slot;
}

export default function BookingsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Cancellation
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Rescheduling
  const [reschedulingBooking, setReschedulingBooking] = useState<Booking | null>(null);
  const [availableSlots, setAvailableSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotId, setSelectedSlotId] = useState('');
  const [rescheduleLoading, setRescheduleLoading] = useState(false);

  const timezone = session?.user?.timezone || 'UTC';

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bookings');
      const data = await res.json();
      if (res.ok) {
        setBookings(data.bookings || []);
      } else {
        toast(data.message || 'Failed to load bookings.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong while loading bookings.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  const fetchAvailableSlots = useCallback(async () => {
    setSlotsLoading(true);
    try {
      const url = new URL('/api/slots', window.location.origin);
      url.searchParams.set('timezone', timezone);
      url.searchParams.set('limit', '50');
      const res = await fetch(url.toString());
      const data = await res.json();
      if (res.ok) {
        setAvailableSlots(data.slots || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSlotsLoading(false);
    }
  }, [timezone]);

  useEffect(() => {
    if (session) {
      fetchBookings();
    }
  }, [session, fetchBookings]);

  useEffect(() => {
    if (reschedulingBooking) {
      fetchAvailableSlots();
    }
  }, [reschedulingBooking, fetchAvailableSlots]);

  const handleCancelBooking = async () => {
    if (!cancellingBooking) return;
    setCancelLoading(true);
    try {
      const res = await fetch(`/api/bookings/${cancellingBooking.id}/cancel`, {
        method: 'PATCH',
      });
      const data = await res.json();
      if (res.ok) {
        toast('Booking cancelled successfully!', 'success');
        setCancellingBooking(null);
        fetchBookings();
      } else {
        toast(data.message || 'Failed to cancel booking.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong during cancellation.', 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleRescheduleBooking = async () => {
    if (!reschedulingBooking || !selectedSlotId) return;
    setRescheduleLoading(true);
    try {
      const res = await fetch(`/api/bookings/${reschedulingBooking.id}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newSlotId: selectedSlotId }),
      });
      const data = await res.json();
      if (res.ok) {
        toast('Booking rescheduled successfully!', 'success');
        setReschedulingBooking(null);
        setSelectedSlotId('');
        fetchBookings();
      } else {
        toast(data.message || 'Failed to reschedule booking.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong during rescheduling.', 'error');
    } finally {
      setRescheduleLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white tracking-tight">My Bookings</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage your scheduled appointments. Times are converted to{' '}
            <span className="text-indigo-400 font-semibold">{timezone}</span>.
          </p>
        </div>

        {/* Loading / Table / Empty State */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-6 h-24 animate-pulse flex justify-between items-center">
                <div className="space-y-2 w-1/3">
                  <div className="h-4 bg-slate-800 rounded"></div>
                  <div className="h-3 bg-slate-800 rounded w-2/3"></div>
                </div>
                <div className="h-8 bg-slate-800 rounded w-24"></div>
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center max-w-lg mx-auto border border-white/5 mt-12">
            <Calendar className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No Bookings Yet</h3>
            <p className="text-slate-400 text-sm font-light">
              You haven&apos;t scheduled any slots. Head over to Available Slots to reserve your first appointment!
            </p>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-slate-300 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Provider</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time ({timezone})</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm">
                  {bookings.map((booking) => {
                    const slot = booking.slot;
                    const dateText = formatInTimezone(new Date(slot.startTime), timezone, 'eee, MMM d, yyyy');
                    const timeText = `${formatInTimezone(new Date(slot.startTime), timezone, 'hh:mm a')} - ${formatInTimezone(
                      new Date(slot.endTime),
                      timezone,
                      'hh:mm a'
                    )}`;

                    return (
                      <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-200">
                          {slot.provider.name}
                        </td>
                        <td className="px-6 py-4 text-slate-300">{dateText}</td>
                        <td className="px-6 py-4 text-slate-300">{timeText}</td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              booking.status === 'ACTIVE'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            }`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {booking.status === 'ACTIVE' && (
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => setReschedulingBooking(booking)}
                                className="px-3 py-1.5 text-xs font-semibold text-indigo-400 hover:text-indigo-300 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 rounded-lg transition-colors cursor-pointer"
                              >
                                Reschedule
                              </button>
                              <button
                                onClick={() => setCancellingBooking(booking)}
                                className="px-3 py-1.5 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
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
      </main>

      {/* Cancellation Confirmation Modal */}
      {cancellingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setCancellingBooking(null)}></div>
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-md p-6 z-10 relative shadow-2xl">
            <div className="flex items-center gap-3 text-rose-400 mb-3">
              <XCircle className="w-6 h-6" />
              <h2 className="text-xl font-bold text-white">Cancel Booking</h2>
            </div>
            <p className="text-slate-400 text-xs mb-6 font-light">
              Are you sure you want to cancel your booking with{' '}
              <span className="text-white font-semibold">{cancellingBooking.slot.provider.name}</span> on{' '}
              {formatInTimezone(new Date(cancellingBooking.slot.startTime), timezone, 'MMM d, yyyy')}? This action cannot be undone.
            </p>

            <div className="flex items-center gap-3">
              <button
                disabled={cancelLoading}
                onClick={() => setCancellingBooking(null)}
                className="flex-1 py-2 bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                Go Back
              </button>
              <button
                disabled={cancelLoading}
                onClick={handleCancelBooking}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-rose-600/20 disabled:opacity-50 cursor-pointer"
              >
                {cancelLoading ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {reschedulingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => {
            setReschedulingBooking(null);
            setSelectedSlotId('');
          }}></div>
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-md p-6 z-10 relative shadow-2xl">
            <div className="flex items-center gap-3 text-indigo-400 mb-3">
              <RotateCcw className="w-6 h-6" />
              <h2 className="text-xl font-bold text-white">Reschedule Appointment</h2>
            </div>
            <p className="text-slate-400 text-xs mb-6 font-light">
              Select an alternative availability slot. The current reservation with{' '}
              <span className="text-white font-semibold">{reschedulingBooking.slot.provider.name}</span> will be cancelled.
            </p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2 uppercase tracking-wider">
                  Select New Availability Slot
                </label>
                {slotsLoading ? (
                  <div className="h-10 bg-slate-900 border border-white/10 rounded-lg animate-pulse"></div>
                ) : availableSlots.length === 0 ? (
                  <div className="p-3 bg-slate-900/50 border border-white/5 rounded-lg flex items-center gap-2 text-xs text-amber-400">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>No other available slots are currently open.</span>
                  </div>
                ) : (
                  <select
                    value={selectedSlotId}
                    onChange={(e) => setSelectedSlotId(e.target.value)}
                    className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2.5 text-slate-200 text-xs focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
                  >
                    <option value="">-- Choose a Slot --</option>
                    {availableSlots
                      .filter((s) => s.id !== reschedulingBooking.slotId) // Don't show current slot
                      .map((s) => {
                        const timeStr = `${s.provider.name} - ${formatInTimezone(
                          new Date(s.startTime),
                          timezone,
                          'eee, MMM d (hh:mm a)'
                        )}`;
                        return (
                          <option key={s.id} value={s.id}>
                            {timeStr}
                          </option>
                        );
                      })}
                  </select>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                disabled={rescheduleLoading}
                onClick={() => {
                  setReschedulingBooking(null);
                  setSelectedSlotId('');
                }}
                className="flex-1 py-2 bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={rescheduleLoading || !selectedSlotId}
                onClick={handleRescheduleBooking}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {rescheduleLoading ? 'Rescheduling...' : 'Reschedule'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
