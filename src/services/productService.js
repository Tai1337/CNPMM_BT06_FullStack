import Product from '../models/product.js';
import Category from '../models/category.js';

export const getFeaturedProducts = async () => {
  try {
    const products = await Product.find({ isActive: true, isFeatured: true }).limit(8).populate('categoryId');
    return { errCode: 0, data: products };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getNewProducts = async () => {
  try {
    const products = await Product.find({ isActive: true, isNewProduct: true }).limit(8).populate('categoryId');
    return { errCode: 0, data: products };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getBestSellerProducts = async () => {
  try {
    const products = await Product.find({ isActive: true }).sort({ sold: -1 }).limit(10).populate('categoryId');
    return { errCode: 0, data: products };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getMostViewedProducts = async () => {
  try {
    const products = await Product.find({ isActive: true }).sort({ views: -1 }).limit(10).populate('categoryId');
    return { errCode: 0, data: products };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getProductBySlug = async (slug) => {
  try {
    const product = await Product.findOne({ slug, isActive: true }).populate('categoryId');
    if (!product) return { errCode: 1, message: 'Product not found' };
    return { errCode: 0, data: product };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getRelatedProducts = async (id) => {
  try {
    const product = await Product.findById(id);
    if (!product) return { errCode: 1, message: 'Product not found' };
    
    const related = await Product.find({ 
      categoryId: product.categoryId, 
      _id: { $ne: product._id },
      isActive: true
    }).limit(6).populate('categoryId');
    
    return { errCode: 0, data: related };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getProducts = async ({ keyword, categoryId, brand, minPrice, maxPrice, isNew, isFeatured, inStock, sortBy, page = 1, limit = 12 }) => {
  try {
    const query = { isActive: true };

    if (keyword) {
      query.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { tags: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
      ];
    }
    
    if (categoryId) query.categoryId = categoryId;
    if (brand) query.brand = brand;
    
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    
    if (isNew === 'true') query.isNewProduct = true;
    if (isFeatured === 'true') query.isFeatured = true;
    if (inStock === 'true') query.stock = { $gt: 0 };

    let sortOption = { createdAt: -1 };
    if (sortBy === 'price_asc') sortOption = { price: 1 };
    else if (sortBy === 'price_desc') sortOption = { price: -1 };
    else if (sortBy === 'bestseller') sortOption = { sold: -1 };
    else if (sortBy === 'rating') sortOption = { rating: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    
    const [products, total] = await Promise.all([
      Product.find(query).sort(sortOption).skip(skip).limit(Number(limit)).populate('categoryId'),
      Product.countDocuments(query)
    ]);

    // Gather available brands and price bounds from the db (optional, simplified here)
    const distinctBrands = await Product.distinct('brand', { isActive: true });
    
    return {
      errCode: 0,
      data: {
        products,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          totalPages: Math.ceil(total / Number(limit))
        },
        filters: {
          brands: distinctBrands,
          priceRange: { min: 0, max: 50000000 } // Hardcoded typical bounds or calculate it
        }
      }
    };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};
