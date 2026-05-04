import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { projectAPI, stateAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineCalendar, HiOutlineEye, HiOutlineFilter } from 'react-icons/hi';

const statusConfig = {
  PENDING: { badge: 'badge-pending', label: 'Pending' },
  IN_PROGRESS: { badge: 'badge-in-progress', label: 'In Progress' },
  COMPLETED: { badge: 'badge-completed', label: 'Completed' },
  DELAYED: { badge: 'badge-delayed', label: 'Delayed' },
};

export default function Projects() {
  const { user, isCentre } = useAuth();
  const [projects, setProjects] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editProject, setEditProject] = useState(null);
  const [form, setForm] = useState({ title:'', component:'', stateId:'', status:'PENDING', startDate:'', deadline:'', assignedOfficer:'' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [p, s] = await Promise.all([projectAPI.getAll(), stateAPI.getAll()]);
      setProjects(p.data); setStates(s.data);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  const getStateName = (id) => states.find(s => s.id === id)?.name || '';

  const handleSave = async () => {
    try {
      editProject ? await projectAPI.update(editProject.id, form) : await projectAPI.create(form);
      toast.success('Saved!'); setShowForm(false); setEditProject(null); loadData();
    } catch { toast.error('Save failed'); }
  };

  const filtered = projects.filter(p => {
    const ms = p.title?.toLowerCase().includes(search.toLowerCase());
    const mst = filterStatus === 'ALL' || p.status === filterStatus;
    return ms && mst;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Project Tracker</h1><p className="text-sm text-slate-400 mt-1">{filtered.length} projects</p></div>
        {isCentre() && <button onClick={() => { setShowForm(true); setEditProject(null); setForm({ title:'', component:'', stateId:'', status:'PENDING', startDate:'', deadline:'', assignedOfficer:'' }); }} className="btn-primary"><HiOutlinePlus size={18} />New Project</button>}
      </div>
      <div className="glass rounded-xl p-4"><div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1"><HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" placeholder="Search projects..." /></div>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="form-input w-36"><option value="ALL">All Status</option><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="DELAYED">Delayed</option></select>
      </div></div>

      {showForm && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
        <div className="glass rounded-2xl p-6 w-full max-w-lg space-y-4 animate-fadeInUp" onClick={e => e.stopPropagation()}>
          <h2 className="text-xl font-bold text-white">{editProject ? 'Edit' : 'Create'} Project</h2>
          <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="form-input" placeholder="Title" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.component} onChange={e => setForm({...form, component: e.target.value})} className="form-input"><option value="">Component</option><option value="ADARSH_GRAM">Adarsh Gram</option><option value="GIA">GIA</option><option value="HOSTEL">Hostel</option></select>
            <select value={form.status} onChange={e => setForm({...form, status: e.target.value})} className="form-input"><option value="PENDING">Pending</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="DELAYED">Delayed</option></select>
          </div>
          <select value={form.stateId} onChange={e => setForm({...form, stateId: e.target.value})} className="form-input"><option value="">State</option>{states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-slate-400 mb-1">Start</label><input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} className="form-input" /></div><div><label className="block text-xs text-slate-400 mb-1">Deadline</label><input type="date" value={form.deadline} onChange={e => setForm({...form, deadline: e.target.value})} className="form-input" /></div></div>
          <input value={form.assignedOfficer} onChange={e => setForm({...form, assignedOfficer: e.target.value})} className="form-input" placeholder="Assigned Officer" />
          <div className="flex gap-3"><button onClick={handleSave} className="btn-primary flex-1">Save</button><button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button></div>
        </div>
      </div>}

      {loading ? <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div> :
      filtered.length === 0 ? <div className="glass rounded-xl text-center py-20 text-slate-400"><HiOutlineFilter size={40} className="mx-auto mb-3 opacity-50" /><p>No projects found</p></div> :
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((p, i) => {
          const cfg = statusConfig[p.status] || statusConfig.PENDING;
          return <div key={p.id} className="glass rounded-xl p-5 card-hover animate-fadeInUp" style={{animationDelay:`${i*0.05}s`}}>
            <div className="flex items-start justify-between mb-3"><span className={`badge ${cfg.badge}`}>{cfg.label}</span><span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300">{p.component?.replace('_',' ')}</span></div>
            <h3 className="text-base font-semibold text-white mb-2 line-clamp-2">{p.title}</h3>
            <div className="space-y-1.5 text-sm text-slate-400 mb-4"><p>📍 {getStateName(p.stateId)}</p><p>👤 {p.assignedOfficer||'—'}</p><div className="flex items-center gap-1"><HiOutlineCalendar size={14} /><span>{p.startDate||'—'} → {p.deadline||'—'}</span></div></div>
            <div className="flex gap-2"><Link to={`/projects/${p.id}`} className="btn-secondary text-xs py-1.5 px-3 flex-1 flex items-center justify-center gap-1"><HiOutlineEye size={14} />View</Link>
            {isCentre() && <button onClick={() => { setEditProject(p); setForm({title:p.title,component:p.component,stateId:p.stateId||'',status:p.status,startDate:p.startDate||'',deadline:p.deadline||'',assignedOfficer:p.assignedOfficer||''}); setShowForm(true); }} className="btn-secondary text-xs py-1.5 px-3 flex-1">✏️ Edit</button>}</div>
          </div>;
        })}
      </div>}
    </div>
  );
}
