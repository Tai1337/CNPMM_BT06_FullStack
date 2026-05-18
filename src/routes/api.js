import express from 'express';
import * as userController from '../controllers/userController.js';
import * as homeController from '../controllers/homeController.js';
import * as categoryController from '../controllers/categoryController.js';
import * as productController from '../controllers/productController.js';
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

export default router;
