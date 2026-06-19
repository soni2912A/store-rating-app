import { useState, useEffect } from 'react';
import api from '../utils/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setStats(r.data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="mb-8">
          <p className="section-label mb-1">Overview</p>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Admin Dashboard</h1>
        </div>

        {!stats ? (
          <div className="flex items-center gap-2 text-gray-400 py-12">
            <div className="w-4 h-4 rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
            Loading stats...
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10">
            {[
              { label: 'Total Users', value: stats.totalUsers, icon: '👥', tint: 'bg-orange-50', text: 'text-orange-600', iconBg: 'bg-orange-100' },
              { label: 'Total Stores', value: stats.totalStores, icon: '🏪', tint: 'bg-purple-50', text: 'text-purple-600', iconBg: 'bg-purple-100' },
              { label: 'Total Ratings', value: stats.totalRatings, icon: '⭐', tint: 'bg-green-50', text: 'text-green-600', iconBg: 'bg-green-100' },
            ].map((c) => (
              <div key={c.label} className={`${c.tint} rounded-2xl p-6 border border-white shadow-sm`}>
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-medium text-gray-600">{c.label}</p>
                  <div className={`w-10 h-10 rounded-xl ${c.iconBg} flex items-center justify-center text-xl`}>
                    {c.icon}
                  </div>
                </div>
                <p className={`text-4xl font-bold ${c.text}`}>{c.value}</p>
              </div>
            ))}
          </div>
        )}

        <p className="section-label mb-4">Quick Actions</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { href: '/admin/users', label: 'Manage Users', desc: 'View, add and filter all users', icon: '👤', iconBg: 'bg-orange-100' },
            { href: '/admin/stores', label: 'Manage Stores', desc: 'View and add stores', icon: '🏬', iconBg: 'bg-blue-100' },
          ].map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="bg-white border border-gray-100 hover:border-orange-200 hover:shadow-md rounded-2xl p-6 transition-all duration-200 group flex items-start gap-4 shadow-sm"
            >
              <div className={`w-11 h-11 rounded-xl ${item.iconBg} flex items-center justify-center text-xl flex-shrink-0`}>
                {item.icon}
              </div>
              <div>
                <p className="font-semibold text-gray-900 group-hover:text-orange-500 transition-colors">{item.label}</p>
                <p className="text-sm text-gray-500 mt-0.5">{item.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
