import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import SortableTable from '../components/SortableTable';
import StarRating from '../components/StarRating';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/owner/dashboard')
      .then((r) => setData(r.data))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { key: 'name', label: 'User Name' },
    { key: 'email', label: 'Email' },
    {
      key: 'rating', label: 'Rating',
      render: (row) => <StarRating value={row.rating} readonly size="sm" />
    }
  ];

  if (loading) return <p className="text-gray-400 text-center py-16">Loading...</p>;
  if (error) return <p className="text-red-500 text-center py-16">{error}</p>;

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          {data.store.name} — Dashboard
        </h1>
        <Link to="/change-password" className="text-sm text-orange-500 hover:text-orange-600 font-semibold">
          Change Password
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
        <div className="bg-orange-50 border border-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-600 mb-3">Average Rating</p>
          <div className="flex items-center gap-3 mt-2">
            <StarRating value={Math.round(data.avg_rating)} readonly />
            <span className="text-3xl font-bold text-orange-600">{data.avg_rating}</span>
          </div>
        </div>
        <div className="bg-blue-50 border border-white rounded-2xl p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-600 mb-3">Total Ratings Received</p>
          <p className="text-4xl font-bold text-blue-600">{data.raters.length}</p>
        </div>
      </div>

      <h2 className="text-base font-semibold text-gray-900 mb-4">Users Who Rated Your Store</h2>
      <SortableTable columns={columns} data={data.raters} emptyMsg="No ratings yet" />
      </div>
    </div>
  );
}
