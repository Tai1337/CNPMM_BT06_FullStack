import React, { useState } from 'react';
import { useProductFilter } from '../../hooks/useProductFilter';

const SearchBar = () => {
  const { searchParams, setSearchParams } = useProductFilter();
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (keyword.trim()) params.set('keyword', keyword.trim());
    else params.delete('keyword');
    params.set('page', '1');
    setSearchParams(params);
  };

  return (
    <form onSubmit={handleSearch} className="flex gap-2 mb-6">
      <input
        value={keyword}
        onChange={e => setKeyword(e.target.value)}
        placeholder="Tìm kiếm sản phẩm..."
        className="flex-1 border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary outline-none"
      />
      <button type="submit"
        className="bg-primary text-white px-6 py-2 rounded-xl hover:bg-primary/90 font-medium transition">
        🔍 Tìm
      </button>
    </form>
  );
};

export default SearchBar;
