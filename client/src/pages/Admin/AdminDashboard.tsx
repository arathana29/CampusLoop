import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldCheck,
  Users,
  Repeat,
  Coins,
  AlertCircle,
  CheckCircle2,
  Trash2,
  Plus,
  Search,
  Scale,
  Flag,
  History,
  ArrowRight,
} from 'lucide-react';
import { api } from '../../api/client';
import { User, ApprovedDomain, Dispute, AuditLog } from '../../types';

export const AdminDashboard: React.FC = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState<any>({
    totalStudents: 0,
    verifiedStudents: 0,
    totalSkills: 0,
    completedExchanges: 0,
    totalResources: 0,
    pendingDisputes: 0,
    pendingReports: 0,
    creditsInCirculation: 0,
  });

  const [activeTab, setActiveTab] = useState<'students' | 'domains' | 'disputes' | 'reports' | 'audit'>('students');

  // Students Tab State
  const [students, setStudents] = useState<User[]>([]);
  const [studentSearch, setStudentSearch] = useState('');
  const [adjustingStudent, setAdjustingStudent] = useState<User | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(20);
  const [adjustReason, setAdjustReason] = useState('Campus Peer Mentor Grant');

  // Domains Tab State
  const [domains, setDomains] = useState<ApprovedDomain[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [newCollegeName, setNewCollegeName] = useState('');

  // Disputes Tab State
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [resolvingDispute, setResolvingDispute] = useState<Dispute | null>(null);
  const [resolutionAction, setResolutionAction] = useState<'REFUND_LEARNER' | 'DISMISS'>('REFUND_LEARNER');
  const [resolutionNotes, setResolutionNotes] = useState('');

  // Reports Tab State
  const [reports, setReports] = useState<any[]>([]);

  // Audit Logs Tab State
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  const [notice, setNotice] = useState<string | null>(null);

  // Load stats and primary data
  const fetchAllAdminData = async () => {
    try {
      const [statsRes, studentsRes, domainsRes, disputesRes, reportsRes, auditRes] =
        await Promise.all([
          api.get('/admin/stats'),
          api.get<{ students: User[] }>(`/admin/students?q=${studentSearch}`),
          api.get<{ domains: ApprovedDomain[] }>('/admin/domains'),
          api.get<{ disputes: Dispute[] }>('/admin/disputes'),
          api.get<{ reports: any[] }>('/admin/reports'),
          api.get<{ logs: AuditLog[] }>('/admin/audit-logs'),
        ]);

      setStats(statsRes);
      setStudents(studentsRes.students || []);
      setDomains(domainsRes.domains || []);
      setDisputes(disputesRes.disputes || []);
      setReports(reportsRes.reports || []);
      setAuditLogs(auditRes.logs || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, [studentSearch]);

  // Toggle student verify
  const handleToggleVerify = async (studentId: string) => {
    try {
      const data = await api.patch(`/admin/students/${studentId}/toggle-verify`);
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, isVerified: data.isVerified } : s))
      );
      setNotice(data.message);
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Verification update failed.');
    }
  };

  // Adjust Student Credits
  const handleCreditAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustingStudent) return;

    try {
      await api.post('/admin/credits/adjust', {
        studentId: adjustingStudent.id,
        amount: adjustAmount,
        reason: adjustReason,
      });

      setNotice(`Adjusted credits for ${adjustingStudent.fullName} by ${adjustAmount}.`);
      setAdjustingStudent(null);
      await fetchAllAdminData();
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Credit adjustment failed.');
    }
  };

  // Add Domain
  const handleAddDomain = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomain || !newCollegeName) return;

    try {
      await api.post('/admin/domains', {
        domain: newDomain,
        collegeName: newCollegeName,
      });
      setNewDomain('');
      setNewCollegeName('');
      setNotice('New approved college email domain added.');
      await fetchAllAdminData();
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to add domain.');
    }
  };

  // Delete Domain
  const handleDeleteDomain = async (id: string) => {
    if (!window.confirm('Remove this approved college domain?')) return;
    try {
      await api.delete(`/admin/domains/${id}`);
      setNotice('Domain removed.');
      await fetchAllAdminData();
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to delete domain.');
    }
  };

  // Resolve Dispute
  const handleResolveDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingDispute) return;

    try {
      await api.patch(`/admin/disputes/${resolvingDispute.id}/resolve`, {
        resolutionAction,
        notes: resolutionNotes,
      });
      setNotice('Dispute successfully resolved.');
      setResolvingDispute(null);
      await fetchAllAdminData();
      setTimeout(() => setNotice(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to resolve dispute.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Admin Header */}
      <div className="pb-4 border-b border-cream-400 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-terracotta-600" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-forest-900 tracking-tight">
              Campus Administration Console
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-forest-600 mt-1">
            Platform governance, institutional domain whitelist, credit ledgers, disputes, and audit trails.
          </p>
        </div>

        <span className="text-xs font-bold bg-terracotta-50 text-terracotta-800 px-3 py-1.5 rounded-xl border border-terracotta-200 self-start sm:self-auto">
          Admin: {user?.fullName}
        </span>
      </div>

      {notice && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-semibold">{notice}</span>
        </div>
      )}

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-3xl p-5 border border-cream-400 shadow-card">
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
            Total Students
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-forest-900 mt-1 font-mono">
            {stats.totalStudents}
          </p>
          <p className="text-[11px] text-emerald-700 mt-0.5">
            {stats.verifiedStudents} Verified Scholars
          </p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-400 shadow-card">
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
            Credits In Circulation
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-forest-900 mt-1 font-mono">
            {stats.creditsInCirculation}
          </p>
          <p className="text-[11px] text-forest-500 mt-0.5">Non-monetary campus pool</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-400 shadow-card">
          <span className="text-[10px] font-bold uppercase tracking-wider text-forest-500">
            Completed Swaps
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-forest-900 mt-1 font-mono">
            {stats.completedExchanges}
          </p>
          <p className="text-[11px] text-forest-500 mt-0.5">{stats.totalSkills} active skill offerings</p>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-cream-400 shadow-card">
          <span className="text-[10px] font-bold uppercase tracking-wider text-terracotta-600">
            Pending Disputes
          </span>
          <p className="text-2xl sm:text-3xl font-extrabold text-terracotta-600 mt-1 font-mono">
            {stats.pendingDisputes}
          </p>
          <p className="text-[11px] text-forest-500 mt-0.5">{stats.pendingReports} resource flags</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-cream-400 pb-2 overflow-x-auto scrollbar-none">
        {[
          { id: 'students', label: `Students (${students.length})`, icon: Users },
          { id: 'domains', label: `Approved Domains (${domains.length})`, icon: ShieldCheck },
          { id: 'disputes', label: `Disputes Queue (${disputes.length})`, icon: Scale },
          { id: 'reports', label: `Reported Resources (${reports.length})`, icon: Flag },
          { id: 'audit', label: `Audit Log (${auditLogs.length})`, icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                activeTab === tab.id
                  ? 'bg-forest-800 text-cream-200 shadow-subtle'
                  : 'text-forest-700 hover:bg-cream-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Students Management */}
      {activeTab === 'students' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card overflow-hidden space-y-4">
          <div className="p-4 sm:p-6 border-b border-cream-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h3 className="font-bold text-sm text-forest-900">Registered Campus Students</h3>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-forest-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-cream-100 border border-cream-300 text-xs text-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-800"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-cream-100 text-forest-700 font-bold border-b border-cream-300">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Department</th>
                  <th className="px-6 py-3.5">Credits Balance</th>
                  <th className="px-6 py-3.5 text-center">Verified Domain</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-200">
                {students.map((st) => (
                  <tr key={st.id} className="hover:bg-cream-100/60 transition-colors">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-forest-900">{st.fullName}</p>
                        <p className="text-[10px] text-forest-500">{st.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-forest-700">{st.department}</td>
                    <td className="px-6 py-4 font-mono font-bold text-forest-900">
                      {st.credits} credits
                    </td>
                    <td className="px-6 py-4 text-center">
                      <button
                        onClick={() => handleToggleVerify(st.id)}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-colors ${
                          st.isVerified
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                        }`}
                      >
                        {st.isVerified ? 'Verified ✓' : 'Unverified ✕'}
                      </button>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setAdjustingStudent(st)}
                        className="px-3 py-1 rounded-lg bg-forest-800 text-cream-200 text-[11px] font-semibold hover:bg-forest-900"
                      >
                        Adjust Credits
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Approved Domains */}
      {activeTab === 'domains' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card p-6 sm:p-8 space-y-6">
          <div>
            <h3 className="font-bold text-sm text-forest-900">Approved Institutional Domains</h3>
            <p className="text-xs text-forest-600 mt-0.5">
              Only student emails ending with these whitelisted domains can register and swap on campus.
            </p>
          </div>

          <form onSubmit={handleAddDomain} className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex flex-col sm:flex-row items-center gap-3">
            <input
              type="text"
              required
              placeholder="e.g. columbia.edu"
              value={newDomain}
              onChange={(e) => setNewDomain(e.target.value)}
              className="w-full sm:w-56 px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs text-forest-900 font-mono"
            />
            <input
              type="text"
              required
              placeholder="College / University Name"
              value={newCollegeName}
              onChange={(e) => setNewCollegeName(e.target.value)}
              className="w-full sm:flex-1 px-3 py-2 rounded-xl bg-white border border-cream-400 text-xs text-forest-900"
            />
            <button
              type="submit"
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900 shrink-0 flex items-center justify-center gap-1"
            >
              <Plus className="w-4 h-4" />
              <span>Add Domain</span>
            </button>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {domains.map((dom) => (
              <div
                key={dom.id}
                className="p-3.5 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between"
              >
                <div>
                  <p className="font-mono font-bold text-xs text-forest-900">@{dom.domain}</p>
                  <p className="text-[10px] text-forest-500 truncate max-w-[180px]">{dom.collegeName}</p>
                </div>
                <button
                  onClick={() => handleDeleteDomain(dom.id)}
                  className="p-1.5 rounded-lg text-terracotta-600 hover:bg-terracotta-50"
                  title="Remove domain"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Disputes Queue */}
      {activeTab === 'disputes' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card p-6 sm:p-8 space-y-4">
          <h3 className="font-bold text-sm text-forest-900">Campus Dispute Queue</h3>
          <p className="text-xs text-forest-600">Review reported session no-shows or misconduct and release/refund credits.</p>

          {disputes.length === 0 ? (
            <div className="p-8 text-center text-xs text-forest-500">
              No open disputes currently pending moderator review.
            </div>
          ) : (
            <div className="space-y-3">
              {disputes.map((dsp) => (
                <div
                  key={dsp.id}
                  className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-terracotta-50 text-terracotta-800 border border-terracotta-200">
                        {dsp.status}
                      </span>
                      <span className="text-xs font-bold text-forest-900">
                        Reason: {dsp.reason}
                      </span>
                    </div>
                    <p className="text-xs text-forest-700">
                      Filed by <strong>{dsp.filer?.fullName}</strong> against{' '}
                      <strong>{dsp.against?.fullName}</strong>
                    </p>
                    <p className="text-xs text-forest-600 italic">"{dsp.details}"</p>
                  </div>

                  {dsp.status === 'OPEN' && (
                    <button
                      onClick={() => setResolvingDispute(dsp)}
                      className="px-4 py-2 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900 shrink-0 self-start md:self-auto"
                    >
                      Resolve Dispute
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Reports Queue */}
      {activeTab === 'reports' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card p-6 sm:p-8 space-y-4">
          <h3 className="font-bold text-sm text-forest-900">Reported Academic Resources</h3>
          <p className="text-xs text-forest-600">Flagged for inaccurate solutions, copyright, or honor code issues.</p>

          {reports.length === 0 ? (
            <div className="p-8 text-center text-xs text-forest-500">
              Zero active reports flagged by students.
            </div>
          ) : (
            <div className="space-y-3">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className="p-4 rounded-2xl bg-cream-100 border border-cream-300 flex items-center justify-between"
                >
                  <div>
                    <span className="text-[10px] font-bold text-terracotta-600 px-2 py-0.5 rounded bg-terracotta-50">
                      {rep.targetType}
                    </span>
                    <p className="text-xs font-bold text-forest-900 mt-1">Reason: {rep.reason}</p>
                    <p className="text-[11px] text-forest-500">Reported by {rep.reporter.fullName}</p>
                  </div>
                  <span className="text-xs font-semibold text-forest-600">Status: {rep.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Audit Log */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-cream-400 shadow-card p-6 sm:p-8 space-y-4">
          <h3 className="font-bold text-sm text-forest-900">Administrative Audit Trail</h3>
          <p className="text-xs text-forest-600">Immutable ledger of administrative actions and moderation adjustments.</p>

          <div className="divide-y divide-cream-200 text-xs">
            {auditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-forest-900 px-2 py-0.5 rounded bg-cream-200">
                    {log.action}
                  </span>
                  <p className="text-forest-700 mt-1">{log.details}</p>
                </div>
                <span className="text-[10px] text-forest-400 whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Adjust Credit Modal */}
      {adjustingStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-cream-400 shadow-elevated space-y-4">
            <h3 className="font-extrabold text-base text-forest-900">Adjust Student Credits</h3>
            <p className="text-xs text-forest-600">
              For student: <strong className="text-forest-900">{adjustingStudent.fullName}</strong>{' '}
              (Current: {adjustingStudent.credits} credits)
            </p>

            <form onSubmit={handleCreditAdjustSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Adjustment Amount (+ or -)
                </label>
                <input
                  type="number"
                  required
                  value={adjustAmount}
                  onChange={(e) => setAdjustAmount(parseInt(e.target.value, 10))}
                  placeholder="e.g. 20 or -15"
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Mandatory Reason (Logged in Audit Trail)
                </label>
                <input
                  type="text"
                  required
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  placeholder="e.g. Department scholarship grant or correction"
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAdjustingStudent(null)}
                  className="px-3 py-1.5 text-xs text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900"
                >
                  Execute Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Dispute Modal */}
      {resolvingDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-950/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 border border-cream-400 shadow-elevated space-y-4">
            <h3 className="font-extrabold text-base text-forest-900">Resolve Dispute</h3>
            <p className="text-xs text-forest-600">
              Reason: <strong>{resolvingDispute.reason}</strong>
            </p>

            <form onSubmit={handleResolveDispute} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Resolution Action
                </label>
                <select
                  value={resolutionAction}
                  onChange={(e) => setResolutionAction(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                >
                  <option value="REFUND_LEARNER">Refund Escrowed Credits to Learner</option>
                  <option value="DISMISS">Dismiss Dispute (Uphold Exchange)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-forest-800 mb-1">
                  Resolution Notes
                </label>
                <textarea
                  rows={2}
                  value={resolutionNotes}
                  onChange={(e) => setResolutionNotes(e.target.value)}
                  placeholder="Notes explaining admin decision..."
                  className="w-full px-3 py-2 rounded-xl bg-cream-100 border border-cream-400 text-xs text-forest-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResolvingDispute(null)}
                  className="px-3 py-1.5 text-xs text-forest-600 hover:text-forest-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-xl bg-forest-800 text-cream-200 text-xs font-bold hover:bg-forest-900"
                >
                  Apply Resolution
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
