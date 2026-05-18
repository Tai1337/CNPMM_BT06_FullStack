import * as productService from '../services/productService.js';

export const getFeaturedProducts = async (req, res) => {
  const result = await productService.getFeaturedProducts();
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const getNewProducts = async (req, res) => {
  const result = await productService.getNewProducts();
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const getBestSellerProducts = async (req, res) => {
  const result = await productService.getBestSellerProducts();
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const getMostViewedProducts = async (req, res) => {
  const result = await productService.getMostViewedProducts();
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const getProductDetail = async (req, res) => {
  const result = await productService.getProductBySlug(req.params.slug);
  res.status(result.errCode === 0 ? 200 : (result.errCode === 1 ? 404 : 500)).json(result);
};

export const getRelatedProducts = async (req, res) => {
  const result = await productService.getRelatedProducts(req.params.id);
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const searchProducts = async (req, res) => {
  const result = await productService.getProducts(req.query);
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};
