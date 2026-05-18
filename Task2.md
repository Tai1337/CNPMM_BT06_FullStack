# Task 2: Xây dựng Trang Bán Hàng FullStack

> Mở rộng dự án FullStack (Express.js + ReactJS + MySQL) với 3 tính năng chính:
> trang chủ bán hàng, trang chi tiết sản phẩm, và chức năng tìm kiếm/lọc dữ liệu.

---

## Tổng quan kiến trúc bổ sung

```
Yêu cầu 1 → Trang chủ bán hàng (sau khi đăng nhập)
Yêu cầu 2 → Trang chi tiết sản phẩm (swiper, tồn kho, sản phẩm liên quan)
Yêu cầu 3 → Tìm kiếm & lọc sản phẩm đa điều kiện
```

**Ví dụ sản phẩm demo:** Điện thoại / Laptop / Giày / Cà phê (chọn 1 loại và nhất quán xuyên suốt)

---

## CÀI ĐẶT BỔ SUNG

### Frontend – Thêm thư viện

```bash
cd reactjs01
npm install swiper                    # Swiper ảnh sản phẩm
npm install @headlessui/react         # Dropdown, Dialog accessible
npm install react-rangeslider         # Thanh kéo lọc giá
npm install react-toastify            # Thông báo toast
npm install react-loading-skeleton    # Skeleton loading
```

### Tailwind CSS (nếu chưa có)

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

Cập nhật `tailwind.config.js`:

```js
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#your-brand-color',   // màu thương hiệu
        secondary: '#your-secondary',
      },
    },
  },
  plugins: [],
};
```

Thêm vào `src/styles/global.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Swiper CSS – thêm vào `main.jsx`

```js
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/thumbs';
```

---

## PHẦN BACKEND – Bổ sung API

### Cấu trúc thư mục Backend bổ sung

```
src/
├── models/
│   ├── user.js          (đã có)
│   ├── product.js       ← Model sản phẩm
│   ├── category.js      ← Model danh mục
│   └── productImage.js  ← Model hình ảnh sản phẩm (nhiều ảnh)
├── services/
│   ├── userService.js   (đã có)
│   ├── productService.js  ← Logic sản phẩm
│   └── categoryService.js
├── controllers/
│   ├── userController.js     (đã có)
│   ├── productController.js
│   └── categoryController.js
└── routes/
    └── api.js           ← Bổ sung các route mới
