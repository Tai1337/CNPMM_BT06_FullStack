import express from 'express';
import * as userController from '../controllers/userController.js';
import * as homeController from '../controllers/homeController.js';
import * as categoryController from '../controllers/categoryController.js';
import * as productController from '../controllers/productController.js';
import * as cartController from '../controllers/cartController.js';
import * as orderController from '../controllers/orderController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/register', userController.handleRegister);
router.post('/login', userController.handleLogin);
router.post('/forgot-password', userController.handleForgotPassword);
router.post('/reset-password', userController.handleResetPassword);

router.get('/home', verifyToken, homeController.getHome);
router.get('/users', verifyToken, userController.handleGetAllUsers);

router.get('/categories', categoryController.getCategories);

router.get('/products/featured', productController.getFeaturedProducts);
router.get('/products/new', productController.getNewProducts);
router.get('/products/bestseller', productController.getBestSellerProducts);
router.get('/products/most-viewed', productController.getMostViewedProducts);
router.get('/products', productController.searchProducts);
router.get('/products/:slug', productController.getProductDetail);
router.get('/products/:id/related', productController.getRelatedProducts);

// Cart
router.get('/cart', verifyToken, cartController.getCart);
router.post('/cart', verifyToken, cartController.addToCart);
router.put('/cart', verifyToken, cartController.updateCartItem);
router.delete('/cart/:productId', verifyToken, cartController.removeCartItem);

// Orders
router.get('/orders', verifyToken, orderController.getUserOrders);
router.get('/orders/:orderId', verifyToken, orderController.getOrderDetail);
router.post('/orders/checkout', verifyToken, orderController.checkout);
router.put('/orders/:orderId/cancel', verifyToken, orderController.cancelOrder);

export default router;
