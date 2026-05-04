import { useState, useEffect } from 'react';
import { fundAPI } from '../services/api';
import { toast } from 'react-toastify';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { HiOutlineCurrencyRupee, HiOutlinePlus } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';

export default function Funds() {
  const { isCentre } = useAuth();
  const [funds, setFunds] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ projectId:'', amount:'', releasedBy:'CENTRE', releaseDate:'', utilizationStatus:'PENDING', remarks:'' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [f, s] = await Promise.all([fundAPI.getAll(), fundAPI.getSummary()]);
      setFunds(f.data); setSummary(s.data);
    } catch { toast.error('Failed to load'); } finally { setLoading(false); }
  };

  const handleSave = async () => {
    try {
      await fundAPI.create({ ...form, amount: parseFloat(form.amount) });
      toast.success('Transaction recorded'); setShowForm(false); loadData();
    } catch { toast.error('Failed to save'); }
  };

  const chartData = summary.map(s => ({
    name: s.stateName || `State ${s.stateId}`,
    released: Number(s.totalReleased) / 100000,
    utilized: Number(s.totalUtilized) / 100000,
    pending: Number(s.pendingUtilization) / 100000,
  }));

  const totalReleased = summary.reduce((a, s) => a + Number(s.totalReleased || 0), 0);
  const totalUtilized = summary.reduce((a, s) => a + Number(s.totalUtilized || 0), 0);

  if (loading) return <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Fund Flow Tracker</h1><p className="text-sm text-slate-400 mt-1">{funds.length} transactions recorded</p></div>
        {isCentre() && <button onClick={() => setShowForm(true)} className="btn-primary"><HiOutlinePlus size={18} />Record Transaction</button>}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{background:'var(--gradient-3)'}}><HiOutlineCurrencyRupee className="text-white" size={20}/></div><span className="text-sm text-slate-400">Total Released</span></div><p className="text-2xl font-bold text-white">₹{(totalReleased/100000).toFixed(1)}L</p></div>
        <div className="glass rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{background:'var(--gradient-4)'}}><HiOutlineCurrencyRupee className="text-white" size={20}/></div><span className="text-sm text-slate-400">Total Utilized</span></div><p className="text-2xl font-bold text-white">₹{(totalUtilized/100000).toFixed(1)}L</p></div>
        <div className="glass rounded-xl p-5"><div className="flex items-center gap-3 mb-2"><div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{background:'var(--gradient-5)'}}><HiOutlineCurrencyRupee className="text-white" size={20}/></div><span className="text-sm text-slate-400">Pending</span></div><p className="text-2xl font-bold text-white">₹{((totalReleased-totalUtilized)/100000).toFixed(1)}L</p></div>
      </div>

      {/* Chart */}
      <div className="glass rounded-xl p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Fund Flow by State (₹ Lakhs)</h3>
        <div className="h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={chartData} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" /><XAxis dataKey="name" tick={{fill:'#94a3b8',fontSize:11}} /><YAxis tick={{fill:'#94a3b8',fontSize:11}} />
          <Tooltip contentStyle={{background:'#1e293b',border:'1px solid #334155',borderRadius:'8px',color:'#f1f5f9'}} />
          <Legend wrapperStyle={{color:'#94a3b8',fontSize:'12px'}} />
          <Bar dataKey="released" fill="#60a5fa" radius={[4,4,0,0]} name="Released" />
          <Bar dataKey="utilized" fill="#34d399" radius={[4,4,0,0]} name="Utilized" />
          <Bar dataKey="pending" fill="#fbbf24" radius={[4,4,0,0]} name="Pending" />
        </BarChart></ResponsiveContainer></div>
      </div>

      {/* Modal */}
      {showForm && <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
        <div className="glass rounded-2xl p-6 w-full max-w-md space-y-4 animate-fadeInUp" onClick={e => e.stopPropagation()}>
          <h2 className="text-xl font-bold text-white">Record Fund Transaction</h2>
          <input value={form.projectId} onChange={e => setForm({...form, projectId: e.target.value})} className="form-input" placeholder="Project ID" type="number" />
          <input value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="form-input" placeholder="Amount (₹)" type="number" />
          <select value={form.releasedBy} onChange={e => setForm({...form, releasedBy: e.target.value})} className="form-input"><option value="CENTRE">Centre</option><option value="STATE">State</option></select>
          <input type="date" value={form.releaseDate} onChange={e => setForm({...form, releaseDate: e.target.value})} className="form-input" />
          <select value={form.utilizationStatus} onChange={e => setForm({...form, utilizationStatus: e.target.value})} className="form-input"><option value="PENDING">Pending</option><option value="PARTIAL">Partial</option><option value="FULL">Full</option></select>
          <textarea value={form.remarks} onChange={e => setForm({...form, remarks: e.target.value})} className="form-input" placeholder="Remarks" rows={2} />
          <div className="flex gap-3"><button onClick={handleSave} className="btn-primary flex-1">Save</button><button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button></div>
        </div>
      </div>}

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden"><div className="overflow-x-auto"><table className="data-table"><thead><tr><th>ID</th><th>Project</th><th>Amount</th><th>Released By</th><th>Date</th><th>Status</th><th>Remarks</th></tr></thead>
      <tbody>{funds.map(f => <tr key={f.id}>
        <td className="text-slate-400">#{f.id}</td><td className="text-white">Project #{f.projectId}</td>
        <td className="text-white font-medium">₹{Number(f.amount).toLocaleString()}</td>
        <td><span className={`badge ${f.releasedBy==='CENTRE'?'badge-in-progress':'badge-completed'}`}>{f.releasedBy}</span></td>
        <td className="text-slate-300">{f.releaseDate||'—'}</td>
        <td><span className={`badge ${f.utilizationStatus==='FULL'?'badge-completed':f.utilizationStatus==='PARTIAL'?'badge-pending':'badge-delayed'}`}>{f.utilizationStatus}</span></td>
        <td className="text-slate-400 text-xs max-w-xs truncate">{f.remarks}</td>
      </tr>)}</tbody></table></div></div>
    </div>
  );
}
