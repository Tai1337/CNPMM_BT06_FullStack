import * as cartService from '../services/cartService.js';

export const getCart = async (req, res) => {
  const result = await cartService.getCart(req.user.id);
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const addToCart = async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || !quantity) return res.status(400).json({ errCode: 1, message: 'Missing parameters' });
  const result = await cartService.addToCart(req.user.id, productId, quantity);
  res.status(result.errCode === 0 ? 200 : 400).json(result);
};

export const updateCartItem = async (req, res) => {
  const { productId, quantity } = req.body;
  if (!productId || quantity === undefined) return res.status(400).json({ errCode: 1, message: 'Missing parameters' });
  const result = await cartService.updateCartItem(req.user.id, productId, quantity);
  res.status(result.errCode === 0 ? 200 : 400).json(result);
};

export const removeCartItem = async (req, res) => {
  const { productId } = req.params;
  const result = await cartService.removeCartItem(req.user.id, productId);
  res.status(result.errCode === 0 ? 200 : 400).json(result);
};
