'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useState } from 'react';
import { Globe, LogOut, Calendar } from 'lucide-react';

const COMMON_TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'Europe/London',
  'America/Los_Angeles',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export default function Navbar() {
  const { data: session, update: updateSession } = useSession();
  const [showTzDropdown, setShowTzDropdown] = useState(false);

  const handleTzChange = async (newTz: string) => {
    setShowTzDropdown(false);
    try {
      const res = await fetch('/api/user/timezone', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ timezone: newTz }),
      });
      if (res.ok) {
        await updateSession({ timezone: newTz });
        window.location.reload(); // Refresh slots formatting
      }
    } catch (err) {
      console.error('Failed to update timezone:', err);
    }
  };

  return (
    <nav className="glass-panel border-b border-white/10 sticky top-0 z-40 w-full px-6 py-4 flex justify-between items-center shadow-lg">
      <div className="flex items-center gap-8">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent hover:opacity-90 transition-opacity">
          <Calendar className="w-6 h-6 text-indigo-400" />
          AeroBook
        </Link>

        {session && (
          <div className="hidden md:flex items-center gap-4 text-sm font-medium">
            {session.user.role === 'PROVIDER' ? (
              <>
                <Link href="/provider" className="text-slate-300 hover:text-white transition-colors">
                  Dashboard
                </Link>
                <Link href="/provider/slots" className="text-slate-300 hover:text-white transition-colors">
                  Manage Slots
                </Link>
              </>
            ) : (
              <>
                <Link href="/slots" className="text-slate-300 hover:text-white transition-colors">
                  Available Slots
                </Link>
                <Link href="/bookings" className="text-slate-300 hover:text-white transition-colors">
                  My Bookings
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        {session ? (
          <>
            {/* Timezone Selector */}
            <div className="relative">
              <button
                onClick={() => setShowTzDropdown(!showTzDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-xs text-slate-300 transition-colors"
              >
                <Globe className="w-3.5 h-3.5 text-indigo-400" />
                <span>{session.user.timezone}</span>
              </button>

              {showTzDropdown && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl bg-slate-900 border border-white/10 shadow-2xl overflow-hidden z-50">
                  <div className="px-3 py-2 border-b border-white/5 text-slate-400 text-[10px] font-semibold tracking-wider uppercase">
                    Select Timezone
                  </div>
                  <div className="max-h-60 overflow-y-auto py-1">
                    {COMMON_TIMEZONES.map((tz) => (
                      <button
                        key={tz}
                        onClick={() => handleTzChange(tz)}
                        className={`w-full text-left px-3 py-2 text-xs transition-colors hover:bg-indigo-600 hover:text-white ${
                          session.user.timezone === tz ? 'text-indigo-400 font-semibold' : 'text-slate-300'
                        }`}
                      >
                        {tz}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex items-center gap-3 border-l border-white/10 pl-4">
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-sm font-semibold text-slate-200">{session.user.name}</span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
                  {session.user.role}
                </span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                title="Sign Out"
                className="p-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 transition-all cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-all shadow-md shadow-indigo-600/20"
            >
              Get Started
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
}
