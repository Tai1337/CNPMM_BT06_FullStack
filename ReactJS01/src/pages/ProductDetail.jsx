import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';
import ProductCard from '../components/product/ProductCard';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [thumbsSwiper, setThumbsSwiper] = useState(null);
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addingToCart, setAddingToCart] = useState(false);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:8080/api/v1/products/${slug}`);
        if (res.data?.data) {
          setProduct(res.data.data);
          
          // Fetch related products
          if (res.data.data._id) {
            const relatedRes = await axios.get(`http://localhost:8080/api/v1/products/${res.data.data._id}/related`);
            if (relatedRes.data?.data) {
              setRelated(relatedRes.data.data);
            }
          }
        } else {
          navigate('/home'); // Or 404
        }
      } catch (error) {
        console.error('Error fetching product detail:', error);
        navigate('/home');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [slug, navigate]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (!product) return null;

  const images = [{ imageUrl: product.thumbnail, id: 'thumb' }, ...(product.images || [])];

  const handleAddToCart = async () => {
    if (!token) return navigate('/login');
    setAddingToCart(true);
    try {
      await axios.post('http://localhost:8080/api/v1/cart', {
        productId: product._id,
        quantity: qty
      }, { headers: { Authorization: `Bearer ${token}` } });
      alert('Đã thêm vào giỏ hàng!');
    } catch (err) {
      alert(err.response?.data?.message || 'Có lỗi xảy ra');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    if (!token) return navigate('/login');
    await handleAddToCart();
    navigate('/cart');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 bg-white min-h-screen">
      {/* Breadcrumb */}
      <div className="text-sm text-gray-500 mb-8 font-medium">
        <Link to="/home" className="hover:text-primary">Trang chủ</Link>
        <span className="mx-2">›</span>
        <Link to={`/products?categoryId=${product.categoryId?._id}`} className="hover:text-primary">
          {product.categoryId?.name}
        </Link>
        <span className="mx-2">›</span>
        <span className="text-gray-800">{product.name}</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Left: Images */}
        <div className="w-full lg:w-5/12">
          <Swiper
            modules={[FreeMode, Navigation, Thumbs]}
            thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
            navigation
            className="mb-4 rounded-2xl overflow-hidden shadow-sm"
          >
            {images.map((img, idx) => (
              <SwiperSlide key={img._id || img.id || idx}>
                <div className="bg-gray-50 flex items-center justify-center p-4">
                  <img src={img.imageUrl} alt={product.name} className="w-full h-[400px] object-contain mix-blend-multiply" />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {images.length > 1 && (
            <Swiper
              onSwiper={setThumbsSwiper}
              modules={[FreeMode, Thumbs]}
              freeMode
              watchSlidesProgress
              slidesPerView={4}
              spaceBetween={12}
              className="thumbs-swiper"
            >
              {images.map((img, idx) => (
                <SwiperSlide key={img._id || img.id || idx}>
                  <img src={img.imageUrl} alt="Thumbnail"
                    className="h-24 w-full object-cover rounded-xl cursor-pointer border-2 border-transparent hover:border-primary/50 transition opacity-60" 
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>

        {/* Right: Info */}
        <div className="w-full lg:w-7/12">
          <span className="inline-block bg-primary/10 text-primary font-semibold text-sm px-4 py-1.5 rounded-full mb-4">
            {product.categoryId?.name}
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 leading-tight">{product.name}</h1>
          
          <div className="flex items-center gap-3 my-6">
            <span className="text-4xl font-bold text-red-500">
              {(product.salePrice || product.price).toLocaleString('vi-VN')}₫
            </span>
            {product.salePrice && (
              <>
                <span className="text-gray-400 line-through text-xl">
                  {product.price.toLocaleString('vi-VN')}₫
                </span>
                <span className="bg-red-100 text-red-500 px-3 py-1 rounded-lg text-sm font-bold">
                  -{Math.round((1 - product.salePrice / product.price) * 100)}%
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 bg-gray-50 p-4 rounded-xl">
            <div>
              <span className="font-semibold text-gray-800">Tồn kho: </span>
              <span className={product.stock > 0 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
                {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}
              </span>
            </div>
            <div className="w-px h-4 bg-gray-300"></div>
            <div>
              <span className="font-semibold text-gray-800">Đã bán: </span>
              <span>{product.sold} sản phẩm</span>
            </div>
          </div>

          {product.stock > 0 && (
            <div className="mb-8">
              <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-orange-400 to-red-500 h-2.5 rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min((product.sold / (product.sold + product.stock)) * 100, 100)}%` }}
                />
              </div>
              <p className="text-xs text-gray-500 mt-2 font-medium">
                Đã bán {Math.round((product.sold / (product.sold + product.stock)) * 100)}%
              </p>
            </div>
          )}

          <div className="flex items-center gap-6 mb-8">
            <span className="font-semibold text-gray-800">Số lượng:</span>
            <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden bg-white">
              <button
                onClick={() => setQty(q => Math.max(1, q - 1))}
                className="px-5 py-2 hover:bg-gray-100 text-xl font-bold disabled:opacity-40 transition"
                disabled={qty <= 1}
              >−</button>
              <span className="px-6 py-2 font-semibold text-lg border-x border-gray-300">{qty}</span>
              <button
                onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                className="px-5 py-2 hover:bg-gray-100 text-xl font-bold disabled:opacity-40 transition"
                disabled={qty >= product.stock}
              >+</button>
            </div>
            <span className="text-sm text-gray-500">Tối đa {product.stock}</span>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <button 
              disabled={product.stock === 0 || addingToCart}
              onClick={handleAddToCart}
              className="flex-1 bg-primary text-white py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition shadow-lg shadow-primary/30 disabled:opacity-50 disabled:shadow-none">
              {addingToCart ? 'Đang thêm...' : '🛒 Thêm vào giỏ hàng'}
            </button>
            <button 
              disabled={product.stock === 0 || addingToCart}
              onClick={handleBuyNow}
              className="flex-1 border-2 border-primary text-primary py-4 rounded-xl font-bold text-lg hover:bg-primary/5 transition disabled:opacity-50">
              ⚡ Mua ngay
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-20">
        <div className="flex gap-8 border-b border-gray-200">
          {['description', 'specs', 'reviews'].map(tab => (
            <button key={tab} 
              onClick={() => setActiveTab(tab)}
              className={`pb-4 text-lg font-bold transition ${activeTab === tab ? 'text-primary border-b-2 border-primary' : 'text-gray-400 hover:text-gray-600'}`}>
              {tab === 'description' ? 'Mô tả sản phẩm' : tab === 'specs' ? 'Thông số kỹ thuật' : 'Đánh giá'}
            </button>
          ))}
        </div>
        <div className="py-8 text-gray-700 leading-relaxed">
          {activeTab === 'description' && (
            <div dangerouslySetInnerHTML={{ __html: product.content || product.description }} className="prose max-w-none" />
          )}
          {activeTab === 'specs' && <p>Chưa có thông số kỹ thuật chi tiết.</p>}
          {activeTab === 'reviews' && <p>Chưa có đánh giá nào.</p>}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-16 pt-16 border-t border-gray-200">
          <h2 className="text-2xl font-bold mb-8 text-gray-900">Sản phẩm tương tự</h2>
          <Swiper 
            slidesPerView={2} 
            spaceBetween={16}
            breakpoints={{
              640: { slidesPerView: 2, spaceBetween: 20 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 24 },
            }}
            className="pb-4"
          >
            {related.map(p => (
              <SwiperSlide key={p._id}>
                <ProductCard product={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
