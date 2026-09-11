'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { ArrowRight, KeyRound, Mail, AlertCircle } from 'lucide-react';
import { Button, Card } from '../../components/UI';
import { SkillHopLogo } from '../../components/SkillHopLogo';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email, password });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const autofill = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Link href="/" className="inline-flex justify-center mb-4 hover:opacity-95 transition-opacity">
            <SkillHopLogo width={64} height={64} className="h-14 sm:h-16 w-auto" priority />
          </Link>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Welcome back to SkillHop
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Sign in to access your skills, scheduled sessions, and credit wallet.
          </p>
        </div>

        <Card className="shadow-lg border-slate-200">
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <Button type="submit" loading={loading} className="w-full py-2.5 mt-2">
              Sign In
              <ArrowRight className="w-4 h-4 ml-1" />
            </Button>
          </form>

          {/* 1-Click Demo Accounts for Project Viva/Evaluation */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
              Demo Test Accounts (Click to Fill)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => autofill('learner@skillhop.local')}
                className="text-left p-2 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 text-xs transition-colors"
              >
                <div className="font-semibold text-slate-800">Fresh Learner</div>
                <div className="text-[10px] text-brand-600">5 Starter Credits</div>
              </button>
              <button
                type="button"
                onClick={() => autofill('aarav@skillhop.local')}
                className="text-left p-2 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 text-xs transition-colors"
              >
                <div className="font-semibold text-slate-800">Aarav (Mentor)</div>
                <div className="text-[10px] text-emerald-600">React.js Expert</div>
              </button>
              <button
                type="button"
                onClick={() => autofill('meera@skillhop.local')}
                className="text-left p-2 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 text-xs transition-colors"
              >
                <div className="font-semibold text-slate-800">Meera (Mentor)</div>
                <div className="text-[10px] text-purple-600">Figma & UI/UX</div>
              </button>
              <button
                type="button"
                onClick={() => autofill('admin@skillhop.local')}
                className="text-left p-2 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 text-xs transition-colors"
              >
                <div className="font-semibold text-slate-800">Administrator</div>
                <div className="text-[10px] text-slate-500">System Governance</div>
              </button>
            </div>
          </div>
        </Card>

        <p className="text-center text-xs text-slate-500">
          Don&apos;t have an account yet?{' '}
          <Link href="/register" className="font-semibold text-brand-600 hover:underline">
            Register and claim 5 credits
          </Link>
        </p>
      </div>
    </div>
  );
}
