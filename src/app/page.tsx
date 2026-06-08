import Link from 'next/link';
import { Calendar, Globe, ShieldCheck, UserCheck, ArrowRight } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-slate-950 text-slate-100">
      {/* Background radial blurs */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Header / Nav */}
      <header className="w-full px-6 py-6 flex justify-between items-center max-w-7xl mx-auto z-10">
        <div className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          <Calendar className="w-6 h-6 text-indigo-400" />
          AeroBook
        </div>
        <div className="flex items-center gap-4">
          <Link href="/login" className="text-sm text-slate-400 hover:text-white transition-colors">
            Sign In
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 text-xs font-semibold bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg transition-colors"
          >
            Create Account
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-20 flex flex-col items-center justify-center text-center z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] font-bold uppercase tracking-wider text-indigo-400 mb-6">
          <ShieldCheck className="w-3.5 h-3.5" />
          Atomically-Guaranteed Scheduling
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-none max-w-3xl mb-6">
          Timezone-Aware <br />
          <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            Slot Booking Service
          </span>
        </h1>

        <p className="text-slate-400 text-sm sm:text-base max-w-xl font-light leading-relaxed mb-10">
          A premium, high-concurrency booking engine that handles timezone conversions seamlessly. No double bookings. No calendar conflicts. Just pure scheduling efficiency.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 items-center mb-20">
          <Link
            href="/register"
            className="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-semibold rounded-xl text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/login"
            className="w-full sm:w-auto px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300 font-semibold rounded-xl text-sm transition-all text-center"
          >
            Access Dashboard
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-5xl text-left">
          <div className="glass-card p-6 rounded-2xl">
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/10 rounded-xl text-indigo-400 w-fit mb-4">
              <Globe className="w-5 h-5" />
            </div>
            <h3 className="text-white text-base font-bold mb-2">Timezone Synchronization</h3>
            <p className="text-slate-400 text-xs font-light leading-relaxed">
              Define availability and book slots across different continents. Local times are converted to UTC for database storage and back to local timezones dynamically in the client view.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="p-3 bg-purple-500/10 border border-purple-500/10 rounded-xl text-purple-400 w-fit mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-white text-base font-bold mb-2">Double-Booking Protection</h3>
            <p className="text-slate-400 text-xs font-light leading-relaxed">
              Uses PostgreSQL row-level locking via Prisma transactions (`$transaction`) to ensure that multiple clients trying to book the exact same slot concurrently are handled gracefully.
            </p>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <div className="p-3 bg-pink-500/10 border border-pink-500/10 rounded-xl text-pink-400 w-fit mb-4">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-white text-base font-bold mb-2">Role-Based Dashboards</h3>
            <p className="text-slate-400 text-xs font-light leading-relaxed">
              Dedicated workflows for Providers to list, delete, and monitor slots, and Users to browse slots, book sessions, and reschedule or cancel appointments.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full py-8 border-t border-white/5 text-center text-xs text-slate-500 z-10 mt-auto">
        &copy; {new Date().getFullYear()} AeroBook. All rights reserved. Take-home Interview Assignment.
      </footer>
    </div>
  );
}
