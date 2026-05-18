import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const discountPercent = product.salePrice
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : null;

  return (
    <Link to={`/products/${product.slug}`}
      className="group bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden block">
      <div className="relative">
        <img src={product.thumbnail} alt={product.name} className="w-full h-48 object-cover group-hover:scale-105 transition" />
        {discountPercent && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            -{discountPercent}%
          </span>
        )}
        {product.isNewProduct && (
          <span className="absolute top-2 right-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
            Mới
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white font-bold">Hết hàng</span>
          </div>
        )}
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-400 mb-1">{product.categoryId?.name}</p>
        <h3 className="font-semibold line-clamp-2 text-sm text-gray-800">{product.name}</h3>
        <div className="mt-2 flex items-center gap-2">
          <span className="text-primary font-bold text-lg">
            {(product.salePrice || product.price).toLocaleString('vi-VN')}₫
          </span>
          {product.salePrice && (
            <span className="text-gray-400 line-through text-sm">
              {product.price.toLocaleString('vi-VN')}₫
            </span>
          )}
        </div>
        <p className="text-xs text-gray-400 mt-1">Đã bán: {product.sold}</p>
      </div>
    </Link>
  );
};

export default ProductCard;
