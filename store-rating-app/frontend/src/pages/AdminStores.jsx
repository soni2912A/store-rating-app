import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import SortableTable from '../components/SortableTable';
import StarRating from '../components/StarRating';

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', address: '', owner_id: '' });
  const [formMsg, setFormMsg] = useState('');

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      const res = await api.get('/admin/stores', { params });
      setStores(res.data);
    } catch {
      //
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormMsg('');
    try {
      await api.post('/admin/stores', form);
      setFormMsg('Store created successfully!');
      setForm({ name: '', email: '', address: '', owner_id: '' });
      fetchStores();
    } catch (err) {
      setFormMsg(err.response?.data?.message || 'Error creating store');
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    {
      key: 'avg_rating', label: 'Rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={Math.round(row.avg_rating)} readonly size="sm" />
          <span className="text-gray-400 text-xs">({Number(row.avg_rating).toFixed(1)})</span>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/admin/dashboard" className="text-gray-400 hover:text-orange-500 text-sm transition-colors">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Stores</h1>
        </div>
        <button onClick={() => setShowAdd(!showAdd)}
          className="btn-primary">
          {showAdd ? 'Cancel' : '+ Add Store'}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Add New Store</h2>
          {formMsg && (
            <p className={`text-sm mb-4 ${formMsg.includes('success') ? 'text-green-600' : 'text-red-500'}`}>
              {formMsg}
            </p>
          )}
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Store Name</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                required className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                required className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Owner ID (optional)</label>
              <input type="number" value={form.owner_id} onChange={(e) => setForm({ ...form, owner_id: e.target.value })}
                className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Address</label>
              <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                required className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit"
                className="btn-dark">
                Create Store
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex flex-wrap gap-3 mb-6">
        {['name', 'email', 'address'].map((f) => (
          <input key={f} type="text" placeholder={`Filter by ${f}...`}
            value={filters[f]} onChange={(e) => setFilters({ ...filters, [f]: e.target.value })}
            className="input-field w-44" />
        ))}
        <button onClick={fetchStores}
          className="btn-primary">
          Filter
        </button>
      </div>

      {loading ? <p className="text-gray-400">Loading...</p> : <SortableTable columns={columns} data={stores} />}
      </div>
    </div>
  );
}
