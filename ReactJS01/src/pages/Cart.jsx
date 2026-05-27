import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from '../util/axiosCustomize';

const Cart = () => {
	const navigate = useNavigate();
	const [cartItems, setCartItems] = useState([]);
	const [loading, setLoading] = useState(true);
	const [updatingId, setUpdatingId] = useState('');
	const [placingOrder, setPlacingOrder] = useState(false);
	const [shippingAddress, setShippingAddress] = useState('');
	const [phone, setPhone] = useState('');
	const [paymentMethod] = useState('COD');

	const subtotal = useMemo(() => {
		return cartItems.reduce((sum, item) => {
			const product = item.productId;
			if (!product) return sum;
			const price = product.salePrice || product.price || 0;
			return sum + price * item.quantity;
		}, 0);
	}, [cartItems]);

	const fetchCart = async () => {
		try {
			const res = await axios.get('/cart');
			setCartItems(res.data?.data?.items || []);
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể tải giỏ hàng');
			if (error.response?.status === 401 || error.response?.status === 403) {
				navigate('/login');
			}
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void fetchCart();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const updateQuantity = async (productId, quantity) => {
		setUpdatingId(productId);
		try {
			const res = await axios.put('/cart', { productId, quantity });
			setCartItems(res.data?.data?.items || []);
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể cập nhật số lượng');
		} finally {
			setUpdatingId('');
		}
	};

	const removeItem = async (productId) => {
		setUpdatingId(productId);
		try {
			const res = await axios.delete(`/cart/${productId}`);
			setCartItems(res.data?.data?.items || []);
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể xóa sản phẩm');
		} finally {
			setUpdatingId('');
		}
	};

	const handleCheckout = async (e) => {
		e.preventDefault();

		if (!shippingAddress.trim() || !phone.trim()) {
			alert('Vui lòng điền đầy đủ địa chỉ nhận hàng và số điện thoại');
			return;
		}

		if (cartItems.length === 0) {
			alert('Giỏ hàng đang trống');
			return;
		}

		setPlacingOrder(true);
		try {
			await axios.post('/orders/checkout', {
				shippingAddress: shippingAddress.trim(),
				phone: phone.trim(),
				paymentMethod
			});

			alert('Đặt hàng thành công!');
			setShippingAddress('');
			setPhone('');
			navigate('/orders');
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể đặt hàng');
		} finally {
			setPlacingOrder(false);
		}
	};

	if (loading) {
		return (
			<div className="max-w-7xl mx-auto px-4 py-10">
				<p className="text-gray-600">Đang tải giỏ hàng...</p>
			</div>
		);
	}

	return (
		<div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
			<div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
				<h1 className="text-3xl font-bold text-gray-900">Giỏ hàng của bạn</h1>
				<Link to="/products" className="text-primary hover:underline font-medium">
					Tiếp tục mua sắm
				</Link>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
				<div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
					{cartItems.length === 0 ? (
						<div className="p-10 text-center">
							<p className="text-5xl mb-3">🛒</p>
							<p className="text-gray-600 mb-5">Giỏ hàng hiện tại chưa có sản phẩm nào.</p>
							<Link to="/products" className="inline-block bg-primary text-white px-5 py-2.5 rounded-lg font-medium">
								Mua sắm ngay
							</Link>
						</div>
					) : (
						<ul>
							{cartItems.map((item) => {
								const product = item.productId;
								if (!product) return null;
								const price = product.salePrice || product.price;
								const isUpdating = updatingId === String(product._id);

								return (
									<li key={product._id} className="p-4 md:p-5 border-b last:border-b-0">
										<div className="flex gap-4">
											<img
												src={product.thumbnail}
												alt={product.name}
												className="w-24 h-24 rounded-lg object-cover border border-gray-100"
											/>

											<div className="flex-1">
												<Link to={`/products/${product.slug}`} className="font-semibold text-gray-900 hover:text-primary">
													{product.name}
												</Link>
												<p className="text-sm text-gray-500 mt-1">
													Giá: <span className="font-semibold text-red-500">{price.toLocaleString('vi-VN')}đ</span>
												</p>

												<div className="flex items-center justify-between mt-4">
													<div className="flex items-center border rounded-lg overflow-hidden">
														<button
															className="px-3 py-1.5 hover:bg-gray-100 disabled:opacity-40"
															disabled={isUpdating || item.quantity <= 1}
															onClick={() => updateQuantity(String(product._id), item.quantity - 1)}
														>
															-
														</button>
														<span className="px-4 py-1.5 border-x">{item.quantity}</span>
														<button
															className="px-3 py-1.5 hover:bg-gray-100 disabled:opacity-40"
															disabled={isUpdating || item.quantity >= product.stock}
															onClick={() => updateQuantity(String(product._id), item.quantity + 1)}
														>
															+
														</button>
													</div>

													<button
														className="text-red-500 text-sm hover:underline disabled:opacity-40"
														disabled={isUpdating}
														onClick={() => removeItem(String(product._id))}
													>
														Xóa
													</button>
												</div>
											</div>
										</div>
									</li>
								);
							})}
						</ul>
					)}
				</div>

				<aside className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 h-fit">
					<h2 className="text-xl font-bold text-gray-900 mb-4">Thanh toán đơn hàng</h2>
					<div className="space-y-2 text-sm">
						<div className="flex items-center justify-between text-gray-600">
							<span>Tạm tính</span>
							<span>{subtotal.toLocaleString('vi-VN')}đ</span>
						</div>
						<div className="flex items-center justify-between text-gray-600">
							<span>Phí vận chuyển</span>
							<span>Miễn phí</span>
						</div>
						<div className="border-t pt-3 mt-2 flex items-center justify-between font-bold text-lg text-gray-900">
							<span>Tổng cộng</span>
							<span className="text-red-500">{subtotal.toLocaleString('vi-VN')}đ</span>
						</div>
					</div>

					<form onSubmit={handleCheckout} className="mt-6 space-y-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại nhận hàng</label>
							<input
								type="text"
								value={phone}
								onChange={(e) => setPhone(e.target.value)}
								className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
								placeholder="Nhập số điện thoại"
							/>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">Địa chỉ giao hàng</label>
							<textarea
								value={shippingAddress}
								onChange={(e) => setShippingAddress(e.target.value)}
								rows={3}
								className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
								placeholder="Nhập địa chỉ cụ thể"
							/>
						</div>

						<div>
							<p className="text-sm font-medium text-gray-700 mb-2">Phương thức thanh toán</p>
							<label className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-green-50 border-green-200 text-sm cursor-pointer">
								<input type="radio" checked readOnly />
								<span>COD - Thanh toán khi nhận hàng (bắt buộc)</span>
							</label>
							<label className="flex items-center gap-2 border rounded-lg px-3 py-2 mt-2 bg-gray-50 text-sm text-gray-400 cursor-not-allowed">
								<input type="radio" disabled />
								<span>Ví điện tử (đang phát triển)</span>
							</label>
						</div>

						<button
							type="submit"
							disabled={placingOrder || cartItems.length === 0}
							className="w-full bg-primary text-white py-2.5 rounded-lg font-semibold hover:bg-primary/90 disabled:opacity-50"
						>
							{placingOrder ? 'Đang tạo đơn hàng...' : 'Đặt hàng COD'}
						</button>
					</form>
				</aside>
			</div>
		</div>
	);
};

export default Cart;
