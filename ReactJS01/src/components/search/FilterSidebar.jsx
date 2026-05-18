import React, { useState, useEffect } from 'react';
import { useProductFilter } from '../../hooks/useProductFilter';
import { Slider } from 'antd';
import axios from 'axios';

const FilterSidebar = ({ availableBrands, minRange = 0, maxRange = 50000000 }) => {
  const { searchParams, updateParam, setSearchParams } = useProductFilter();
  const [categories, setCategories] = useState([]);
  
  const [priceRange, setPriceRange] = useState([
    Number(searchParams.get('minPrice')) || minRange,
    Number(searchParams.get('maxPrice')) || maxRange,
  ]);

  useEffect(() => {
    axios.get('http://localhost:8080/api/v1/categories').then(res => {
      if (res.data?.data) {
        setCategories(res.data.data);
      }
    });
  }, []);

  const currentCategoryId = searchParams.get('categoryId');
  const selectedBrands = searchParams.get('brand') ? searchParams.get('brand').split(',') : [];

  const toggleBrand = (brand) => {
    let newBrands;
    if (selectedBrands.includes(brand)) {
      newBrands = selectedBrands.filter(b => b !== brand);
    } else {
      newBrands = [...selectedBrands, brand];
    }
    updateParam('brand', newBrands.length > 0 ? newBrands.join(',') : '');
  };

  return (
    <div className="bg-white p-4 rounded-2xl shadow">
      {/* Category Filter */}
      <div className="mb-6">
        <h3 className="font-bold mb-3 text-lg">Danh mục</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name="category" value=""
              checked={!currentCategoryId}
              onChange={() => updateParam('categoryId', '')} 
              className="accent-primary" />
            <span>Tất cả</span>
          </label>
          {categories.map(cat => (
            <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="category" value={cat._id}
                checked={currentCategoryId === String(cat._id)}
                onChange={() => updateParam('categoryId', cat._id)}
                className="accent-primary" />
              <span>{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range Filter */}
      <div className="mb-6">
        <h3 className="font-bold mb-3 text-lg">Khoảng giá</h3>
        <div className="px-2">
          <Slider
            range
            min={minRange} max={maxRange} step={500000}
            value={priceRange}
            onChange={val => setPriceRange(val)}
          />
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>{priceRange[0].toLocaleString('vi-VN')}₫</span>
          <span>{priceRange[1].toLocaleString('vi-VN')}₫</span>
        </div>
        <button onClick={() => { updateParam('minPrice', priceRange[0]); updateParam('maxPrice', priceRange[1]); }}
          className="w-full mt-3 border border-primary text-primary py-1.5 rounded-lg text-sm hover:bg-primary/10 font-medium transition">
          Áp dụng giá
        </button>
      </div>

      {/* Brand Filter */}
      {availableBrands && availableBrands.length > 0 && (
        <div className="mb-6">
          <h3 className="font-bold mb-3 text-lg">Thương hiệu</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {availableBrands.map(brand => (
              <label key={brand} className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox"
                  checked={selectedBrands.includes(brand)}
                  onChange={() => toggleBrand(brand)}
                  className="accent-primary" />
                <span className="text-sm">{brand}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Quick Filters */}
      <div className="mb-6">
        <h3 className="font-bold mb-3 text-lg">Lọc nhanh</h3>
        <div className="space-y-2">
          {[
            { label: '✨ Hàng mới', param: 'isNew' },
            { label: '🔥 Đang khuyến mãi', param: 'isFeatured' },
            { label: '✅ Còn hàng', param: 'inStock' },
          ].map(({ label, param }) => (
            <label key={param} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox"
                checked={searchParams.get(param) === 'true'}
                onChange={e => updateParam(param, e.target.checked ? 'true' : '')}
                className="accent-primary" />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset */}
      <button onClick={() => setSearchParams({ page: '1' })}
        className="w-full mt-4 bg-gray-100 hover:bg-gray-200 py-2 rounded-lg text-sm font-medium transition">
        🗑 Xóa tất cả bộ lọc
      </button>
    </div>
  );
};

export default FilterSidebar;
