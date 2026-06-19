import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import SortableTable from '../components/SortableTable';
import StarRating from '../components/StarRating';

const roleLabels = { system_admin: 'Admin', normal_user: 'User', store_owner: 'Store Owner' };
const roleColors = {
  system_admin: 'bg-purple-100 text-purple-700 border border-purple-200',
  normal_user: 'bg-blue-100 text-blue-700 border border-blue-200',
  store_owner: 'bg-green-100 text-green-700 border border-green-200'
};

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', address: '', role: 'normal_user' });
  const [formMsg, setFormMsg] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data);
    } catch {
      //
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setFormMsg('');
    try {
      await api.post('/admin/users', form);
      setFormMsg('User created successfully!');
      setForm({ name: '', email: '', password: '', address: '', role: 'normal_user' });
      fetchUsers();
    } catch (err) {
      setFormMsg(err.response?.data?.message || 'Error creating user');
    }
  };

  const handleViewUser = async (id) => {
    try {
      const res = await api.get(`/admin/users/${id}`);
      setSelectedUser(res.data);
    } catch {
      //
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    {
      key: 'role', label: 'Role',
      render: (row) => (
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${roleColors[row.role]}`}>
          {roleLabels[row.role]}
        </span>
      )
    },
    {
      key: 'avg_rating', label: 'Avg Rating (Store Owner)',
      render: (row) => row.role === 'store_owner' && row.avg_rating
        ? <StarRating value={Math.round(row.avg_rating)} readonly size="sm" />
        : '—'
    },
    {
      key: 'actions', label: '', sortable: false,
      render: (row) => (
        <button
          onClick={() => handleViewUser(row.id)}
          className="text-xs text-orange-500 hover:text-orange-600 font-semibold underline transition-colors"
        >
          Details
        </button>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/admin/dashboard" className="text-gray-400 hover:text-orange-500 text-sm transition-colors">← Dashboard</Link>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Users</h1>
        </div>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="btn-primary"
        >
          {showAdd ? 'Cancel' : '+ Add User'}
        </button>
      </div>

      {showAdd && (
        <div className="bg-white border border-gray-100 rounded-2xl p-6 mb-6 shadow-sm">
          <h2 className="text-base font-semibold text-gray-900 mb-4">Add New User</h2>
          {formMsg && (
            <p className={`text-sm mb-4 ${formMsg.includes('success') ? 'text-green-600' : 'text-red-500'}`}>
              {formMsg}
            </p>
          )}
          <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Name (20–60 chars)</label>
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                minLength={20} maxLength={60} required
                className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                required className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Password</label>
              <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                required className="input-field" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Role</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field">
                <option value="normal_user">Normal User</option>
                <option value="store_owner">Store Owner</option>
                <option value="system_admin">System Admin</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Address (max 400 chars)</label>
              <textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })}
                maxLength={400} required rows={2}
                className="input-field resize-none" />
            </div>
            <div className="sm:col-span-2">
              <button type="submit"
                className="btn-dark">
                Create User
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
        <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="input-field w-44">
          <option value="">All Roles</option>
          <option value="normal_user">Normal User</option>
          <option value="store_owner">Store Owner</option>
          <option value="system_admin">System Admin</option>
        </select>
        <button onClick={fetchUsers}
          className="btn-primary">
          Filter
        </button>
      </div>

      {loading ? <p className="text-gray-400">Loading...</p> : <SortableTable columns={columns} data={users} />}

      {selectedUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-5">User Details</h3>
            {[
              ['Name', selectedUser.name],
              ['Email', selectedUser.email],
              ['Address', selectedUser.address],
              ['Role', roleLabels[selectedUser.role]],
              selectedUser.role === 'store_owner' ? ['Avg Store Rating', selectedUser.avg_rating ? Number(selectedUser.avg_rating).toFixed(2) : 'N/A'] : null
            ].filter(Boolean).map(([k, v]) => (
              <div key={k} className="mb-4 pb-4 border-b border-gray-100 last:border-0 last:mb-0 last:pb-0">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-0.5">{k}</p>
                <p className="text-gray-900 text-sm font-medium">{v}</p>
              </div>
            ))}
            <button onClick={() => setSelectedUser(null)}
              className="mt-2 w-full bg-gray-900 hover:bg-gray-800 text-white py-2.5 rounded-full text-sm font-semibold transition-all">
              Close
            </button>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
