'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  Coins,
  Lock,
  TrendingUp,
  GraduationCap,
  History,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownLeft,
  RefreshCcw,
} from 'lucide-react';
import { Button, Card, Badge, LoadingSkeleton } from '../../components/UI';

export default function WalletPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [wallet, setWallet] = useState<any>(null);
  const [ledger, setLedger] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const fetchWalletData = async () => {
    try {
      const [walletData, ledgerData] = await Promise.all([
        api.get('/wallet'),
        api.get(`/ledger/ledger?page=${page}&limit=25`),
      ]);
      setWallet(walletData);
      setLedger(ledgerData.transactions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
      return;
    }
    if (user) {
      fetchWalletData();
    }
  }, [user, authLoading, page, router]);

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'SYSTEM_GRANT':
        return <Badge variant="indigo">Welcome Bonus</Badge>;
      case 'SESSION_SETTLEMENT':
        return <Badge variant="green">Teaching Earned</Badge>;
      case 'BOOKING_ESCROW':
        return <Badge variant="amber">Escrow Locked</Badge>;
      case 'ESCROW_REFUND':
        return <Badge variant="cyan">Refunded</Badge>;
      case 'ADMIN_ADJUSTMENT':
        return <Badge variant="slate">Admin Adjustment</Badge>;
      default:
        return <Badge variant="slate">{type}</Badge>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Credit Wallet & Ledger</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          SkillHop operates on an append-only, non-monetary credit economy. Every movement is permanently recorded.
        </p>
      </div>

      {/* Wallet Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-brand-600">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-brand-600" />
            Available Balance
          </span>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {wallet?.availableBalance ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Spendable on any mentor session</p>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-amber-500" />
            Escrow Balance
          </span>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {wallet?.escrowBalance ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Reserved for upcoming sessions</p>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            Lifetime Earned
          </span>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {wallet?.totalEarned ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Earned through verified teaching</p>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
            <GraduationCap className="w-4 h-4 text-purple-500" />
            Lifetime Spent
          </span>
          <div className="text-3xl font-extrabold text-slate-900 mt-2">
            {wallet?.totalSpent ?? 0}
          </div>
          <p className="text-[11px] text-slate-400 mt-3">Invested in learning from peers</p>
        </Card>
      </div>

      {/* Immutable Transaction Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-brand-600" />
            Append-Only Credit Ledger
          </h2>
          <span className="text-xs text-slate-400">
            Guaranteed Atomic & Immutable
          </span>
        </div>

        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Transaction Ref</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ledger.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-400">
                      No ledger transactions found.
                    </td>
                  </tr>
                ) : (
                  ledger.map((tx) => {
                    const isPositive = tx.amount > 0;
                    return (
                      <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                          {new Date(tx.createdAt).toLocaleString()}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-[11px] text-slate-600">
                          {tx.transactionRef}
                        </td>
                        <td className="py-3.5 px-4">{getTypeBadge(tx.type)}</td>
                        <td className="py-3.5 px-4 text-slate-800 max-w-xs truncate">
                          {tx.description}
                          {tx.booking?.skill && (
                            <span className="text-slate-400 ml-1">
                              ({tx.booking.skill.name})
                            </span>
                          )}
                        </td>
                        <td
                          className={`py-3.5 px-4 text-right font-bold whitespace-nowrap ${
                            isPositive ? 'text-emerald-600' : 'text-slate-700'
                          }`}
                        >
                          {isPositive ? `+${tx.amount}` : tx.amount} Credits
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-500 whitespace-nowrap">
                          <span className="text-slate-400 font-normal">{tx.balanceBefore} → </span>
                          <span className="font-bold text-slate-900">{tx.balanceAfter}</span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}
