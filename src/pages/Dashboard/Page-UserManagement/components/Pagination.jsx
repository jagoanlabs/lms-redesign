import React from 'react';

const Pagination = ({ page, users, perPage, setPage }) => {
  return (
    <div className="flex justify-between items-center mt-4 p-3 sm:p-4 bg-white rounded-lg shadow-sm border border-gray-200">
      <button
        className="px-3 sm:px-4 py-2 rounded-lg bg-pink-100 text-pink-700 font-semibold disabled:opacity-50 hover:bg-pink-200 transition-colors text-sm sm:text-base"
        onClick={() => setPage(page - 1)}
        disabled={page === 1}
        aria-label="Halaman sebelumnya"
        title="Halaman sebelumnya"
      >
        <span className="sm:hidden">&lt;</span>
        <span className="hidden sm:inline">&lt; Prev</span>
      </button>
      <span className="mx-2 text-pink-700 font-medium text-sm sm:text-base">
        <span className="sm:hidden">Hal {page}</span>
        <span className="hidden sm:inline">Halaman {page}</span>
      </span>
      <button
        className="px-3 sm:px-4 py-2 rounded-lg bg-pink-100 text-pink-700 font-semibold disabled:opacity-50 hover:bg-pink-200 transition-colors text-sm sm:text-base"
        onClick={() => setPage(page + 1)}
        disabled={(Array.isArray(users) ? users.length : 0) <= page * perPage}
        aria-label="Halaman berikutnya"
        title="Halaman berikutnya"
      >
        <span className="sm:hidden">&gt;</span>
        <span className="hidden sm:inline">Next &gt;</span>
      </button>
    </div>
  );
};

export default Pagination;