'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RegisterSchema, RegisterInput } from '@/validations';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/Providers';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Calendar } from 'lucide-react';
import { getBrowserTimezone } from '@/lib/timezone';

const TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'Europe/London',
  'America/Los_Angeles',
  'Europe/Paris',
  'Asia/Tokyo',
  'Australia/Sydney',
];

export default function Register() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [detectedTz, setDetectedTz] = useState('UTC');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(RegisterSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'USER',
      timezone: 'UTC',
    },
  });

  useEffect(() => {
    const tz = getBrowserTimezone();
    setDetectedTz(tz);
    setValue('timezone', tz);
  }, [setValue]);

  const onSubmit = async (data: RegisterInput) => {
    setLoading(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        toast('Registration successful! Please sign in.', 'success');
        router.push('/login');
      } else {
        toast(result.message || 'Registration failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      toast('Something went wrong. Please try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen justify-center items-center px-4 py-12 relative overflow-hidden bg-slate-950">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md z-10">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            <Calendar className="w-8 h-8 text-indigo-400" />
            AeroBook
          </div>
        </div>

        <div className="glass-panel p-8 rounded-2xl shadow-2xl border border-white/10 w-full">
          <h2 className="text-2xl font-bold text-center text-white mb-2">Create your account</h2>
          <p className="text-center text-slate-400 text-sm mb-6 font-light">Start scheduling slots seamlessly</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Full Name
              </label>
              <input
                id="name"
                type="text"
                placeholder="John Doe"
                {...register('name')}
                className="w-full bg-slate-900/60 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
              />
              {errors.name && <p className="text-rose-500 text-xs mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                placeholder="john@example.com"
                {...register('email')}
                className="w-full bg-slate-900/60 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
              />
              {errors.email && <p className="text-rose-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className="w-full bg-slate-900/60 border border-white/10 rounded-lg px-4 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
              />
              {errors.password && <p className="text-rose-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="role" className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Role
                </label>
                <select
                  id="role"
                  {...register('role')}
                  className="w-full bg-slate-900/60 border border-white/10 rounded-lg px-3 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
                >
                  <option value="USER" className="bg-slate-950">User (Client)</option>
                  <option value="PROVIDER" className="bg-slate-950">Provider (Host)</option>
                </select>
                {errors.role && <p className="text-rose-500 text-xs mt-1">{errors.role.message}</p>}
              </div>

              <div>
                <label htmlFor="timezone" className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                  Timezone
                </label>
                <select
                  id="timezone"
                  {...register('timezone')}
                  className="w-full bg-slate-900/60 border border-white/10 rounded-lg px-3 py-2.5 text-slate-200 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz} value={tz} className="bg-slate-950">
                      {tz}
                    </option>
                  ))}
                  {!TIMEZONES.includes(detectedTz) && (
                    <option value={detectedTz} className="bg-slate-950">{detectedTz}</option>
                  )}
                </select>
                {errors.timezone && <p className="text-rose-500 text-xs mt-1">{errors.timezone.message}</p>}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg text-sm font-semibold shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-4"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-slate-400 text-xs mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
