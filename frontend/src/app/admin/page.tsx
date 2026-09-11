'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../lib/auth-context';
import { api } from '../../lib/api';
import {
  ShieldAlert,
  Users,
  Calendar,
  Coins,
  Star,
  CheckCircle2,
  Lock,
  PlusCircle,
  FileText,
} from 'lucide-react';
import { Button, Card, Badge, Modal, LoadingSkeleton } from '../../components/UI';

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [metrics, setMetrics] = useState<any>(null);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [ledgerAudit, setLedgerAudit] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Adjustment Modal
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [adjustAmount, setAdjustAmount] = useState<number>(5);
  const [adjustReason, setAdjustReason] = useState('');
  const [adjustLoading, setAdjustLoading] = useState(false);

  const fetchAdminData = async () => {
    try {
      const [m, u, l] = await Promise.all([
        api.get('/admin/metrics'),
        api.get('/admin/users?limit=15'),
        api.get('/admin/ledger?limit=15'),
      ]);
      setMetrics(m);
      setUsersList(u.users || []);
      setLedgerAudit(l.transactions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && (!user || user.role !== 'ADMIN')) {
      router.push('/dashboard');
      return;
    }
    if (user && user.role === 'ADMIN') {
      fetchAdminData();
    }
  }, [user, authLoading, router]);

  const handleAdjustBalance = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdjustLoading(true);
    try {
      await api.post('/admin/adjust-balance', {
        userId: selectedUserId,
        amount: Number(adjustAmount),
        description: adjustReason,
      });
      setAdjustOpen(false);
      setAdjustReason('');
      await fetchAdminData();
    } catch (err: any) {
      alert(err.message || 'Failed to adjust balance.');
    } finally {
      setAdjustLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <LoadingSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="red">ADMIN CONSOLE</Badge>
            <span className="text-xs text-slate-400">System Monitoring & Governance</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Platform Overview</h1>
        </div>

        <Button size="sm" onClick={() => setAdjustOpen(true)}>
          <PlusCircle className="w-4 h-4 mr-1.5" />
          Manual Credit Adjustment
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            Total Users
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{metrics?.totalUsers || 0}</div>
        </Card>

        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            Total Bookings
          </span>
          <div className="text-2xl font-bold text-slate-900 mt-1">{metrics?.totalBookings || 0}</div>
        </Card>

        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Settled Sessions
          </span>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {metrics?.completedSessions || 0}
          </div>
        </Card>

        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Star className="w-3.5 h-3.5" />
            Platform Rating
          </span>
          <div className="text-2xl font-bold text-amber-500 mt-1">
            {metrics?.averageRating || 5.0}★
          </div>
        </Card>

        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Coins className="w-3.5 h-3.5" />
            Credits Issued
          </span>
          <div className="text-2xl font-bold text-brand-600 mt-1">
            {metrics?.totalCreditsIssued || 0}
          </div>
        </Card>

        <Card className="p-4">
          <span className="text-xs text-slate-400 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" />
            Credits Settled
          </span>
          <div className="text-2xl font-bold text-purple-600 mt-1">
            {metrics?.totalCreditsSettled || 0}
          </div>
        </Card>
      </div>

      {/* Users Management */}
      <div className="space-y-3">
        <h2 className="text-base font-bold text-slate-900">User Credit Accounts</h2>
        <Card className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold text-[10px] uppercase">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4 text-right">Available</th>
                  <th className="py-3 px-4 text-right">Escrowed</th>
                  <th className="py-3 px-4 text-right">Earned</th>
                  <th className="py-3 px-4 text-right">Spent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usersList.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-800">{u.fullName}</span>
                      <p className="text-[11px] text-slate-400">{u.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={u.role === 'ADMIN' ? 'red' : 'indigo'}>{u.role}</Badge>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-brand-600">
                      {u.availableCredits}
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-amber-600">
                      {u.escrowCredits}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-600">{u.totalEarned}</td>
                    <td className="py-3 px-4 text-right text-purple-600">{u.totalSpent}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Adjustment Modal */}
      <Modal isOpen={adjustOpen} onClose={() => setAdjustOpen(false)} title="Manual Credit Adjustment">
        <form onSubmit={handleAdjustBalance} className="space-y-4 text-xs">
          <p className="text-slate-500">
            Administrators cannot silently mutate balances. This action permanently appends an{' '}
            <strong>ADMIN_ADJUSTMENT</strong> record to the credit ledger.
          </p>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target User</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              required
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Select a user...</option>
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.fullName} ({u.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Adjustment Amount (+ to award, - to deduct)
            </label>
            <input
              type="number"
              required
              value={adjustAmount}
              onChange={(e) => setAdjustAmount(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Mandatory Reason / Description
            </label>
            <textarea
              rows={2}
              required
              value={adjustReason}
              onChange={(e) => setAdjustReason(e.target.value)}
              placeholder="e.g. Compensation for platform maintenance downtime"
              className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setAdjustOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" size="sm" loading={adjustLoading}>
              Apply & Record in Ledger
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