```

---

### Model `category.js` – Danh mục sản phẩm

| Cột         | Kiểu    | Ghi chú                        |
|-------------|---------|-------------------------------|
| id          | INTEGER | PK, AutoIncrement              |
| name        | STRING  | Tên danh mục, Not Null         |
| slug        | STRING  | URL-friendly, Unique           |
| description | TEXT    | Mô tả danh mục                 |
| thumbnail   | STRING  | Ảnh đại diện danh mục          |
| isActive    | BOOLEAN | Hiển thị/ẩn, default true      |

---

### Model `product.js` – Sản phẩm

| Cột          | Kiểu    | Ghi chú                                  |
|--------------|---------|------------------------------------------|
| id           | INTEGER | PK, AutoIncrement                        |
| categoryId   | INTEGER | FK → category.id                         |
| name         | STRING  | Tên sản phẩm, Not Null                   |
| slug         | STRING  | URL-friendly, Unique                     |
| description  | TEXT    | Mô tả ngắn                               |
| content      | TEXT    | Nội dung chi tiết (HTML)                 |
| price        | DECIMAL | Giá gốc                                  |
| salePrice    | DECIMAL | Giá khuyến mãi (null = không KM)         |
| stock        | INTEGER | Số lượng tồn kho                         |
| sold         | INTEGER | Số lượng đã bán, default 0               |
| brand        | STRING  | Thương hiệu                              |
| tags         | STRING  | Tags phân cách dấu phẩy (search)         |
| isFeatured   | BOOLEAN | Sản phẩm nổi bật, default false          |
| isNew        | BOOLEAN | Hàng mới về, default false               |
| isActive     | BOOLEAN | Hiển thị/ẩn, default true               |
| thumbnail    | STRING  | Ảnh chính (dùng khi listing)             |
| rating       | FLOAT   | Điểm đánh giá trung bình, default 0      |
| ratingCount  | INTEGER | Số lượt đánh giá, default 0             |

**Quan hệ:**
- `Category` has many `Product`
- `Product` belongs to `Category`
- `Product` has many `ProductImage`

---

### Model `productImage.js` – Ảnh sản phẩm (nhiều ảnh)

| Cột       | Kiểu    | Ghi chú                        |
|-----------|---------|-------------------------------|
| id        | INTEGER | PK, AutoIncrement              |
| productId | INTEGER | FK → product.id               |
| imageUrl  | STRING  | Đường dẫn ảnh                 |
| sortOrder | INTEGER | Thứ tự hiển thị, default 0    |
| altText   | STRING  | Alt text cho SEO              |

---

### Seed Data (`src/config/seedData.js`)

Tạo script seed dữ liệu mẫu:
- 4–6 danh mục
- 20–30 sản phẩm (mỗi sản phẩm 3–5 ảnh mẫu từ Unsplash/Picsum)
- Đảm bảo có sản phẩm: `isFeatured`, `isNew`, `salePrice`, `sold > 0`

Chạy seed: `node src/config/seedData.js`

---

### API Routes bổ sung (`src/routes/api.js`)

#### Danh mục

| Method | Endpoint              | Chức năng              | Auth |
|--------|-----------------------|------------------------|------|
| GET    | `/api/v1/categories`  | Lấy tất cả danh mục   | ❌   |

#### Sản phẩm – Trang chủ

| Method | Endpoint                       | Chức năng                          | Auth |
|--------|--------------------------------|------------------------------------|------|
| GET    | `/api/v1/products/featured`    | Sản phẩm nổi bật/khuyến mãi       | ❌   |
| GET    | `/api/v1/products/new`         | Hàng mới về                        | ❌   |
| GET    | `/api/v1/products/bestseller`  | Bán chạy nhất (`ORDER BY sold`)    | ❌   |

#### Sản phẩm – Chi tiết

| Method | Endpoint                      | Chức năng                                     | Auth |
|--------|-------------------------------|-----------------------------------------------|------|
| GET    | `/api/v1/products/:slug`      | Chi tiết sản phẩm + danh sách ảnh            | ❌   |
| GET    | `/api/v1/products/:id/related`| Sản phẩm cùng danh mục (trừ sản phẩm hiện tại)| ❌   |

#### Sản phẩm – Tìm kiếm & lọc

| Method | Endpoint             | Chức năng                                | Auth |
|--------|----------------------|------------------------------------------|------|
| GET    | `/api/v1/products`   | Danh sách sản phẩm + filter + phân trang | ❌   |

**Query params cho `/api/v1/products`:**

```
?keyword=     Từ khóa tìm kiếm (name, tags, description)
&categoryId=  Lọc theo danh mục
&brand=       Lọc theo thương hiệu
&minPrice=    Giá tối thiểu
&maxPrice=    Giá tối đa
&isNew=       true/false
&isFeatured=  true/false
&inStock=     true (stock > 0)
&sortBy=      price_asc | price_desc | newest | bestseller | rating
&page=        Trang hiện tại (default 1)
&limit=       Số item/trang (default 12)
```

**Response mẫu:**

```json
{
  "errCode": 0,
  "data": {
    "products": [...],
    "pagination": {
      "total": 48,
      "page": 1,
      "limit": 12,
      "totalPages": 4
    },
    "filters": {
      "brands": ["Apple", "Samsung"],
      "priceRange": { "min": 100000, "max": 50000000 }
    }
  }
}
```

---

### Logic `productService.js`

**`getProducts({ keyword, categoryId, brand, minPrice, maxPrice, isNew, isFeatured, inStock, sortBy, page, limit })`**

```js
// Sử dụng Sequelize Op để xây dựng where clause động
import { Op } from 'sequelize';

const where = { isActive: true };

if (keyword) {
  where[Op.or] = [
    { name: { [Op.like]: `%${keyword}%` } },
    { tags: { [Op.like]: `%${keyword}%` } },
    { description: { [Op.like]: `%${keyword}%` } },
  ];
}
if (categoryId) where.categoryId = categoryId;
if (brand) where.brand = brand;
if (minPrice || maxPrice) {
  where.price = {};
  if (minPrice) where.price[Op.gte] = minPrice;
  if (maxPrice) where.price[Op.lte] = maxPrice;
}
if (isNew === 'true') where.isNew = true;
if (isFeatured === 'true') where.isFeatured = true;
if (inStock === 'true') where.stock = { [Op.gt]: 0 };

