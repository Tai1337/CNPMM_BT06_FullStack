import React, { useEffect, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { useProductFilter } from '../hooks/useProductFilter';
import SearchBar from '../components/search/SearchBar';
import FilterSidebar from '../components/search/FilterSidebar';
import ProductCard from '../components/product/ProductCard';
import SkeletonCard from '../components/product/SkeletonCard';

const ProductList = () => {
  const { searchParams, updateParam, setSearchParams, ...filters } = useProductFilter();
  const [data, setData] = useState({ products: [], pagination: {}, filters: {} });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  
  const observer = useRef();
  const lastProductElementRef = useCallback(node => {
    if (loading || loadingMore) return;
    if (observer.current) observer.current.disconnect();
    
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && data.pagination.page < data.pagination.totalPages) {
        updateParam('page', data.pagination.page + 1);
      }
    });
    
    if (node) observer.current.observe(node);
  }, [loading, loadingMore, data.pagination, updateParam]);

  useEffect(() => {
    const fetchProducts = async () => {
      const isPageOne = filters.page === 1;
      if (isPageOne) setLoading(true);
      else setLoadingMore(true);
      
      try {
        const queryParams = searchParams.toString();
        const res = await axios.get(`http://localhost:8080/api/v1/products?${queryParams}`);
        if (res.data && res.data.data) {
          setData(prev => {
            if (isPageOne) return res.data.data;
            return {
              ...res.data.data,
              products: [...prev.products, ...res.data.data.products]
            };
          });
        }
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        if (isPageOne) setLoading(false);
        else setLoadingMore(false);
      }
    };
    
    // Simple debounce
    const timeoutId = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeoutId);
  }, [searchParams]);

  const { products, pagination, filters: serverFilters } = data;

  // Render active tags
  const renderActiveTags = () => {
    const tags = [];
    if (filters.keyword) tags.push({ label: `Từ khóa: "${filters.keyword}"`, param: 'keyword' });
    if (filters.categoryId) tags.push({ label: `Danh mục: Đã chọn`, param: 'categoryId' });
    if (filters.brand) tags.push({ label: `Thương hiệu: ${filters.brand}`, param: 'brand' });
    if (filters.minPrice || filters.maxPrice) tags.push({ 
      label: `Giá: ${filters.minPrice || 0}₫ - ${filters.maxPrice || 'Max'}₫`, 
      action: () => { updateParam('minPrice', ''); updateParam('maxPrice', ''); } 
    });
    if (filters.isNew) tags.push({ label: 'Mới', param: 'isNew' });
    if (filters.isFeatured) tags.push({ label: 'Khuyến mãi', param: 'isFeatured' });
    if (filters.inStock) tags.push({ label: 'Còn hàng', param: 'inStock' });

    if (tags.length === 0) return null;

    return (
      <div className="flex flex-wrap gap-2 mb-4">
        {tags.map((tag, i) => (
          <span key={i} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm px-3 py-1 rounded-full font-medium">
            {tag.label}
            <button 
              onClick={tag.action ? tag.action : () => updateParam(tag.param, '')} 
              className="hover:text-red-500 ml-1 ml-2 font-bold"
            >✕</button>
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 min-h-screen bg-gray-50">
      <SearchBar />
      
      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-1/4 flex-shrink-0">
          <FilterSidebar availableBrands={serverFilters?.brands} />
        </div>
        
        <div className="w-full lg:w-3/4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 bg-white p-4 rounded-xl shadow-sm">
            <p className="text-gray-600 text-sm mb-3 sm:mb-0">
              Tìm thấy <span className="font-bold text-gray-900">{pagination.total || 0}</span> sản phẩm
              {filters.keyword && <> cho từ khóa "<span className="text-primary">{filters.keyword}</span>"</>}
            </p>
            <select
              value={filters.sortBy}
              onChange={e => updateParam('sortBy', e.target.value)}
              className="border border-gray-300 rounded-xl px-4 py-2 text-sm focus:ring-2 focus:ring-primary outline-none bg-white font-medium cursor-pointer"
            >
              <option value="newest">Mới nhất</option>
              <option value="bestseller">Bán chạy nhất</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
              <option value="rating">Đánh giá cao</option>
            </select>
          </div>

          {renderActiveTags()}

          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 mt-4">
              {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-32 bg-white rounded-2xl shadow-sm mt-4">
              <p className="text-6xl mb-4">🔍</p>
              <p className="text-gray-500 text-lg">Không tìm thấy sản phẩm phù hợp</p>
              <button onClick={() => setSearchParams({ page: '1' })}
                className="mt-6 text-primary hover:underline font-medium">Xóa tất cả bộ lọc</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 mt-4">
              {products.map((p, index) => {
                if (products.length === index + 1) {
                  return (
                    <div ref={lastProductElementRef} key={p._id}>
                      <ProductCard product={p} />
                    </div>
                  );
                } else {
                  return <ProductCard key={p._id} product={p} />;
                }
              })}
            </div>
          )}

          {loadingMore && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
              {Array(4).fill(0).map((_, i) => <SkeletonCard key={`more-${i}`} />)}
            </div>
          )}
          
          {!loadingMore && pagination.page >= pagination.totalPages && products.length > 0 && (
            <div className="text-center mt-8 text-gray-500">
              Bạn đã xem hết sản phẩm.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
