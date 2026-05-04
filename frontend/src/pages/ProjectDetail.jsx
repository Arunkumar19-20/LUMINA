import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { projectAPI, fundAPI, stateAPI } from '../services/api';
import { HiOutlineArrowLeft, HiOutlineCalendar, HiOutlineCurrencyRupee } from 'react-icons/hi';

const statusConfig = {
  PENDING: { badge: 'badge-pending', label: 'Pending' },
  IN_PROGRESS: { badge: 'badge-in-progress', label: 'In Progress' },
  COMPLETED: { badge: 'badge-completed', label: 'Completed' },
  DELAYED: { badge: 'badge-delayed', label: 'Delayed' },
};

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [funds, setFunds] = useState([]);
  const [states, setStates] = useState([]);

  useEffect(() => { load(); }, [id]);

  const load = async () => {
    try {
      const [p, f, s] = await Promise.all([projectAPI.getById(id), fundAPI.getByProject(id), stateAPI.getAll()]);
      setProject(p.data); setFunds(f.data); setStates(s.data);
    } catch { navigate('/projects'); }
  };

  if (!project) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;

  const cfg = statusConfig[project.status] || statusConfig.PENDING;
  const stateName = states.find(s => s.id === project.stateId)?.name || '';
  const totalFunds = funds.reduce((s, f) => s + Number(f.amount || 0), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate('/projects')} className="btn-secondary px-3 py-2"><HiOutlineArrowLeft size={18} /></button>
        <div className="flex-1"><h1 className="text-2xl font-bold text-white">{project.title}</h1><p className="text-sm text-slate-400 mt-1">Project #{project.id}</p></div>
        <span className={`badge ${cfg.badge} text-sm`}>{cfg.label}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5"><p className="text-xs text-slate-400 mb-1">Component</p><p className="text-lg font-semibold text-white">{project.component?.replace('_',' ')}</p></div>
        <div className="glass rounded-xl p-5"><p className="text-xs text-slate-400 mb-1">State</p><p className="text-lg font-semibold text-white">{stateName}</p></div>
        <div className="glass rounded-xl p-5"><p className="text-xs text-slate-400 mb-1">Assigned Officer</p><p className="text-lg font-semibold text-white">{project.assignedOfficer || '—'}</p></div>
      </div>

      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><HiOutlineCalendar className="text-blue-400" />Timeline</h3>
        <div className="flex items-center gap-4">
          <div className="flex-1"><p className="text-xs text-slate-400">Start Date</p><p className="text-white font-medium">{project.startDate || '—'}</p></div>
          <div className="flex-1 text-center"><div className="w-full h-1 rounded-full" style={{background: project.status === 'COMPLETED' ? '#34d399' : project.status === 'DELAYED' ? '#f87171' : '#60a5fa'}} /></div>
          <div className="flex-1 text-right"><p className="text-xs text-slate-400">Deadline</p><p className="text-white font-medium">{project.deadline || '—'}</p></div>
        </div>
      </div>

      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><HiOutlineCurrencyRupee className="text-green-400" />Fund Transactions <span className="text-sm text-slate-400 font-normal ml-2">Total: ₹{(totalFunds/100000).toFixed(2)}L</span></h3>
        {funds.length === 0 ? <p className="text-slate-400 text-sm py-4 text-center">No fund transactions recorded</p> :
        <table className="data-table"><thead><tr><th>Amount</th><th>Released By</th><th>Release Date</th><th>Received</th><th>Status</th><th>Remarks</th></tr></thead>
        <tbody>{funds.map(f => <tr key={f.id}>
          <td className="text-white font-medium">₹{Number(f.amount).toLocaleString()}</td>
          <td><span className={`badge ${f.releasedBy==='CENTRE'?'badge-in-progress':'badge-completed'}`}>{f.releasedBy}</span></td>
          <td className="text-slate-300">{f.releaseDate||'—'}</td><td className="text-slate-300">{f.receivedDate||'—'}</td>
          <td><span className={`badge ${f.utilizationStatus==='FULL'?'badge-completed':f.utilizationStatus==='PARTIAL'?'badge-pending':'badge-delayed'}`}>{f.utilizationStatus}</span></td>
          <td className="text-slate-400 text-xs max-w-xs truncate">{f.remarks}</td>
        </tr>)}</tbody></table>}
      </div>
    </div>
  );
}
