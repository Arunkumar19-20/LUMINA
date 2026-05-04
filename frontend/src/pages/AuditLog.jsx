import { useState, useEffect } from 'react';
import { auditAPI } from '../services/api';
import { toast } from 'react-toastify';
import { HiOutlineShieldCheck, HiOutlineSearch } from 'react-icons/hi';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const res = await auditAPI.getAll();
      setLogs(res.data);
    } catch { toast.error('Failed to load audit logs'); } finally { setLoading(false); }
  };

  const filtered = logs.filter(l =>
    l.action?.toLowerCase().includes(search.toLowerCase()) ||
    l.entityType?.toLowerCase().includes(search.toLowerCase()) ||
    l.ipAddress?.includes(search)
  );

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><HiOutlineShieldCheck className="text-blue-400" />Audit Log</h1><p className="text-sm text-slate-400 mt-1">{filtered.length} actions recorded</p></div>

      <div className="glass rounded-xl p-4">
        <div className="relative"><HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} /><input type="text" value={search} onChange={e => setSearch(e.target.value)} className="form-input pl-10" placeholder="Search actions, entities, IPs..." /></div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        {loading ? <div className="flex justify-center py-20"><div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" /></div> :
        <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Timestamp</th><th>User ID</th><th>Action</th><th>Entity</th><th>Entity ID</th><th>IP Address</th></tr></thead>
        <tbody>{filtered.map((log, i) => <tr key={log.id} className="animate-fadeInUp" style={{animationDelay:`${i*0.02}s`}}>
          <td className="text-slate-300 text-xs">{log.timestamp ? new Date(log.timestamp).toLocaleString() : '—'}</td>
          <td className="text-white">#{log.userId || '—'}</td>
          <td><span className={`badge ${log.action?.includes('CREATE')?'badge-completed':log.action?.includes('DELETE')?'badge-delayed':'badge-in-progress'}`}>{log.action}</span></td>
          <td className="text-slate-300">{log.entityType}</td>
          <td className="text-slate-400">#{log.entityId || '—'}</td>
          <td className="text-slate-400 font-mono text-xs">{log.ipAddress}</td>
        </tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
