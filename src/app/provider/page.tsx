'use client';

import Navbar from '@/components/Navbar';
import { useSession } from 'next-auth/react';
import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/components/Providers';
import { formatInTimezone } from '@/lib/timezone';
import { Calendar, CheckCircle2, AlertCircle, Users, Activity } from 'lucide-react';
import Link from 'next/link';

interface Slot {
  id: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

interface UserInfo {
  id: string;
  name: string;
  email: string;
  timezone: string;
}

interface Booking {
  id: string;
  slotId: string;
  userId: string;
  status: 'ACTIVE' | 'CANCELLED';
  createdAt: string;
  slot: Slot;
  user: UserInfo;
}

export default function ProviderDashboard() {
  const { data: session } = useSession();
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);

  const timezone = session?.user?.timezone || 'UTC';

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const resBookings = await fetch('/api/bookings');
      const dataBookings = await resBookings.json();

      const resSlots = await fetch('/api/provider/slots');
      const dataSlots = await resSlots.json();

      if (resBookings.ok && resSlots.ok) {
        setBookings(dataBookings.bookings || []);
        setSlots(dataSlots.slots || []);
      } else {
        toast('Failed to load dashboard data.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong while loading dashboard data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session, fetchData]);

  const totalSlots = slots.length;
  const bookedSlots = slots.filter((s) => s.isBooked).length;
  const availableSlots = slots.filter((s) => !s.isBooked && new Date(s.startTime) > new Date()).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950">
      <Navbar />

      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Provider Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">
              Overview of your availability slots and active sessions. Times are in{' '}
              <span className="text-indigo-400 font-semibold">{timezone}</span>.
            </p>
          </div>
          <Link
            href="/provider/slots"
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/20 transition-all text-center cursor-pointer"
          >
            Manage Slots
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-10">
          <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 text-indigo-500/10">
              <Calendar className="w-16 h-16" />
            </div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Slots</p>
            <h3 className="text-3xl font-extrabold text-white mt-2">
              {loading ? '...' : totalSlots}
            </h3>
            <p className="text-[10px] text-slate-500 mt-2">All created slots in database</p>
          </div>

          <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 text-emerald-500/10">
              <CheckCircle2 className="w-16 h-16" />
            </div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Booked Slots</p>
            <h3 className="text-3xl font-extrabold text-emerald-400 mt-2">
              {loading ? '...' : bookedSlots}
            </h3>
            <p className="text-[10px] text-slate-500 mt-2">Slots scheduled by clients</p>
          </div>

          <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 text-amber-500/10">
              <AlertCircle className="w-16 h-16" />
            </div>
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Available Slots</p>
            <h3 className="text-3xl font-extrabold text-amber-400 mt-2">
              {loading ? '...' : availableSlots}
            </h3>
            <p className="text-[10px] text-slate-500 mt-2">Future open availability slots</p>
          </div>
        </div>

        {/* Active Session Bookings */}
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-indigo-400" />
          Scheduled Appointments
        </h2>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-card rounded-xl p-6 h-20 animate-pulse"></div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 shadow-2xl">
            <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-base font-bold text-slate-300 mb-1">No Bookings Yet</h3>
            <p className="text-slate-500 text-xs font-light max-w-sm mx-auto">
              Your slots are currently open or haven&apos;t been booked by any client yet. Share your schedule to receive bookings.
            </p>
          </div>
        ) : (
          <div className="glass-panel rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-slate-300 text-xs font-semibold uppercase tracking-wider">
                    <th className="px-6 py-4">Client Name</th>
                    <th className="px-6 py-4">Client Email</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Time ({timezone})</th>
                    <th className="px-6 py-4">Client Timezone</th>
                    <th className="px-6 py-4">Status</th>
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
                        <td className="px-6 py-4 font-medium text-slate-200">{booking.user.name}</td>
                        <td className="px-6 py-4 text-slate-300">{booking.user.email}</td>
                        <td className="px-6 py-4 text-slate-300">{dateText}</td>
                        <td className="px-6 py-4 text-slate-300">{timeText}</td>
                        <td className="px-6 py-4 text-slate-400 text-xs">{booking.user.timezone}</td>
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
