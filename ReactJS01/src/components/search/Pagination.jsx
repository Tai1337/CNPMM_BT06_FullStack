import React from 'react';

const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center gap-2 mt-8">
      <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
        className="px-4 py-2 rounded-lg border disabled:opacity-40 hover:bg-gray-100 transition">‹</button>

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
        .reduce((acc, p, idx, arr) => {
          if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
          acc.push(p);
          return acc;
        }, [])
        .map((p, i) =>
          p === '...' ? (
            <span key={i} className="px-3 py-2 text-gray-400">...</span>
          ) : (
            <button key={p} onClick={() => onPageChange(p)}
              className={`px-4 py-2 rounded-lg border font-medium transition ${p === currentPage ? 'bg-primary text-white border-primary' : 'hover:bg-gray-100'}`}>
              {p}
            </button>
          )
        )}

      <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
        className="px-4 py-2 rounded-lg border disabled:opacity-40 hover:bg-gray-100 transition">›</button>
    </div>
  );
};

export default Pagination;
