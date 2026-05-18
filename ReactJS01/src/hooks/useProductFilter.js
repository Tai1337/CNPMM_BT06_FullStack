import { useSearchParams } from 'react-router-dom';
import { useCallback } from 'react';

export const useProductFilter = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const updateParam = useCallback((key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  const removeParam = useCallback((key) => {
    const params = new URLSearchParams(searchParams);
    params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  }, [searchParams, setSearchParams]);

  return {
    searchParams,
    setSearchParams,
    updateParam,
    removeParam,
    keyword: searchParams.get('keyword') || '',
    categoryId: searchParams.get('categoryId') || '',
    brand: searchParams.get('brand') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    isNew: searchParams.get('isNew') || '',
    isFeatured: searchParams.get('isFeatured') || '',
    inStock: searchParams.get('inStock') || '',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  };
};
