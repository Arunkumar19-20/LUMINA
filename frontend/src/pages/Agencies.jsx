import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { agencyAPI, stateAPI } from '../services/api';
import { toast } from 'react-toastify';
import {
  HiOutlinePlus, HiOutlineSearch, HiOutlineFilter,
  HiOutlinePencil, HiOutlineTrash, HiOutlinePhone,
} from 'react-icons/hi';

export default function Agencies() {
  const { user, isCentre, isState } = useAuth();
  const [agencies, setAgencies] = useState([]);
  const [states, setStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterComponent, setFilterComponent] = useState('ALL');
  const [filterState, setFilterState] = useState('ALL');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [agRes, stRes] = await Promise.all([
        agencyAPI.getAll(),
        stateAPI.getAll(),
      ]);
      setAgencies(agRes.data);
      setStates(stRes.data);
    } catch (err) {
      toast.error('Failed to load agencies');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this agency?')) return;
    try {
      await agencyAPI.delete(id);
      setAgencies(agencies.filter((a) => a.id !== id));
      toast.success('Agency deleted successfully');
    } catch (err) {
      toast.error('Failed to delete agency');
    }
  };

  const getStateName = (stateId) => {
    return states.find((s) => s.id === stateId)?.name || `State ${stateId}`;
  };

  const filtered = agencies.filter((a) => {
    const matchSearch =
      a.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.district?.toLowerCase().includes(search.toLowerCase()) ||
      a.nodalOfficer?.toLowerCase().includes(search.toLowerCase());
    const matchComponent = filterComponent === 'ALL' || a.component === filterComponent;
    const matchState = filterState === 'ALL' || String(a.stateId) === filterState;
    return matchSearch && matchComponent && matchState;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Agency Registry</h1>
          <p className="text-sm text-slate-400 mt-1">
            {filtered.length} agencies registered across {states.length} states
          </p>
        </div>
        {(isCentre() || isState()) && (
          <Link to="/agencies/add" className="btn-primary" id="add-agency-btn">
            <HiOutlinePlus size={18} />
            Add Agency
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="glass rounded-xl p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="form-input pl-10"
              placeholder="Search agencies, districts, officers..."
              id="agency-search"
            />
          </div>
          <div className="flex gap-3">
            <select
              value={filterComponent}
              onChange={(e) => setFilterComponent(e.target.value)}
              className="form-input w-40"
              id="filter-component"
            >
              <option value="ALL">All Components</option>
              <option value="ADARSH_GRAM">Adarsh Gram</option>
              <option value="GIA">GIA</option>
              <option value="HOSTEL">Hostel</option>
            </select>
            <select
              value={filterState}
              onChange={(e) => setFilterState(e.target.value)}
              className="form-input w-44"
              id="filter-state"
            >
              <option value="ALL">All States</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-xl overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <HiOutlineFilter size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-lg font-medium">No agencies found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Agency Name</th>
                  <th>Component</th>
                  <th>State</th>
                  <th>District</th>
                  <th>Nodal Officer</th>
                  <th>Contact</th>
                  {(isCentre() || isState()) && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map((agency, i) => (
                  <tr key={agency.id} className="animate-fadeInUp" style={{ animationDelay: `${i * 0.03}s` }}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                          style={{
                            background: agency.component === 'ADARSH_GRAM'
                              ? 'var(--gradient-1)'
                              : agency.component === 'GIA'
                              ? 'var(--gradient-3)'
                              : 'var(--gradient-5)',
                          }}
                        >
                          {agency.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-white">{agency.name}</p>
                          <p className="text-xs text-slate-400">{agency.type}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        agency.component === 'ADARSH_GRAM' ? 'badge-in-progress' :
                        agency.component === 'GIA' ? 'badge-completed' : 'badge-pending'
                      }`}>
                        {agency.component?.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="text-slate-300">{getStateName(agency.stateId)}</td>
                    <td className="text-slate-300">{agency.district}</td>
                    <td className="text-slate-300">{agency.nodalOfficer}</td>
                    <td>
                      <span className="flex items-center gap-1 text-slate-300">
                        <HiOutlinePhone size={14} className="text-slate-400" />
                        {agency.contact}
                      </span>
                    </td>
                    {(isCentre() || isState()) && (
                      <td>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/agencies/edit/${agency.id}`}
                            className="p-1.5 rounded-lg hover:bg-blue-500/10 text-blue-400 transition-colors"
                          >
                            <HiOutlinePencil size={16} />
                          </Link>
                          {isCentre() && (
                            <button
                              onClick={() => handleDelete(agency.id)}
                              className="p-1.5 rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                            >
                              <HiOutlineTrash size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
