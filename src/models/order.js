import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  price: { type: Number, required: true },
  thumbnail: { type: String }
});

const statusHistorySchema = new mongoose.Schema({
  status: { type: Number, required: true },
  note: { type: String },
  changedBy: { type: String, default: 'system' },
  changedAt: { type: Date, default: Date.now }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  totalAmount: { type: Number, required: true },
  shippingAddress: { type: String, required: true },
  phone: { type: String, required: true },
  paymentMethod: { type: String, enum: ['COD'], default: 'COD' },
  // Status: 
  // 1: Đơn hàng mới
  // 2: Đã xác nhận
  // 3: Shop đang chuẩn bị hàng
  // 4: Đang giao hàng
  // 5: Đã giao thành công
  // 6: Hủy đơn hàng
  // 7: Yêu cầu hủy đơn (khi đang ở trạng thái 3)
  status: { type: Number, default: 1 },
  statusHistory: [statusHistorySchema],
  cancellationRequestedAt: { type: Date },
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
