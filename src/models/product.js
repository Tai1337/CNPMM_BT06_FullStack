import mongoose from 'mongoose';

const productImageSchema = new mongoose.Schema({
  imageUrl: { type: String },
  sortOrder: { type: Number, default: 0 },
  altText: { type: String }
});

const productSchema = new mongoose.Schema({
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category' },
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String },
  content: { type: String },
  price: { type: Number },
  salePrice: { type: Number },
  stock: { type: Number },
  sold: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  brand: { type: String },
  tags: { type: String },
  isFeatured: { type: Boolean, default: false },
  isNewProduct: { type: Boolean, default: false }, // avoid conflict with keyword "new" in some contexts, or just isNew
  isActive: { type: Boolean, default: true },
  thumbnail: { type: String },
  rating: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  images: [productImageSchema]
}, { timestamps: true });

const Product = mongoose.model('Product', productSchema);
export default Product;
