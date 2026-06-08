'use client';

import Navbar from '@/components/Navbar';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/Providers';
import { formatInTimezone } from '@/lib/timezone';
import { Calendar as CalendarIcon, Clock, User, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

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

export default function SlotsPage() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [bookingSlot, setBookingSlot] = useState<Slot | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  const timezone = session?.user?.timezone || 'UTC';

  const fetchSlots = useCallback(async () => {
    setLoading(true);
    try {
      const url = new URL('/api/slots', window.location.origin);
      if (dateFilter) {
        url.searchParams.set('date', dateFilter);
      }
      url.searchParams.set('timezone', timezone);
      url.searchParams.set('page', page.toString());
      url.searchParams.set('limit', '6');

      const res = await fetch(url.toString());
      const data = await res.json();
      if (res.ok) {
        setSlots(data.slots || []);
        setTotalPages(data.pagination?.totalPages || 1);
      } else {
        toast(data.message || 'Failed to fetch slots.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong while fetching slots.', 'error');
    } finally {
      setLoading(false);
    }
  }, [dateFilter, page, timezone, toast]);

  useEffect(() => {
    if (session) {
      fetchSlots();
    }
  }, [session, fetchSlots]);

  const handleBookSlot = async () => {
    if (!bookingSlot) return;
    setBookingLoading(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId: bookingSlot.id }),
      });
      const data = await res.json();
      if (res.ok) {
        toast('Slot booked successfully!', 'success');
        setBookingSlot(null);
        fetchSlots();
      } else {
        toast(data.message || 'Failed to book slot.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong during booking.', 'error');
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Available Slots</h1>
            <p className="text-slate-400 text-sm mt-1">
              Browse and book available appointments. Showing times in{' '}
              <span className="text-indigo-400 font-semibold">{timezone}</span>.
            </p>
          </div>

          {/* Date Filter & Clear */}
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                type="date"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
                className="bg-slate-900 border border-white/10 rounded-lg px-4 py-2 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
              />
            </div>
            {dateFilter && (
              <button
                onClick={() => {
                  setDateFilter('');
                  setPage(1);
                }}
                className="px-3 py-2 text-xs font-semibold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 rounded-lg transition-colors cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading / Grid / Empty State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card rounded-2xl p-6 h-48 animate-pulse flex flex-col justify-between">
                <div className="space-y-3">
                  <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                  <div className="h-3 bg-slate-800 rounded w-1/2"></div>
                </div>
                <div className="h-10 bg-slate-800 rounded-lg w-full"></div>
              </div>
            ))}
          </div>
        ) : slots.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center max-w-lg mx-auto border border-white/5 mt-12">
            <CalendarIcon className="w-12 h-12 text-slate-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-white mb-1">No Available Slots Found</h3>
            <p className="text-slate-400 text-sm font-light">
              {dateFilter
                ? `There are no available slots for the selected date (${dateFilter}) in this timezone.`
                : 'There are no upcoming slots available. Check back later!'}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {slots.map((slot) => {
                const dateText = formatInTimezone(new Date(slot.startTime), timezone, 'eeee, MMMM d, yyyy');
                const startText = formatInTimezone(new Date(slot.startTime), timezone, 'hh:mm a');
                const endText = formatInTimezone(new Date(slot.endTime), timezone, 'hh:mm a');

                return (
                  <div key={slot.id} className="glass-card rounded-2xl p-6 flex flex-col justify-between group">
                    <div>
                      <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/10 text-indigo-400">
                          <User className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">Provider</p>
                          <h3 className="text-white text-sm font-semibold group-hover:text-indigo-400 transition-colors">
                            {slot.provider.name}
                          </h3>
                        </div>
                      </div>

                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <CalendarIcon className="w-3.5 h-3.5 text-slate-400" />
                          <span>{dateText}</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-slate-300">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>
                            {startText} - {endText}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setBookingSlot(slot)}
                      className="w-full py-2.5 bg-indigo-600/90 hover:bg-indigo-500 border border-indigo-500/30 text-white font-semibold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-600/10 group-hover:shadow-indigo-600/20 cursor-pointer"
                    >
                      Book Appointment
                      <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  className="p-2 bg-slate-900 border border-white/10 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <span className="text-xs text-slate-400">
                  Page <span className="text-white font-semibold">{page}</span> of{' '}
                  <span className="text-white font-semibold">{totalPages}</span>
                </span>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  className="p-2 bg-slate-900 border border-white/10 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Confirmation Modal */}
      {bookingSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={() => setBookingSlot(null)}></div>
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-md p-6 z-10 animate-scale-in relative shadow-2xl">
            <h2 className="text-xl font-bold text-white mb-2">Confirm Booking</h2>
            <p className="text-slate-400 text-xs mb-6 font-light">
              Please review the details below to confirm your slot reservation.
            </p>

            <div className="bg-slate-900/50 border border-white/5 rounded-xl p-4 space-y-3 mb-6">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Provider:</span>
                <span className="text-white font-semibold">{bookingSlot.provider.name}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Date:</span>
                <span className="text-white font-semibold">
                  {formatInTimezone(new Date(bookingSlot.startTime), timezone, 'eee, MMM d, yyyy')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Time:</span>
                <span className="text-white font-semibold text-right">
                  {formatInTimezone(new Date(bookingSlot.startTime), timezone, 'hh:mm a')} -{' '}
                  {formatInTimezone(new Date(bookingSlot.endTime), timezone, 'hh:mm a')}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Display Timezone:</span>
                <span className="text-indigo-400 font-semibold">{timezone}</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                disabled={bookingLoading}
                onClick={() => setBookingSlot(null)}
                className="flex-1 py-2 bg-slate-900 border border-white/10 hover:bg-slate-800 text-slate-300 font-semibold rounded-xl text-xs transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                disabled={bookingLoading}
                onClick={handleBookSlot}
                className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl text-xs transition-all shadow-lg shadow-indigo-600/20 disabled:opacity-50 cursor-pointer"
              >
                {bookingLoading ? 'Reserving...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
