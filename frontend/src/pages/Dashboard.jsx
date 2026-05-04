import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI, projectAPI } from '../services/api';
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from 'recharts';
import {
  HiOutlineClipboardList, HiOutlineOfficeBuilding,
  HiOutlineCurrencyRupee, HiOutlineExclamationCircle,
  HiOutlineClock, HiOutlineCheckCircle, HiOutlineTrendingUp,
} from 'react-icons/hi';

const COLORS = {
  PENDING: '#fbbf24',
  IN_PROGRESS: '#60a5fa',
  COMPLETED: '#34d399',
  DELAYED: '#f87171',
};

const PIE_COLORS = ['#fbbf24', '#60a5fa', '#34d399', '#f87171'];

export default function Dashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [fundFlow, setFundFlow] = useState([]);
  const [delayedProjects, setDelayedProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sumRes, fundRes, delRes] = await Promise.all([
        dashboardAPI.getSummary(),
        dashboardAPI.getFundFlow(),
        projectAPI.getDelayed(),
      ]);
      setSummary(sumRes.data);
      setFundFlow(fundRes.data);
      setDelayedProjects(delRes.data);
    } catch (err) {
      console.error('Dashboard load error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-3 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
      </div>
    );
  }

  const pieData = summary ? [
    { name: 'Pending', value: summary.pendingProjects },
    { name: 'In Progress', value: summary.inProgressProjects },
    { name: 'Completed', value: summary.completedProjects },
    { name: 'Delayed', value: summary.delayedProjects },
  ] : [];

  const componentData = summary?.projectsByComponent
    ? Object.entries(summary.projectsByComponent).map(([key, value]) => ({
        name: key.replace('_', ' '),
        projects: value,
      }))
    : [];

  const fundData = fundFlow.map((f) => ({
    name: f.stateName || `State ${f.stateId}`,
    released: Number(f.totalReleased) / 100000,
    utilized: Number(f.totalUtilized) / 100000,
  }));

  const statCards = [
    {
      label: 'Total Projects',
      value: summary?.totalProjects || 0,
      icon: HiOutlineClipboardList,
      gradient: 'var(--gradient-1)',
      change: '+12%',
    },
    {
      label: 'Total Agencies',
      value: summary?.totalAgencies || 0,
      icon: HiOutlineOfficeBuilding,
      gradient: 'var(--gradient-3)',
      change: '+5%',
    },
    {
      label: 'Funds Released',
      value: `₹${((Number(summary?.totalFundsReleased) || 0) / 100000).toFixed(1)}L`,
      icon: HiOutlineCurrencyRupee,
      gradient: 'var(--gradient-4)',
      change: '+18%',
    },
    {
      label: 'Delayed Projects',
      value: summary?.delayedProjects || 0,
      icon: HiOutlineExclamationCircle,
      gradient: 'linear-gradient(135deg, #f87171, #ef4444)',
      change: delayedProjects.length > 0 ? 'Action needed' : 'All clear',
      isAlert: delayedProjects.length > 0,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="glass rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ background: 'var(--gradient-saffron)' }} />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold text-white mb-1">
            Welcome back, {user?.name} 👋
          </h1>
          <p className="text-slate-400 text-sm">
            Here's what's happening with PM-AJAY projects today.
          </p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => (
          <div
            key={card.label}
            className="glass rounded-xl p-5 card-hover animate-fadeInUp"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <div className="flex items-start justify-between mb-4">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
                style={{ background: card.gradient }}
              >
                <card.icon size={22} className="text-white" />
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                card.isAlert ? 'bg-red-500/15 text-red-400' : 'bg-green-500/15 text-green-400'
              }`}>
                {card.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-white mb-1">{card.value}</p>
            <p className="text-sm text-slate-400">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Status Pie Chart */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineCheckCircle className="text-blue-400" />
            Projects by Status
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Legend
                  wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fund Flow Bar Chart */}
        <div className="glass rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineCurrencyRupee className="text-green-400" />
            Fund Released vs Utilized (₹ Lakhs)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={fundData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    color: '#f1f5f9',
                  }}
                />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
                <Bar dataKey="released" fill="#60a5fa" radius={[4, 4, 0, 0]} name="Released" />
                <Bar dataKey="utilized" fill="#34d399" radius={[4, 4, 0, 0]} name="Utilized" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Component-wise + Delayed row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Component Progress */}
        <div className="glass rounded-xl p-6 lg:col-span-1">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineTrendingUp className="text-purple-400" />
            By Component
          </h3>
          <div className="space-y-4">
            {componentData.map((comp) => (
              <div key={comp.name}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm text-slate-300 font-medium">{comp.name}</span>
                  <span className="text-sm font-bold text-white">{comp.projects}</span>
                </div>
                <div className="w-full h-2 rounded-full bg-surface-3 overflow-hidden" style={{ background: '#334155' }}>
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(comp.projects / (summary?.totalProjects || 1)) * 100}%`,
                      background: comp.name === 'ADARSH GRAM'
                        ? 'var(--gradient-1)'
                        : comp.name === 'GIA'
                        ? 'var(--gradient-3)'
                        : 'var(--gradient-5)',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delayed Projects Alert */}
        <div className="glass rounded-xl p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiOutlineClock className="text-red-400" />
            Delayed Projects
            {delayedProjects.length > 0 && (
              <span className="badge badge-delayed ml-2">{delayedProjects.length}</span>
            )}
          </h3>
          {delayedProjects.length === 0 ? (
            <div className="text-center py-8 text-slate-400">
              <HiOutlineCheckCircle size={40} className="mx-auto mb-2 text-green-400" />
              <p>No delayed projects! All on track.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {delayedProjects.map((project) => (
                <div
                  key={project.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-red-500/5 border border-red-500/10"
                >
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-red-500/10">
                    <HiOutlineExclamationCircle className="text-red-400" size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{project.title}</p>
                    <p className="text-xs text-slate-400">
                      Deadline: {project.deadline} • {project.assignedOfficer}
                    </p>
                  </div>
                  <span className="badge badge-delayed">Delayed</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
