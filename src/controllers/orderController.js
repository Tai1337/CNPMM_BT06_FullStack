import * as orderService from '../services/orderService.js';

export const checkout = async (req, res) => {
  const { shippingAddress, phone, paymentMethod } = req.body;
  if (!shippingAddress || !phone) return res.status(400).json({ errCode: 1, message: 'Thiếu thông tin giao hàng' });
  
  const result = await orderService.checkout(req.user.id, shippingAddress, phone, paymentMethod);
  res.status(result.errCode === 0 ? 200 : 400).json(result);
};

export const getUserOrders = async (req, res) => {
  const result = await orderService.getUserOrders(req.user.id);
  res.status(result.errCode === 0 ? 200 : 500).json(result);
};

export const getOrderDetail = async (req, res) => {
  const { orderId } = req.params;
  const result = await orderService.getOrderDetail(req.user.id, orderId);
  res.status(result.errCode === 0 ? 200 : (result.errCode === 1 ? 404 : 500)).json(result);
};

export const cancelOrder = async (req, res) => {
  const { orderId } = req.params;
  const result = await orderService.cancelOrder(req.user.id, orderId);
  res.status(result.errCode === 0 ? 200 : 400).json(result);
};
