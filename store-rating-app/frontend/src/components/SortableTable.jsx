import { useState } from 'react';

export default function SortableTable({ columns, data, emptyMsg = 'No data found' }) {
  const [sortKey, setSortKey] = useState('');
  const [sortOrder, setSortOrder] = useState('asc');

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const sorted = [...data].sort((a, b) => {
    if (!sortKey) return 0;
    const aVal = a[sortKey] ?? '';
    const bVal = b[sortKey] ?? '';
    const cmp = String(aVal).localeCompare(String(bVal), undefined, { numeric: true });
    return sortOrder === 'asc' ? cmp : -cmp;
  });

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-100 shadow-sm bg-white">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-gray-100">
            {columns.map((col) => (
              <th
                key={col.key}
                onClick={() => col.sortable !== false && handleSort(col.key)}
                className={`px-5 py-4 text-xs font-semibold uppercase tracking-widest text-gray-400 bg-gray-50
                  ${col.sortable !== false ? 'cursor-pointer hover:text-orange-500 select-none transition-colors' : ''}`}
              >
                {col.label}
                {sortKey === col.key && (
                  <span className="ml-1.5 text-orange-500">
                    {sortOrder === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="text-center py-12 text-gray-400">
                {emptyMsg}
              </td>
            </tr>
          ) : (
            sorted.map((row, i) => (
              <tr key={i} className="bg-white hover:bg-orange-50/40 transition-colors duration-150">
                {columns.map((col) => (
                  <td key={col.key} className="px-5 py-4 text-gray-700">
                    {col.render ? col.render(row) : (row[col.key] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
