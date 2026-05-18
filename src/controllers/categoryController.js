import * as categoryService from '../services/categoryService.js';

export const getCategories = async (req, res) => {
  try {
    const result = await categoryService.getAllCategories();
    if (result.errCode === 0) {
      return res.status(200).json(result);
    }
    return res.status(500).json(result);
  } catch (error) {
    return res.status(500).json({ errCode: -1, message: 'Lỗi server' });
  }
};
