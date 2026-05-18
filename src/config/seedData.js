import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Category from '../models/category.js';
import Product from '../models/product.js';
import { connectDB } from './database.js';

dotenv.config();

const seedDB = async () => {
  await connectDB();
  
  await Category.deleteMany({});
  await Product.deleteMany({});

  const categories = await Category.insertMany([
    { name: 'Điện thoại', slug: 'dien-thoai', description: 'Các dòng điện thoại thông minh', thumbnail: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=200&auto=format&fit=crop' },
    { name: 'Laptop', slug: 'laptop', description: 'Máy tính xách tay', thumbnail: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=200&auto=format&fit=crop' },
    { name: 'Đồng hồ', slug: 'dong-ho', description: 'Đồng hồ thông minh', thumbnail: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=200&auto=format&fit=crop' },
    { name: 'Tai nghe', slug: 'tai-nghe', description: 'Tai nghe bluetooth', thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=200&auto=format&fit=crop' },
  ]);

  const products = [];
  const brands = ['Apple', 'Samsung', 'Sony', 'Dell', 'Asus'];

  for (let i = 1; i <= 24; i++) {
    const isPhone = i <= 8;
    const cat = isPhone ? categories[0] : categories[1];
    const basePrice = 5000000 + Math.floor(Math.random() * 20000000);
    const hasSale = Math.random() > 0.5;
    
    products.push({
      categoryId: cat._id,
      name: `${cat.name} Mẫu ${i}`,
      slug: `${cat.slug}-mau-${i}`,
      description: `Mô tả ngắn cho ${cat.name} mẫu ${i}`,
      content: `<p>Đây là nội dung chi tiết của <b>${cat.name} mẫu ${i}</b>.</p>`,
      price: basePrice,
      salePrice: hasSale ? basePrice * 0.8 : null,
      stock: Math.floor(Math.random() * 50),
      sold: Math.floor(Math.random() * 100),
      brand: brands[i % brands.length],
      tags: `${cat.name.toLowerCase()}, congnghe, auth`,
      isFeatured: Math.random() > 0.7,
      isNewProduct: Math.random() > 0.7,
      thumbnail: `https://picsum.photos/seed/${i}/400/400`,
      rating: 4 + Math.random(),
      ratingCount: Math.floor(Math.random() * 200),
      images: [
        { imageUrl: `https://picsum.photos/seed/${i}a/800/800`, sortOrder: 0, altText: 'Img 1' },
        { imageUrl: `https://picsum.photos/seed/${i}b/800/800`, sortOrder: 1, altText: 'Img 2' },
        { imageUrl: `https://picsum.photos/seed/${i}c/800/800`, sortOrder: 2, altText: 'Img 3' },
      ]
    });
  }

  await Product.insertMany(products);

  console.log('✅ Seed data success!');
  process.exit();
};

seedDB();
