import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import SortableTable from '../components/SortableTable';
import StarRating from '../components/StarRating';

export default function Stores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [ratingModal, setRatingModal] = useState(null);
  const [ratingValue, setRatingValue] = useState(0);
  const [ratingMsg, setRatingMsg] = useState('');

  const fetchStores = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.name) params.name = filters.name;
      if (filters.address) params.address = filters.address;
      const res = await api.get('/stores', { params });
      setStores(res.data);
    } catch {
      //
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleRatingSubmit = async () => {
    if (!ratingValue) return;
    try {
      await api.post('/stores/rate', { store_id: ratingModal.id, rating: ratingValue });
      setRatingMsg('Rating submitted!');
      setTimeout(() => {
        setRatingModal(null);
        setRatingMsg('');
        setRatingValue(0);
        fetchStores();
      }, 1000);
    } catch (err) {
      setRatingMsg(err.response?.data?.message || 'Failed');
    }
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'address', label: 'Address' },
    {
      key: 'avg_rating', label: 'Overall Rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          <StarRating value={Math.round(row.avg_rating)} readonly size="sm" />
          <span className="text-gray-400 text-xs">({Number(row.avg_rating).toFixed(1)})</span>
        </div>
      )
    },
    {
      key: 'user_rating', label: 'Your Rating',
      render: (row) => (
        <div className="flex items-center gap-2">
          {row.user_rating
            ? <StarRating value={row.user_rating} readonly size="sm" />
            : <span className="text-gray-400 text-xs">Not rated</span>}
        </div>
      )
    },
    {
      key: 'actions', label: 'Action', sortable: false,
      render: (row) => (
        <button
          onClick={() => { setRatingModal(row); setRatingValue(row.user_rating || 0); }}
          className="text-xs bg-orange-500 hover:bg-orange-600 text-white px-3 py-1.5 rounded-full transition-all font-medium"
        >
          {row.user_rating ? 'Modify Rating' : 'Rate Store'}
        </button>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Stores</h1>
        <Link to="/change-password" className="text-sm text-orange-500 hover:text-orange-600 font-semibold">
          Change Password
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          placeholder="Search by name..."
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
          className="input-field w-56"
        />
        <input
          type="text"
          placeholder="Search by address..."
          value={filters.address}
          onChange={(e) => setFilters({ ...filters, address: e.target.value })}
          className="input-field w-56"
        />
        <button
          onClick={fetchStores}
          className="btn-primary"
        >
          Search
        </button>
      </div>

      {loading ? (
        <p className="text-gray-400 text-center py-12">Loading stores...</p>
      ) : (
        <SortableTable columns={columns} data={stores} emptyMsg="No stores found" />
      )}

      {ratingModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-1">Rate Store</h3>
            <p className="text-gray-500 text-sm mb-6">{ratingModal.name}</p>
            <div className="flex justify-center mb-6">
              <StarRating value={ratingValue} onChange={setRatingValue} />
            </div>
            {ratingMsg && (
              <p className="text-center text-sm text-green-600 mb-4">{ratingMsg}</p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => { setRatingModal(null); setRatingValue(0); setRatingMsg(''); }}
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-full text-sm font-medium transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleRatingSubmit}
                disabled={!ratingValue}
                className="flex-1 bg-gray-900 hover:bg-gray-800 disabled:opacity-50 text-white py-2.5 rounded-full text-sm font-semibold transition-all"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
