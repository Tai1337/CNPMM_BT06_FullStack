import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';
import axios from 'axios';
import ProductCard from '../components/product/ProductCard';

const Home = () => {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newProducts, setNewProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [mostViewed, setMostViewed] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [cats, feat, newP, best, viewed] = await Promise.all([
          axios.get('http://localhost:8080/api/v1/categories'),
          axios.get('http://localhost:8080/api/v1/products/featured'),
          axios.get('http://localhost:8080/api/v1/products/new'),
          axios.get('http://localhost:8080/api/v1/products/bestseller'),
          axios.get('http://localhost:8080/api/v1/products/most-viewed')
        ]);
        if (cats.data.data) setCategories(cats.data.data);
        if (feat.data.data) setFeaturedProducts(feat.data.data);
        if (newP.data.data) setNewProducts(newP.data.data);
        if (best.data.data) setBestSellers(best.data.data);
        if (viewed.data.data) setMostViewed(viewed.data.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      }
    };
    fetchData();
  }, []);

  const banners = [
    { id: 1, image: 'https://images.unsplash.com/photo-1550009158-9effb64fda70?auto=format&fit=crop&w=1200&h=400&q=80', title: 'Flash Sale 50%', subtitle: 'Chỉ hôm nay', cta: '/products?isFeatured=true' },
    { id: 2, image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1200&h=400&q=80', title: 'Hàng Mới Về', subtitle: 'Khám phá bộ sưu tập mới', cta: '/products?isNew=true' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 1.2 Hero Banner */}
      <Swiper
        modules={[Autoplay, Navigation, Pagination]}
        autoplay={{ delay: 4000, disableOnInteraction: false }}
        navigation
        pagination={{ clickable: true }}
        loop
        className="h-64 md:h-[400px]"
      >
        {banners.map(b => (
          <SwiperSlide key={b.id}>
            <div className="relative h-full w-full">
              <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white p-4 text-center">
                <h2 className="text-3xl md:text-5xl font-bold mb-4">{b.title}</h2>
                <p className="text-lg md:text-xl mb-6">{b.subtitle}</p>
                <Link to={b.cta} className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-full font-bold transition transform hover:scale-105">
                  Mua ngay
                </Link>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      <div className="max-w-7xl mx-auto px-4 mt-12 space-y-16">
        {/* 1.3 Danh mục nổi bật */}
        <section>
          <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Danh mục sản phẩm</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {categories.map(cat => (
              <Link key={cat._id} to={`/products?categoryId=${cat._id}`}
                className="group flex flex-col items-center bg-white p-6 rounded-2xl shadow-sm hover:shadow-md hover:bg-primary/5 transition cursor-pointer">
                <img src={cat.thumbnail || 'https://via.placeholder.com/150'} alt={cat.name} className="w-20 h-20 object-cover rounded-full group-hover:scale-110 transition duration-300" />
                <span className="mt-4 text-sm font-semibold text-gray-700 group-hover:text-primary">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* 1.4 Khuyến mãi hot */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🔥 Khuyến mãi hot</h2>
            <Link to="/products?isFeatured=true" className="text-primary hover:underline font-medium">Xem tất cả</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredProducts.map(p => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>

        {/* 1.5 Hàng mới về */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-gray-800">✨ Hàng mới về</h2>
            <Link to="/products?isNew=true" className="text-primary hover:underline font-medium">Xem tất cả</Link>
          </div>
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
            {newProducts.map(p => (
              <SwiperSlide key={p._id}>
                <ProductCard product={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* 1.6 Bán chạy nhất */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🏆 Bán chạy nhất</h2>
            <Link to="/products?sortBy=bestseller" className="text-primary hover:underline font-medium">Xem tất cả</Link>
          </div>
          <Swiper 
            modules={[Pagination]}
            pagination={{ clickable: true }}
            slidesPerView={2} 
            spaceBetween={16}
            breakpoints={{
              640: { slidesPerView: 2, spaceBetween: 20 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 24 },
            }}
            className="pb-12"
          >
            {bestSellers.map(p => (
              <SwiperSlide key={p._id}>
                <ProductCard product={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>

        {/* 1.7 Xem nhiều nhất */}
        <section>
          <div className="flex justify-between items-end mb-6">
            <h2 className="text-2xl font-bold text-gray-800">🔥 Xem nhiều nhất</h2>
          </div>
          <Swiper 
            modules={[Pagination]}
            pagination={{ clickable: true }}
            slidesPerView={2} 
            spaceBetween={16}
            breakpoints={{
              640: { slidesPerView: 2, spaceBetween: 20 },
              768: { slidesPerView: 3, spaceBetween: 24 },
              1024: { slidesPerView: 4, spaceBetween: 24 },
            }}
            className="pb-12"
          >
            {mostViewed.map(p => (
              <SwiperSlide key={p._id}>
                <ProductCard product={p} />
              </SwiperSlide>
            ))}
          </Swiper>
        </section>
      </div>
    </div>
  );
};

export default Home;