// Sort
const orderMap = {
  price_asc:   [['price', 'ASC']],
  price_desc:  [['price', 'DESC']],
  newest:      [['createdAt', 'DESC']],
  bestseller:  [['sold', 'DESC']],
  rating:      [['rating', 'DESC']],
};
const order = orderMap[sortBy] || orderMap.newest;

// Phân trang
const offset = (page - 1) * limit;
const { count, rows } = await Product.findAndCountAll({
  where, order, limit, offset,
  include: [Category, ProductImage],
});
```

---

## YÊU CẦU 1 – Trang chủ bán hàng

### File: `src/pages/Home.jsx`

Trang chủ gồm các section theo thứ tự từ trên xuống:

---

#### 1.1 – Header / Navbar (`src/components/layout/Header.jsx`)

**Nội dung:**
- Logo thương hiệu (trái)
- Menu điều hướng: Trang chủ | Sản phẩm | Khuyến mãi | Liên hệ
- Thanh tìm kiếm nhanh (input + icon kính lúp → redirect `/products?keyword=...`)
- Avatar + tên thành viên đang đăng nhập (lấy từ AuthContext)
- Dropdown khi click avatar: Thông tin tài khoản | Đơn hàng | **Đăng xuất**
- Badge giỏ hàng (tuỳ chọn)

**Giao diện Tailwind:**

```jsx
<header className="sticky top-0 z-50 bg-white shadow-md">
  <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
    {/* Logo */}
    {/* Nav links */}
    {/* Search bar */}
    {/* User dropdown */}
  </div>
</header>
```

---

#### 1.2 – Hero Banner (Swiper tự động)

- Swiper Autoplay với 3–5 slide banner khuyến mãi
- Mỗi slide: ảnh nền fullwidth + overlay text + nút CTA "Mua ngay"
- Có nút điều hướng prev/next và pagination dots

```jsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper/modules';

const banners = [
  { id: 1, image: '...', title: 'Flash Sale 50%', subtitle: 'Chỉ hôm nay', cta: '/products?isFeatured=true' },
  // ...
];

<Swiper
  modules={[Autoplay, Navigation, Pagination]}
  autoplay={{ delay: 4000, disableOnInteraction: false }}
  navigation
  pagination={{ clickable: true }}
  loop
  className="h-64 md:h-96"
>
  {banners.map(b => (
    <SwiperSlide key={b.id}>
      <div className="relative h-full">
        <img src={b.image} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white">
          <h2 className="text-3xl font-bold">{b.title}</h2>
          <p className="mt-2">{b.subtitle}</p>
          <a href={b.cta} className="mt-4 bg-primary px-6 py-2 rounded-full">Mua ngay</a>
        </div>
      </div>
    </SwiperSlide>
  ))}
</Swiper>
```

---

#### 1.3 – Danh mục nổi bật

- Grid 4–6 ô danh mục (icon + tên)
- Mỗi ô click → `/products?categoryId=<id>`
- Gọi `GET /api/v1/categories`

```jsx
<section className="py-8">
  <h2 className="text-2xl font-bold text-center mb-6">Danh mục sản phẩm</h2>
  <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
    {categories.map(cat => (
      <Link key={cat.id} to={`/products?categoryId=${cat.id}`}
        className="flex flex-col items-center p-4 rounded-xl hover:bg-primary/10 transition">
        <img src={cat.thumbnail} className="w-16 h-16 object-cover rounded-full" />
        <span className="mt-2 text-sm font-medium">{cat.name}</span>
      </Link>
    ))}
  </div>
