import { useEffect, useState, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Users, Briefcase, TrendingUp, BarChart3, Trash2, LogOut,
  Shield, ChevronLeft, ChevronRight, Loader2, Clock, RefreshCw, UserCheck, UserX
} from 'lucide-react';

const API = 'http://localhost:3001/api';

type Tab = 'stats' | 'users' | 'jobs';

function useAdminApi() {
  const token = localStorage.getItem('admin_token');
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const request = async (url: string, options?: RequestInit) => {
    const res = await fetch(`${API}${url}`, { ...options, headers });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Xatolik yuz berdi');
    }
    return data;
  };

  return {
    get: (url: string) => request(url),
    del: (url: string) => request(url, { method: 'DELETE' }),
    patch: (url: string, body: any) => request(url, { method: 'PATCH', body: JSON.stringify(body) }),
  };
}

const statusColor: Record<string, string> = {
  ACTIVE: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  FULL: 'bg-yellow-500/15 text-yellow-400 border-yellow-500/30',
  DONE: 'bg-slate-500/15 text-slate-400 border-slate-500/30',
};

export default function AdminPanel() {
  const adminToken = localStorage.getItem('admin_token');
  if (!adminToken) return <Navigate to="/admin/login" replace />;

  const { get, del, patch } = useAdminApi();
  const [tab, setTab] = useState<Tab>('stats');
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [jobsTotal, setJobsTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [jobsPage, setJobsPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{isOpen: boolean, type: 'USER' | 'JOB' | null, id: string, name: string}>({ isOpen: false, type: null, id: '', name: '' });

  const loadStats = useCallback(async () => {
    try {
      const data = await get('/admin/stats');
      setStats(data);
    } catch {}
  }, []);

  const loadUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await get(`/admin/users?page=${page}&limit=10`);
      setUsers(data.users);
      setUsersTotal(data.total);
    } catch {} finally { setLoading(false); }
  }, []);

  const loadJobs = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const data = await get(`/admin/jobs?page=${page}&limit=10`);
      setJobs(data.jobs);
      setJobsTotal(data.total);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { if (tab === 'users') loadUsers(usersPage); }, [tab, usersPage]);
  useEffect(() => { if (tab === 'jobs') loadJobs(jobsPage); }, [tab, jobsPage]);

  const handleDeleteUser = (id: string, name: string) => {
    setConfirmDelete({ isOpen: true, type: 'USER', id, name });
  };

  const handleDeleteJob = (id: string, title: string) => {
    setConfirmDelete({ isOpen: true, type: 'JOB', id, name: title });
  };

  const executeDelete = async () => {
    if (!confirmDelete.id || !confirmDelete.type) return;
    try {
      if (confirmDelete.type === 'USER') {
        await del(`/admin/users/${confirmDelete.id}`);
        toast.success('Foydalanuvchi o\'chirildi');
        loadUsers(usersPage);
      } else {
        await del(`/admin/jobs/${confirmDelete.id}`);
        toast.success('Ish e\'loni o\'chirildi');
        loadJobs(jobsPage);
      }
      loadStats();
    } catch (err: any) { 
      toast.error(err.message || 'Xato yuz berdi'); 
    } finally {
      setConfirmDelete({ isOpen: false, type: null, id: '', name: '' });
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await patch(`/admin/jobs/${id}/status`, { status });
      toast.success('Status yangilandi');
      loadJobs(jobsPage);
    } catch (err: any) { 
      toast.error(err.message || 'Xato yuz berdi'); 
    }
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/admin/login';
  };

  const PAGE_LIMIT = 10;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Sidebar */}
      <div className="flex h-screen">
        <aside className="w-64 bg-slate-900 border-r border-white/8 flex flex-col shrink-0">
          {/* Logo */}
          <div className="p-6 border-b border-white/8">
            <div className="flex items-center gap-3">
              <div className="bg-linear-to-br from-indigo-500 to-purple-600 p-2 rounded-xl">
                <Shield size={22} className="text-white" />
              </div>
              <div>
                <div className="font-bold text-white text-lg leading-none">IshTop</div>
                <div className="text-indigo-400 text-xs mt-0.5">Admin Panel</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 p-4 space-y-1">
            {([
              { id: 'stats', label: 'Statistika', icon: BarChart3 },
              { id: 'users', label: 'Foydalanuvchilar', icon: Users },
              { id: 'jobs', label: 'Ish e\'lonlari', icon: Briefcase },
            ] as { id: Tab; label: string; icon: any }[]).map(item => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                  tab === item.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </nav>

          {/* User info + logout */}
          <div className="p-4 border-t border-white/8">
            <div className="bg-white/5 rounded-xl p-3 mb-3">
              <div className="text-xs text-slate-400 mb-0.5">Kirgan foydalanuvchi</div>
              <div className="text-sm font-semibold text-white">Admin</div>
              <div className="text-xs text-indigo-400">+998901513308</div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
            >
              <LogOut size={16} /> Chiqish
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-white/8 px-8 py-4">
            <h1 className="text-xl font-bold text-white">
              {tab === 'stats' && 'Statistika'}
              {tab === 'users' && 'Foydalanuvchilar boshqaruvi'}
              {tab === 'jobs' && 'Ish e\'lonlari boshqaruvi'}
            </h1>
          </div>

          <div className="p-8">
            {/* STATS TAB */}
            {tab === 'stats' && (
              <div>
                <div className="grid grid-cols-2 xl:grid-cols-3 gap-5 mb-8">
                  {stats ? ([
                    { label: 'Jami foydalanuvchilar', value: stats.totalUsers, icon: Users, color: 'from-indigo-500 to-indigo-700', light: 'bg-indigo-500/10 text-indigo-400' },
                    { label: 'Jami ish e\'lonlari', value: stats.totalJobs, icon: Briefcase, color: 'from-purple-500 to-purple-700', light: 'bg-purple-500/10 text-purple-400' },
                    { label: 'Aktiv ishlar', value: stats.activeJobs, icon: TrendingUp, color: 'from-emerald-500 to-emerald-700', light: 'bg-emerald-500/10 text-emerald-400' },
                    { label: 'Ishchilar', value: stats.totalWorkers, icon: UserCheck, color: 'from-sky-500 to-sky-700', light: 'bg-sky-500/10 text-sky-400' },
                    { label: 'Ish beruvchilar', value: stats.totalEmployers, icon: UserX, color: 'from-amber-500 to-amber-700', light: 'bg-amber-500/10 text-amber-400' },
                  ] as any[]).map(stat => (
                    <div key={stat.label} className="bg-white/5 border border-white/8 rounded-2xl p-6 flex items-center gap-4 hover:bg-white/8 transition-all duration-200">
                      <div className={`p-3 rounded-xl ${stat.light}`}>
                        <stat.icon size={24} />
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-white">{stat.value}</div>
                        <div className="text-slate-400 text-sm mt-0.5">{stat.label}</div>
                      </div>
                    </div>
                  )) : (
                    <div className="col-span-3 flex items-center justify-center py-16">
                      <Loader2 size={32} className="animate-spin text-indigo-400" />
                    </div>
                  )}
                </div>
                <button onClick={loadStats} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
                  <RefreshCw size={14} /> Yangilash
                </button>
              </div>
            )}

            {/* USERS TAB */}
            {tab === 'users' && (
              <div>
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 size={32} className="animate-spin text-indigo-400" />
                  </div>
                ) : (
                  <>
                    <div className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-white/8 bg-white/3">
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Ism</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Telefon</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Rol</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Ishlar</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Sana</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {users.map((user, i) => (
                            <tr key={user.id} className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i % 2 === 0 ? '' : 'bg-white/2'}`}>
                              <td className="px-5 py-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-xl bg-linear-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                                    {user.name[0]}
                                  </div>
                                  <span className="font-medium text-white text-sm">{user.name}</span>
                                </div>
                              </td>
                              <td className="px-5 py-4 text-slate-300 text-sm">{user.phone}</td>
                              <td className="px-5 py-4">
                                <span className={`text-xs border px-2.5 py-1 rounded-full font-medium ${
                                  user.role === 'EMPLOYER'
                                    ? 'bg-purple-500/15 text-purple-400 border-purple-500/30'
                                    : 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                                }`}>
                                  {user.role === 'EMPLOYER' ? 'Ish beruvchi' : 'Ishchi'}
                                </span>
                              </td>
                              <td className="px-5 py-4 text-slate-400 text-sm">
                                <span title="Yaratgan ishlari">+{user._count.createdJobs}</span>
                                {' / '}
                                <span title="Qo'shilgan ishlari">{user._count.joinedJobs}</span>
                              </td>
                              <td className="px-5 py-4 text-slate-500 text-xs">
                                {new Date(user.createdAt).toLocaleDateString('uz-UZ')}
                              </td>
                              <td className="px-5 py-4">
                                <button
                                  onClick={() => handleDeleteUser(user.id, user.name)}
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-lg transition-all"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {users.length === 0 && (
                        <div className="text-center py-16 text-slate-500">Foydalanuvchilar topilmadi</div>
                      )}
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-slate-400">Jami: {usersTotal} ta</div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setUsersPage(p => Math.max(1, p - 1))}
                          disabled={usersPage === 1}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm text-slate-300 px-3">{usersPage} / {Math.ceil(usersTotal / PAGE_LIMIT) || 1}</span>
                        <button
                          onClick={() => setUsersPage(p => p + 1)}
                          disabled={usersPage >= Math.ceil(usersTotal / PAGE_LIMIT)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* JOBS TAB */}
            {tab === 'jobs' && (
              <div>
                {loading ? (
                  <div className="flex items-center justify-center py-20">
                    <Loader2 size={32} className="animate-spin text-indigo-400" />
                  </div>
                ) : (
                  <>
                    <div className="bg-white/5 border border-white/8 rounded-2xl overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="border-b border-white/8 bg-white/3">
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Sarlavha</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Ish beruvchi</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Narx</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Ishchilar</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Status</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5">Sana</th>
                            <th className="text-left text-xs uppercase tracking-wider text-slate-400 px-5 py-3.5"></th>
                          </tr>
                        </thead>
                        <tbody>
                          {jobs.map((job, i) => (
                            <tr key={job.id} className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i % 2 === 0 ? '' : 'bg-white/2'}`}>
                              <td className="px-5 py-4 font-medium text-white text-sm max-w-[180px] truncate" title={job.title}>
                                <div className="font-bold">{job.title}</div>
                                <div className="text-[10px] text-slate-500 font-mono tracking-tighter uppercase mt-0.5">
                                  <Clock size={10} className="inline mr-1" /> {job.startTime} - {job.endTime}
                                </div>
                              </td>
                              <td className="px-5 py-4">
                                <div className="text-sm text-slate-300">{job.employer?.name}</div>
                                <div className="text-xs text-slate-500">{job.employer?.phone}</div>
                              </td>
                              <td className="px-5 py-4 text-emerald-400 text-sm font-semibold">
                                {job.price.toLocaleString()} so'm
                              </td>
                              <td className="px-5 py-4 text-slate-300 text-sm">
                                {job.workersJoined}/{job.workersNeeded}
                              </td>
                              <td className="px-5 py-4">
                                <select
                                  value={job.status}
                                  onChange={e => handleStatusChange(job.id, e.target.value)}
                                  className={`text-xs border px-2 py-1 rounded-full font-medium cursor-pointer bg-transparent outline-none ${statusColor[job.status]}`}
                                >
                                  <option value="ACTIVE" className="bg-slate-900 text-white">Aktiv</option>
                                  <option value="FULL" className="bg-slate-900 text-white">To'lgan</option>
                                  <option value="DONE" className="bg-slate-900 text-white">Tugagan</option>
                                </select>
                              </td>
                              <td className="px-5 py-4 text-slate-500 text-xs">
                                {new Date(job.createdAt).toLocaleDateString('uz-UZ')}
                              </td>
                              <td className="px-5 py-4">
                                <button
                                  onClick={() => handleDeleteJob(job.id, job.title)}
                                  className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-lg transition-all"
                                >
                                  <Trash2 size={15} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {jobs.length === 0 && (
                        <div className="text-center py-16 text-slate-500">Ish e'lonlari topilmadi</div>
                      )}
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-between mt-4">
                      <div className="text-sm text-slate-400">Jami: {jobsTotal} ta</div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setJobsPage(p => Math.max(1, p - 1))}
                          disabled={jobsPage === 1}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm text-slate-300 px-3">{jobsPage} / {Math.ceil(jobsTotal / PAGE_LIMIT) || 1}</span>
                        <button
                          onClick={() => setJobsPage(p => p + 1)}
                          disabled={jobsPage >= Math.ceil(jobsTotal / PAGE_LIMIT)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Confirmation Modal */}
      {confirmDelete.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl max-w-sm w-full shadow-2xl">
            <h3 className="text-xl font-bold text-white mb-2">O'chirishni tasdiqlang</h3>
            <p className="text-slate-400 text-sm mb-6">
              Siz haqiqatan ham <span className="text-white font-semibold items-center inline-flex bg-slate-800 px-2 py-0.5 rounded ml-1">"{confirmDelete.name}"</span> ni o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.
            </p>
            <div className="flex items-center gap-3 w-full">
              <button 
                onClick={() => setConfirmDelete({ isOpen: false, type: null, id: '', name: '' })}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 text-white font-medium hover:bg-slate-700 transition-colors"
              >
                Bekor qilish
              </button>
              <button 
                onClick={executeDelete}
                className="flex-1 py-2.5 rounded-xl bg-red-500/20 text-red-400 font-medium hover:bg-red-500/30 border border-red-500/30 transition-colors"
              >
                O'chirish
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
