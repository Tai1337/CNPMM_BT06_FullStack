import Cart from '../models/cart.js';
import Product from '../models/product.js';

export const getCart = async (userId) => {
  try {
    let cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart) {
      cart = await Cart.create({ userId, items: [] });
    }
    return { errCode: 0, data: cart };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const addToCart = async (userId, productId, quantity) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [] });
    }

    const product = await Product.findById(productId);
    if (!product || product.stock < quantity) {
      return { errCode: 1, message: 'Sản phẩm không đủ số lượng hoặc không tồn tại' };
    }

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      if (cart.items[itemIndex].quantity + quantity > product.stock) {
         return { errCode: 1, message: 'Vượt quá số lượng tồn kho' };
      }
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ productId, quantity });
    }

    await cart.save();
    const updatedCart = await Cart.findOne({ userId }).populate('items.productId');
    return { errCode: 0, data: updatedCart };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const updateCartItem = async (userId, productId, quantity) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) return { errCode: 1, message: 'Cart not found' };

    const itemIndex = cart.items.findIndex(item => item.productId.toString() === productId);
    if (itemIndex > -1) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        const product = await Product.findById(productId);
        if (product.stock < quantity) {
           return { errCode: 1, message: 'Vượt quá số lượng tồn kho' };
        }
        cart.items[itemIndex].quantity = quantity;
      }
      await cart.save();
    }
    const updatedCart = await Cart.findOne({ userId }).populate('items.productId');
    return { errCode: 0, data: updatedCart };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const removeCartItem = async (userId, productId) => {
  try {
    let cart = await Cart.findOne({ userId });
    if (!cart) return { errCode: 1, message: 'Cart not found' };

    cart.items = cart.items.filter(item => item.productId.toString() !== productId);
    await cart.save();
    
    const updatedCart = await Cart.findOne({ userId }).populate('items.productId');
    return { errCode: 0, data: updatedCart };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};
