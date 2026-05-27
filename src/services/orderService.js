import Order from '../models/order.js';
import Cart from '../models/cart.js';
import Product from '../models/product.js';

const AUTO_CONFIRM_MINUTES = 30;

const appendHistory = (order, status, note, changedBy = 'system') => {
  if (!Array.isArray(order.statusHistory)) {
    order.statusHistory = [];
  }
  order.statusHistory.push({ status, note, changedBy, changedAt: new Date() });
};

const applyAutoConfirmationForOrder = async (order) => {
  if (order.status !== 1) {
    return false;
  }

  const diffMins = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);
  if (diffMins < AUTO_CONFIRM_MINUTES) {
    return false;
  }

  order.status = 2;
  appendHistory(order, 2, 'Đơn hàng tự động xác nhận sau 30 phút', 'system');
  await order.save();
  return true;
};

const getCanCancelFlags = (order) => {
  const diffMins = (Date.now() - new Date(order.createdAt).getTime()) / (1000 * 60);

  return {
    canCancelDirectly: (order.status === 1 || order.status === 2) && diffMins <= AUTO_CONFIRM_MINUTES,
    canRequestCancel: order.status === 3,
    minutesSinceCreated: Math.floor(diffMins),
    minutesLeftForDirectCancel: Math.max(0, AUTO_CONFIRM_MINUTES - Math.floor(diffMins))
  };
};

const normalizeOrderResponse = (order) => ({
  ...order.toObject(),
  cancelPolicy: getCanCancelFlags(order)
});

export const autoConfirmPendingOrders = async () => {
  try {
    const pendingOrders = await Order.find({ status: 1 });
    for (const order of pendingOrders) {
      await applyAutoConfirmationForOrder(order);
    }
  } catch (error) {
    console.error('Auto confirm orders error:', error.message);
  }
};

export const checkout = async (userId, shippingAddress, phone, paymentMethod = 'COD') => {
  try {
    if (paymentMethod !== 'COD') {
      return {
        errCode: 3,
        message: 'Hiện tại hệ thống chỉ hỗ trợ thanh toán COD'
      };
    }

    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || cart.items.length === 0) {
      return { errCode: 1, message: 'Giỏ hàng trống' };
    }

    let totalAmount = 0;
    const orderItems = [];

    // Check stock and calculate total
    for (const item of cart.items) {
      const product = item.productId;
      if (!product || product.stock < item.quantity) {
        return { errCode: 2, message: `Sản phẩm ${product?.name || 'không xác định'} không đủ số lượng` };
      }
      const price = product.salePrice || product.price;
      totalAmount += price * item.quantity;
      
      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: price,
        thumbnail: product.thumbnail
      });
    }

    // Create Order
    const newOrder = await Order.create({
      userId,
      items: orderItems,
      totalAmount,
      shippingAddress,
      phone,
      paymentMethod,
      status: 1,
      statusHistory: [
        {
          status: 1,
          note: 'Đơn hàng mới được tạo',
          changedBy: 'user'
        }
      ]
    });

    // Reduce stock and increase sold
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity, sold: item.quantity }
      });
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    return { errCode: 0, data: normalizeOrderResponse(newOrder) };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getUserOrders = async (userId) => {
  try {
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    let isUpdated = false;

    for (const order of orders) {
      const updated = await applyAutoConfirmationForOrder(order);
      if (updated) {
        isUpdated = true;
      }
    }

    const finalOrders = isUpdated ? await Order.find({ userId }).sort({ createdAt: -1 }) : orders;
    return { errCode: 0, data: finalOrders.map(normalizeOrderResponse) };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const getOrderDetail = async (userId, orderId) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) {
      return { errCode: 1, message: 'Đơn hàng không tồn tại' };
    }

    await applyAutoConfirmationForOrder(order);
    const refreshedOrder = await Order.findById(order._id);

    return { errCode: 0, data: normalizeOrderResponse(refreshedOrder) };
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};

export const cancelOrder = async (userId, orderId) => {
  try {
    const order = await Order.findOne({ _id: orderId, userId });
    if (!order) return { errCode: 1, message: 'Đơn hàng không tồn tại' };

    await applyAutoConfirmationForOrder(order);

    const now = new Date();
    const diffMins = (now - order.createdAt) / (1000 * 60);

    if (order.status === 1 || order.status === 2) {
      if (diffMins <= AUTO_CONFIRM_MINUTES) {
        order.status = 6; // Cancelled
        appendHistory(order, 6, 'Người dùng hủy đơn thành công', 'user');
        await order.save();
        
        // Restore stock
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.productId, {
             $inc: { stock: item.quantity, sold: -item.quantity }
          });
        }
        const refreshedOrder = await Order.findById(order._id);
        return { errCode: 0, message: 'Đã hủy đơn hàng thành công', data: normalizeOrderResponse(refreshedOrder) };
      } else {
         return { errCode: 2, message: 'Không thể hủy đơn hàng sau 30 phút' };
      }
    } else if (order.status === 3) {
      order.status = 7; // Request Cancel
      order.cancellationRequestedAt = new Date();
      appendHistory(order, 7, 'Người dùng gửi yêu cầu hủy đơn cho shop', 'user');
      await order.save();
      const refreshedOrder = await Order.findById(order._id);
      return { errCode: 0, message: 'Đã gửi yêu cầu hủy đơn hàng', data: normalizeOrderResponse(refreshedOrder) };
    } else {
      return { errCode: 3, message: 'Không thể hủy đơn hàng ở trạng thái này' };
    }
  } catch (error) {
    return { errCode: -1, message: error.message };
  }
};