</section>
```

---

#### 1.4 – Section Khuyến mãi / Nổi bật

- Tiêu đề "🔥 Khuyến mãi hot" + nút "Xem tất cả" → `/products?isFeatured=true`
- Grid sản phẩm: 2 cột mobile / 4 cột desktop
- Gọi `GET /api/v1/products/featured` (giới hạn 8 sản phẩm)
- Dùng component `<ProductCard />`

---

#### 1.5 – Section Hàng mới về

- Tiêu đề "✨ Hàng mới về" + nút "Xem tất cả" → `/products?isNew=true`
- Swiper horizontal, 4 card/slide trên desktop, 2 card/slide trên mobile
- Gọi `GET /api/v1/products/new`

---

#### 1.6 – Section Bán chạy nhất

- Tiêu đề "🏆 Bán chạy nhất" + nút "Xem tất cả" → `/products?sortBy=bestseller`
- Layout: 1 sản phẩm lớn bên trái + 4 sản phẩm nhỏ bên phải (grid CSS)
- Gọi `GET /api/v1/products/bestseller` (giới hạn 5 sản phẩm)

---

#### 1.7 – Component `<ProductCard />` (`src/components/product/ProductCard.jsx`)

Dùng chung cho tất cả các section:

```jsx
const ProductCard = ({ product }) => {
  const discountPercent = product.salePrice
    ? Math.round((1 - product.salePrice / product.price) * 100)
    : null;

  return (
    <Link to={`/products/${product.slug}`}
      className="group bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden">
      {/* Ảnh + Badge */}
      <div className="relative">
        <img src={product.thumbnail} className="w-full h-48 object-cover group-hover:scale-105 transition" />
        {discountPercent && (
          <span className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
            -{discountPercent}%
          </span>
        )}
        {product.isNew && (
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
      {/* Thông tin */}
      <div className="p-4">
        <p className="text-xs text-gray-400 mb-1">{product.Category?.name}</p>
        <h3 className="font-semibold line-clamp-2 text-sm">{product.name}</h3>
        {/* Giá */}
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
        {/* Đã bán */}
        <p className="text-xs text-gray-400 mt-1">Đã bán: {product.sold}</p>
      </div>
    </Link>
  );
};
```

---

#### 1.8 – Footer (`src/components/layout/Footer.jsx`)

- 4 cột: Giới thiệu | Sản phẩm | Hỗ trợ | Liên hệ
- Thông tin liên hệ, mạng xã hội
- Copyright

---

## YÊU CẦU 2 – Trang chi tiết sản phẩm

### File: `src/pages/ProductDetail.jsx`

Route: `/products/:slug`

---

#### 2.1 – Breadcrumb

```
Trang chủ > {Danh mục} > {Tên sản phẩm}
```

Dùng `Link` từ react-router-dom, style Tailwind.

---

#### 2.2 – Gallery ảnh với Swiper Thumbs

```jsx
import { Swiper, SwiperSlide } from 'swiper/react';
import { FreeMode, Navigation, Thumbs } from 'swiper/modules';
import 'swiper/css/thumbs';

const [thumbsSwiper, setThumbsSwiper] = useState(null);

{/* Ảnh lớn chính */}
<Swiper
  modules={[FreeMode, Navigation, Thumbs]}
  thumbs={{ swiper: thumbsSwiper }}
  navigation
  className="mb-3 rounded-2xl overflow-hidden"
>
  {product.images.map(img => (
    <SwiperSlide key={img.id}>
      <img src={img.imageUrl} className="w-full h-96 object-contain bg-gray-50" />
    </SwiperSlide>
  ))}
</Swiper>

{/* Thumbnail row */}
<Swiper
  onSwiper={setThumbsSwiper}
  modules={[FreeMode, Thumbs]}
  freeMode
  watchSlidesProgress
  slidesPerView={4}
  spaceBetween={8}
>
  {product.images.map(img => (
    <SwiperSlide key={img.id}>
      <img src={img.imageUrl}
        className="h-20 w-full object-cover rounded-lg cursor-pointer border-2 border-transparent swiper-slide-thumb-active:border-primary" />
    </SwiperSlide>
  ))}
</Swiper>
```

---

#### 2.3 – Thông tin sản phẩm (cột phải)

**Tên & Danh mục:**

```jsx
<span className="inline-block bg-primary/10 text-primary text-sm px-3 py-1 rounded-full mb-3">
  {product.Category?.name}
</span>
<h1 className="text-2xl font-bold">{product.name}</h1>
```

**Giá:**

```jsx
<div className="flex items-center gap-3 my-4">
  <span className="text-3xl font-bold text-red-500">
    {(product.salePrice || product.price).toLocaleString('vi-VN')}₫
  </span>
  {product.salePrice && (
    <>
      <span className="text-gray-400 line-through text-xl">
        {product.price.toLocaleString('vi-VN')}₫
      </span>
      <span className="bg-red-100 text-red-500 px-2 py-1 rounded text-sm font-bold">
        -{Math.round((1 - product.salePrice / product.price) * 100)}%
      </span>
    </>
  )}
</div>
```

**Tồn kho & Đã bán:**

```jsx
<div className="flex gap-6 text-sm text-gray-600 mb-4">
  <div>
    <span className="font-semibold">Tồn kho: </span>
    <span className={product.stock > 0 ? 'text-green-600 font-bold' : 'text-red-500 font-bold'}>
      {product.stock > 0 ? `Còn ${product.stock} sản phẩm` : 'Hết hàng'}
    </span>
  </div>
  <div>
    <span className="font-semibold">Đã bán: </span>
    <span>{product.sold} sản phẩm</span>
  </div>
</div>

{/* Thanh tiến trình tồn kho */}
{product.stock > 0 && (
  <div className="mb-4">
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className="bg-orange-400 h-2 rounded-full transition-all"
        style={{ width: `${Math.min((product.sold / (product.sold + product.stock)) * 100, 100)}%` }}
      />
    </div>
    <p className="text-xs text-gray-400 mt-1">
      Đã bán {Math.round((product.sold / (product.sold + product.stock)) * 100)}%
    </p>
  </div>
)}
```

**Bộ chọn số lượng:**

```jsx
const [qty, setQty] = useState(1);

<div className="flex items-center gap-4 mb-6">
  <span className="font-medium">Số lượng:</span>
  <div className="flex items-center border rounded-lg overflow-hidden">
    <button
      onClick={() => setQty(q => Math.max(1, q - 1))}
      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-lg font-bold disabled:opacity-40"
      disabled={qty <= 1}
    >−</button>
    <span className="px-6 py-2 font-semibold">{qty}</span>
    <button
      onClick={() => setQty(q => Math.min(product.stock, q + 1))}
      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-lg font-bold disabled:opacity-40"
      disabled={qty >= product.stock}
    >+</button>
  </div>
  <span className="text-sm text-gray-400">Tối đa {product.stock}</span>
</div>
```

**Nút hành động:**

```jsx
<div className="flex gap-3">
  <button disabled={product.stock === 0}
    className="flex-1 bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed">
    🛒 Thêm vào giỏ hàng
  </button>
  <button disabled={product.stock === 0}
    className="flex-1 border-2 border-primary text-primary py-3 rounded-xl font-semibold hover:bg-primary/10 disabled:opacity-50">
    ⚡ Mua ngay
  </button>
</div>
```

---

#### 2.4 – Tab thông tin chi tiết

Dùng Tailwind để tạo tab navigation:

```
[Mô tả sản phẩm] [Thông số kỹ thuật] [Đánh giá (0)]
```

Nội dung tab "Mô tả": render `product.content` (HTML) bằng `dangerouslySetInnerHTML`

---

#### 2.5 – Sản phẩm tương tự

- Tiêu đề "Sản phẩm tương tự"
- Gọi `GET /api/v1/products/:id/related` (lấy 6 sản phẩm cùng danh mục)
- Hiển thị bằng Swiper (slidesPerView: 2 mobile / 4 desktop) hoặc grid
- Dùng lại component `<ProductCard />`

```jsx
useEffect(() => {
  if (product?.id) {
    axios.get(`/api/v1/products/${product.id}/related`)
      .then(res => setRelated(res.data.data));
  }
}, [product?.id]);

<section className="mt-12">
  <h2 className="text-xl font-bold mb-6">Sản phẩm tương tự</h2>
  <Swiper slidesPerView={2} breakpoints={{ 768: { slidesPerView: 4 } }} spaceBetween={16}>
    {related.map(p => (
      <SwiperSlide key={p.id}><ProductCard product={p} /></SwiperSlide>
    ))}
  </Swiper>
</section>
```

---

#### 2.6 – Logic `useEffect` cho trang chi tiết

```jsx
const { slug } = useParams();

useEffect(() => {
  setLoading(true);
  axios.get(`/api/v1/products/${slug}`)
    .then(res => {
      setProduct(res.data.data);
      setLoading(false);
    })
    .catch(() => navigate('/404'));
}, [slug]);
```

---

## YÊU CẦU 3 – Tìm kiếm & Lọc sản phẩm

### File: `src/pages/ProductList.jsx`

Route: `/products`

Đọc và cập nhật filter qua URL query params (dùng `useSearchParams`).

---

#### 3.1 – Layout tổng thể

```
┌─────────────────────────────────────────────────┐
│  Tìm kiếm: [____________________] [🔍 Tìm]      │
├──────────────┬──────────────────────────────────┤
│  SIDEBAR     │  HEADER (sort + kết quả)         │
│  (Bộ lọc)   │  ─────────────────────────────── │
│              │  GRID sản phẩm (12/trang)        │
│              │                                   │
│              │  PHÂN TRANG                      │
└──────────────┴──────────────────────────────────┘
```

---

#### 3.2 – Thanh tìm kiếm (`src/components/search/SearchBar.jsx`)

```jsx
const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');

const handleSearch = (e) => {
  e.preventDefault();
  const params = new URLSearchParams(searchParams);
  if (keyword.trim()) params.set('keyword', keyword.trim());
  else params.delete('keyword');
  params.set('page', '1');
  setSearchParams(params);
};

<form onSubmit={handleSearch} className="flex gap-2 mb-6">
  <input
    value={keyword}
    onChange={e => setKeyword(e.target.value)}
    placeholder="Tìm kiếm sản phẩm..."
    className="flex-1 border rounded-xl px-4 py-2 focus:ring-2 focus:ring-primary outline-none"
  />
  <button type="submit"
    className="bg-primary text-white px-6 py-2 rounded-xl hover:bg-primary/90">
    🔍 Tìm
  </button>
</form>
```

---

#### 3.3 – Sidebar bộ lọc (`src/components/search/FilterSidebar.jsx`)

Mỗi bộ lọc cập nhật URL params và reset `page=1`:

**3.3.1 – Lọc theo danh mục**

```jsx
<div className="mb-6">
  <h3 className="font-bold mb-3">Danh mục</h3>
  <div className="space-y-2">
    <label className="flex items-center gap-2 cursor-pointer">
      <input type="radio" name="category" value=""
        checked={!searchParams.get('categoryId')}
        onChange={() => updateParam('categoryId', '')} />
      <span>Tất cả</span>
    </label>
    {categories.map(cat => (
      <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
        <input type="radio" name="category" value={cat.id}
          checked={searchParams.get('categoryId') === String(cat.id)}
          onChange={() => updateParam('categoryId', cat.id)} />
        <span>{cat.name}</span>
      </label>
    ))}
  </div>
</div>
```

**3.3.2 – Lọc theo khoảng giá (Range Slider)**

```jsx
import Slider from 'react-rangeslider';

const [priceRange, setPriceRange] = useState([
  Number(searchParams.get('minPrice')) || 0,
  Number(searchParams.get('maxPrice')) || 50000000,
]);

<div className="mb-6">
  <h3 className="font-bold mb-3">Khoảng giá</h3>
  <div className="px-2">
    <Slider
      min={0} max={50000000} step={500000}
      value={priceRange[1]}
      onChange={val => setPriceRange([priceRange[0], val])}
    />
  </div>
  <div className="flex justify-between text-sm text-gray-500 mt-2">
    <span>{priceRange[0].toLocaleString('vi-VN')}₫</span>
    <span>{priceRange[1].toLocaleString('vi-VN')}₫</span>
  </div>
  <button onClick={() => { updateParam('minPrice', priceRange[0]); updateParam('maxPrice', priceRange[1]); }}
    className="w-full mt-3 border border-primary text-primary py-1.5 rounded-lg text-sm hover:bg-primary/10">
    Áp dụng giá
  </button>
</div>
```

**3.3.3 – Lọc theo thương hiệu (Checkbox)**

```jsx
<div className="mb-6">
  <h3 className="font-bold mb-3">Thương hiệu</h3>
  <div className="space-y-2 max-h-48 overflow-y-auto">
    {brands.map(brand => (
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
```

**3.3.4 – Lọc nhanh (Toggle)**

```jsx
<div className="mb-6">
  <h3 className="font-bold mb-3">Lọc nhanh</h3>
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
```

**3.3.5 – Nút Reset bộ lọc**

```jsx
<button onClick={() => setSearchParams({ page: '1' })}
  className="w-full mt-4 bg-gray-100 hover:bg-gray-200 py-2 rounded-lg text-sm font-medium">
  🗑 Xóa tất cả bộ lọc
</button>
```

---

#### 3.4 – Header kết quả + Sắp xếp

```jsx
<div className="flex items-center justify-between mb-4">
  <p className="text-gray-500 text-sm">
    Tìm thấy <span className="font-bold text-gray-800">{total}</span> sản phẩm
    {keyword && <> cho từ khóa "<span className="text-primary">{keyword}</span>"</>}
  </p>
  <select
    value={searchParams.get('sortBy') || 'newest'}
    onChange={e => updateParam('sortBy', e.target.value)}
    className="border rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-primary outline-none"
  >
    <option value="newest">Mới nhất</option>
    <option value="bestseller">Bán chạy nhất</option>
    <option value="price_asc">Giá tăng dần</option>
    <option value="price_desc">Giá giảm dần</option>
    <option value="rating">Đánh giá cao</option>
  </select>
</div>
```

---

#### 3.5 – Active filter tags (hiển thị bộ lọc đang áp dụng)

```jsx
const activeTags = [];
if (keyword) activeTags.push({ label: `Từ khóa: "${keyword}"`, remove: () => removeParam('keyword') });
if (categoryId) activeTags.push({ label: `Danh mục: ${catName}`, remove: () => removeParam('categoryId') });
if (minPrice || maxPrice) activeTags.push({ label: `Giá: ${min}₫ – ${max}₫`, remove: () => { removeParam('minPrice'); removeParam('maxPrice'); } });
// ...

{activeTags.length > 0 && (
  <div className="flex flex-wrap gap-2 mb-4">
    {activeTags.map((tag, i) => (
      <span key={i} className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm px-3 py-1 rounded-full">
        {tag.label}
        <button onClick={tag.remove} className="hover:text-red-500 ml-1">✕</button>
      </span>
    ))}
  </div>
)}
```

---

#### 3.6 – Grid sản phẩm

```jsx
{loading ? (
  // Skeleton loading
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {Array(12).fill(0).map((_, i) => <SkeletonCard key={i} />)}
  </div>
) : products.length === 0 ? (
  <div className="text-center py-20">
    <p className="text-5xl mb-4">🔍</p>
    <p className="text-gray-500">Không tìm thấy sản phẩm phù hợp</p>
    <button onClick={() => setSearchParams({ page: '1' })}
      className="mt-4 text-primary underline">Xóa bộ lọc</button>
  </div>
) : (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {products.map(p => <ProductCard key={p.id} product={p} />)}
  </div>
)}
```

---

#### 3.7 – Phân trang (`src/components/search/Pagination.jsx`)

```jsx
const Pagination = ({ currentPage, totalPages, onPageChange }) => (
  <div className="flex justify-center gap-2 mt-8">
    <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1}
      className="px-4 py-2 rounded-lg border disabled:opacity-40 hover:bg-gray-100">‹</button>

    {Array.from({ length: totalPages }, (_, i) => i + 1)
      .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
      .reduce((acc, p, idx, arr) => {
        if (idx > 0 && p - arr[idx - 1] > 1) acc.push('...');
        acc.push(p);
        return acc;
      }, [])
      .map((p, i) =>
        p === '...' ? (
          <span key={i} className="px-3 py-2">...</span>
        ) : (
          <button key={p} onClick={() => onPageChange(p)}
            className={`px-4 py-2 rounded-lg border font-medium ${p === currentPage ? 'bg-primary text-white border-primary' : 'hover:bg-gray-100'}`}>
            {p}
          </button>
        )
      )}

    <button onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages}
      className="px-4 py-2 rounded-lg border disabled:opacity-40 hover:bg-gray-100">›</button>
  </div>
);
```

---

#### 3.8 – Hook quản lý filter (`src/hooks/useProductFilter.js`)

Tập trung logic đọc/ghi URL params:

```js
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
```

---

## Cấu trúc thư mục Frontend hoàn chỉnh

```
reactjs01/src/
├── main.jsx
├── App.jsx
├── components/
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── layout/
│   │   ├── Header.jsx
│   │   ├── Footer.jsx
│   │   └── PrivateRoute.jsx
│   ├── product/
│   │   ├── ProductCard.jsx       ← Card dùng chung
│   │   ├── ProductGrid.jsx       ← Grid wrapper
│   │   └── SkeletonCard.jsx      ← Skeleton loading
│   └── search/
│       ├── SearchBar.jsx
│       ├── FilterSidebar.jsx
│       └── Pagination.jsx
├── pages/
│   ├── Home.jsx                  ← Trang chủ (Yêu cầu 1)
│   ├── ProductList.jsx           ← Danh sách + lọc (Yêu cầu 3)
│   ├── ProductDetail.jsx         ← Chi tiết sản phẩm (Yêu cầu 2)
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   └── ResetPassword.jsx
├── hooks/
│   └── useProductFilter.js       ← Hook quản lý URL params
├── util/
│   └── axiosCustomize.js
└── styles/
    └── global.css
```

---

## Cập nhật Router (`App.jsx`)

```jsx
<Routes>
  <Route path="/" element={<Navigate to="/login" />} />
  <Route path="/login" element={<Login />} />
  <Route path="/register" element={<Register />} />
  <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/reset-password" element={<ResetPassword />} />

  {/* Routes sau khi đăng nhập */}
  <Route path="/home" element={<PrivateRoute><Home /></PrivateRoute>} />
  <Route path="/products" element={<PrivateRoute><ProductList /></PrivateRoute>} />
  <Route path="/products/:slug" element={<PrivateRoute><ProductDetail /></PrivateRoute>} />
</Routes>
```

---

## Checklist hoàn thành

### Yêu cầu 1 – Trang chủ

- [ ] Tailwind CSS cài đặt và cấu hình thành công
- [ ] Header: logo, menu, search nhanh, thông tin thành viên, nút logout
- [ ] Hero banner Swiper tự động chạy
- [ ] Section danh mục: grid icon, click vào lọc sản phẩm
- [ ] Section Khuyến mãi: gọi API, hiển thị ProductCard
- [ ] Section Hàng mới: Swiper horizontal
- [ ] Section Bán chạy: layout 1 lớn + 4 nhỏ
- [ ] Footer đầy đủ thông tin
- [ ] Responsive mobile/tablet/desktop

### Yêu cầu 2 – Trang chi tiết

- [ ] Gallery Swiper ảnh chính + thumbnails đồng bộ
- [ ] Breadcrumb đúng danh mục
- [ ] Giá gốc / giá KM / % giảm hiển thị đúng
- [ ] Tồn kho: màu xanh/đỏ, thanh tiến trình
- [ ] Số lượng đã bán hiển thị
- [ ] Bộ chọn số lượng: không vượt tồn kho, không dưới 1
- [ ] Nút "Thêm vào giỏ" / "Mua ngay" disable khi hết hàng
- [ ] Tab: Mô tả | Thông số | Đánh giá
- [ ] Sản phẩm tương tự: Swiper, cùng danh mục

### Yêu cầu 3 – Tìm kiếm & Lọc

- [ ] Tìm kiếm theo từ khóa (debounce hoặc submit)
- [ ] Lọc theo danh mục (radio)
- [ ] Lọc theo khoảng giá (range slider)
- [ ] Lọc theo thương hiệu (checkbox)
- [ ] Toggle: hàng mới / khuyến mãi / còn hàng
- [ ] Sắp xếp: mới nhất / bán chạy / giá tăng/giảm / rating
- [ ] Active filter tags hiển thị và xóa từng tag
- [ ] Nút reset tất cả bộ lọc
- [ ] Phân trang hoạt động đúng
- [ ] Skeleton loading khi đang tải
- [ ] Empty state khi không có kết quả
- [ ] URL params đồng bộ với bộ lọc (có thể share link)

---

## Lưu ý khi thực hiện

1. **URL là nguồn sự thật duy nhất** cho bộ lọc – luôn đọc từ `useSearchParams`, không lưu state riêng trùng lặp.
2. **Debounce tìm kiếm** – tránh gọi API liên tục khi gõ (dùng `setTimeout` 400ms hoặc thư viện `use-debounce`).
3. **Skeleton loading** – luôn hiển thị khi `loading = true` để UX tốt hơn.
4. **Swiper Thumbs** – phải import CSS riêng `swiper/css/thumbs` mới hoạt động đúng.
5. **`dangerouslySetInnerHTML`** – chỉ dùng với content tin cậy từ DB nội bộ, tránh XSS.
6. **Responsive** – test ở breakpoint `sm (640px)`, `md (768px)`, `lg (1024px)`.
7. **Seed data** – chạy script seed trước khi test frontend để có dữ liệu thực.
