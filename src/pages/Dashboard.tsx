import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/AuthContext.tsx';
import { 
  Users, 
  Plus, 
  LogOut, 
  Search, 
  GraduationCap, 
  Trash2, 
  UserCircle,
  ShieldCheck,
  Eye,
  RefreshCw,
  X,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import StudentForm from '../components/StudentForm.tsx';
import { api } from '../lib/api';

interface Student {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  gpa: string;
  department: string;
  enrollment_date: string;
}

interface ActivityLog {
  id: number;
  username: string;
  action: string;
  details: string;
  created_at: string;
}

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  // Activity Log States
  const [activeTab, setActiveTab] = useState<'students' | 'logs'>('students');
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const data = await api.get<Student[]>('/api/students');
      setStudents(data);
    } catch (err) {
      console.error('Failed to fetch students:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const data = await api.get<ActivityLog[]>('/api/logs');
      setLogs(data);
    } catch (err) {
      console.error('Failed to fetch activity logs:', err);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchLogs();
  }, [refreshKey]);

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    setDeletingId(id);
    console.log(`[Frontend] Initiating delete for student ID: ${id}`);
    try {
      await api.delete(`/api/students/${id}`);
      console.log(`[Frontend] Successfully deleted student ID: ${id}`);
      setRefreshKey(prev => prev + 1);
      setConfirmDeleteId(null);
    } catch (err: any) {
      console.error('[Frontend] Delete error:', err);
      alert(err.message || 'An error occurred while deleting');
    } finally {
      setDeletingId(null);
    }
  };

  const filteredStudents = students.filter(s => 
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredLogs = logs.filter(log =>
    log.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.details.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <GraduationCap className="text-white w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 hidden sm:block">EduTrack Pro</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-bold text-slate-900">{user?.username}</span>
              <span className="text-[10px] uppercase font-bold text-indigo-600 px-1.5 py-0.5 bg-indigo-50 rounded-md flex items-center gap-1">
                {user?.role === 'admin' ? <ShieldCheck className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                {user?.role}
              </span>
            </div>
            <button 
              onClick={logout}
              className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
              title="Logout"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full p-6 space-y-8">
        {/* Welcome Section */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              {activeTab === 'students' ? 'Student Records' : 'Activity Logs'}
            </h2>
            <p className="text-slate-500 mt-1">
              {activeTab === 'students' 
                ? 'Manage and track student academic performance securely.' 
                : 'Complete chronological audit history and compliance logs.'}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder={activeTab === 'students' ? 'Search students...' : 'Search logs...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none w-full sm:w-64 transition-all"
              />
            </div>
            {user?.role === 'admin' && activeTab === 'students' && (
              <button 
                onClick={() => setIsFormOpen(true)}
                className="bg-indigo-600 text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100 active:scale-95 transition-all"
              >
                <Plus className="w-5 h-5" />
                <span>Add Student</span>
              </button>
            )}
          </div>
        </section>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                <Users className="w-6 h-6" />
              </div>
              <span className="text-slate-500 text-sm font-medium">Total Students</span>
            </div>
            <p className="text-3xl font-bold text-slate-900">{students.length}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <span className="text-slate-500 text-sm font-medium">System Role</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 capitalize">{user?.role}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
            <div className="flex items-center gap-4 mb-2">
              <div className="p-3 bg-amber-50 rounded-xl text-amber-600">
                <RefreshCw className={`w-6 h-6 ${loading ? 'animate-spin' : ''}`} />
              </div>
              <span className="text-slate-500 text-sm font-medium">Auto-Sync</span>
            </div>
            <p className="text-3xl font-bold text-slate-900 uppercase">Secure</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border border-slate-200 bg-white p-1 rounded-2xl shadow-sm max-w-sm">
          <button
            onClick={() => setActiveTab('students')}
            className={`flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'students'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Students Directory</span>
          </button>
          <button
            onClick={() => setActiveTab('logs')}
            className={`flex-1 flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-100'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Activity Logs</span>
            {logs.length > 0 && (
              <span className={`px-1.5 py-0.5 text-[9px] rounded-full font-bold ${
                activeTab === 'logs' ? 'bg-indigo-500 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {logs.length}
              </span>
            )}
          </button>
        </div>

        {/* Dynamic Panel Views */}
        {activeTab === 'students' ? (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100">
                    <th className="px-6 py-4 data-table-header">Student</th>
                    <th className="px-6 py-4 data-table-header">Details</th>
                    <th className="px-6 py-4 data-table-header">GPA</th>
                    <th className="px-6 py-4 data-table-header">ID</th>
                    {user?.role === 'admin' && <th className="px-6 py-4 data-table-header text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredStudents.map((s) => (
                    <motion.tr 
                      layout
                      key={s.id}
                      className="group hover:bg-slate-50/80 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                            <UserCircle className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 leading-tight">{s.first_name} {s.last_name}</p>
                            <p className="text-xs text-slate-400 mt-0.5">{s.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-medium text-slate-600">{s.department}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider mt-1">{s.enrollment_date || 'N/A'}</p>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded text-xs font-mono font-bold ${
                          parseFloat(s.gpa) >= 3.8 ? 'bg-emerald-50 text-emerald-700' :
                          parseFloat(s.gpa) >= 3.5 ? 'bg-blue-50 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {s.gpa}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="data-value text-slate-400">#00{s.id}</span>
                      </td>
                      {user?.role === 'admin' && (
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <AnimatePresence mode="wait">
                              {confirmDeleteId === s.id ? (
                                <motion.div 
                                  initial={{ opacity: 0, x: 20 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: 20 }}
                                  className="flex items-center gap-1"
                                >
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(s.id);
                                    }}
                                    disabled={deletingId === s.id}
                                    className="text-[10px] px-2 py-1 bg-red-600 text-white rounded font-bold uppercase tracking-wider hover:bg-red-700 disabled:opacity-50 transition-colors"
                                  >
                                    {deletingId === s.id ? '...' : 'Confirm'}
                                  </button>
                                  <button 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setConfirmDeleteId(null);
                                    }}
                                    className="text-[10px] px-2 py-1 bg-slate-200 text-slate-600 rounded font-bold uppercase tracking-wider hover:bg-slate-300 transition-colors"
                                  >
                                    Cancel
                                  </button>
                                </motion.div>
                              ) : (
                                <motion.button 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  id={`delete-btn-${s.id}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setConfirmDeleteId(s.id);
                                  }}
                                  className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer relative"
                                  title="Delete student"
                                >
                                  <Trash2 className="w-5 h-5 pointer-events-none" />
                                </motion.button>
                              )}
                            </AnimatePresence>
                          </div>
                        </td>
                      )}
                    </motion.tr>
                  ))}

                  {!loading && filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-20 text-center">
                        <div className="flex flex-col items-center opacity-40">
                          <Users className="w-12 h-12 mb-3" />
                          <p className="text-lg font-medium">No records found</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[400px]">
            <div className="px-6 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">System Activity Registry</h3>
                <p className="text-xs text-slate-400">Chronological history of operations and user events</p>
              </div>
              <button
                onClick={fetchLogs}
                disabled={logsLoading}
                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all cursor-pointer"
                title="Refresh history"
              >
                <RefreshCw className={`w-4 h-4 ${logsLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            <div className="overflow-x-auto overflow-y-auto max-h-[600px]">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-slate-50/20 border-b border-slate-100">
                    <th className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Timestamp</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-xs font-bold text-slate-400 uppercase tracking-wider">History Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogs.map((log) => {
                    const actionColors: Record<string, string> = {
                      CREATE_STUDENT: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
                      DELETE_STUDENT: 'bg-rose-50 text-rose-700 border border-rose-100',
                      LOGIN: 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                    };
                    const colorClass = actionColors[log.action] || 'bg-slate-100 text-slate-600 border border-slate-200';
                    return (
                      <tr key={log.id} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 text-xs font-mono text-slate-500 whitespace-nowrap">
                          {new Date(log.created_at).toLocaleString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          })}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-1.5">
                            <div className="w-6 h-6 bg-slate-100 rounded-full flex items-center justify-center text-[10px] font-bold text-slate-600 uppercase">
                              {log.username.charAt(0)}
                            </div>
                            <span className="text-sm font-bold text-slate-700">{log.username}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${colorClass}`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 font-medium">
                          {log.details}
                        </td>
                      </tr>
                    );
                  })}
                  {!logsLoading && filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-20 text-center text-slate-400">
                        <div className="flex flex-col items-center opacity-40">
                          <History className="w-12 h-12 mb-3" />
                          <p className="text-lg font-medium">No activity recorded yet</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Modal for adding student */}
      <AnimatePresence>
        {isFormOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-12">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setIsFormOpen(false)}
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 40 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="flex items-center justify-between px-8 py-6 border-b border-slate-100">
                <h3 className="text-xl font-bold text-slate-900">Add New Student Record</h3>
                <button onClick={() => setIsFormOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-8">
                <StudentForm 
                  onSuccess={() => {
                    setIsFormOpen(false);
                    setRefreshKey(prev => prev + 1);
                  }}
                  onCancel={() => setIsFormOpen(false)}
                />
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="py-6 text-center text-slate-400 text-xs border-t border-slate-200">
        <p>&copy; 2024 EduTrack Pro - Traditional SQL Assignment Demo</p>
      </footer>
    </div>
  );
};

export default Dashboard;
