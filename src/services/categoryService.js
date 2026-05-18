import Category from '../models/category.js';

export const getAllCategories = async () => {
  try {
    const categories = await Category.find({ isActive: true });
    return { errCode: 0, data: categories };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};
