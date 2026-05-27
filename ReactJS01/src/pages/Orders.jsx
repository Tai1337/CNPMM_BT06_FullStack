import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from '../util/axiosCustomize';

const STATUS_MAP = {
	1: { label: 'Đơn hàng mới', color: 'bg-blue-100 text-blue-700' },
	2: { label: 'Đã xác nhận', color: 'bg-indigo-100 text-indigo-700' },
	3: { label: 'Shop đang chuẩn bị hàng', color: 'bg-orange-100 text-orange-700' },
	4: { label: 'Đang giao hàng', color: 'bg-yellow-100 text-yellow-700' },
	5: { label: 'Đã giao thành công', color: 'bg-green-100 text-green-700' },
	6: { label: 'Hủy đơn hàng', color: 'bg-red-100 text-red-700' },
	7: { label: 'Yêu cầu hủy đơn', color: 'bg-rose-100 text-rose-700' }
};

const STATUS_STEPS = [
	{ status: 1, text: 'Đơn mới' },
	{ status: 2, text: 'Đã xác nhận' },
	{ status: 3, text: 'Chuẩn bị hàng' },
	{ status: 4, text: 'Đang giao' },
	{ status: 5, text: 'Giao thành công' }
];

const formatDate = (dateValue) => {
	return new Date(dateValue).toLocaleString('vi-VN');
};

const Orders = () => {
	const [orders, setOrders] = useState([]);
	const [loading, setLoading] = useState(true);
	const [cancelingOrderId, setCancelingOrderId] = useState('');
	const [activeFilter, setActiveFilter] = useState('all');

	const fetchOrders = async () => {
		try {
			const res = await axios.get('/orders');
			setOrders(res.data?.data || []);
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể tải lịch sử đơn hàng');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect
		void fetchOrders();
	}, []);

	const filteredOrders = useMemo(() => {
		if (activeFilter === 'all') return orders;
		if (activeFilter === 'active') return orders.filter((order) => [1, 2, 3, 4, 7].includes(order.status));
		if (activeFilter === 'completed') return orders.filter((order) => order.status === 5);
		if (activeFilter === 'cancelled') return orders.filter((order) => [6, 7].includes(order.status));
		return orders;
	}, [orders, activeFilter]);

	const getStatusStepIndex = (status) => {
		const index = STATUS_STEPS.findIndex((step) => step.status === status);
		if (index >= 0) return index;
		if (status === 6 || status === 7) return 1;
		return 0;
	};

	const cancelOrder = async (order) => {
		const orderId = String(order._id);
		setCancelingOrderId(orderId);
		try {
			const res = await axios.put(`/orders/${orderId}/cancel`);
			alert(res.data?.message || 'Cập nhật đơn hàng thành công');
			await fetchOrders();
		} catch (error) {
			alert(error.response?.data?.message || 'Không thể hủy đơn hàng');
		} finally {
			setCancelingOrderId('');
		}
	};

	if (loading) {
		return (
			<div className="max-w-7xl mx-auto px-4 py-10">
				<p className="text-gray-600">Đang tải lịch sử đơn hàng...</p>
			</div>
		);
	}

	return (
		<div className="max-w-7xl mx-auto px-4 py-8 min-h-screen">
			<div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
				<h1 className="text-3xl font-bold text-gray-900">Theo dõi đơn hàng</h1>
				<Link to="/products" className="text-primary hover:underline font-medium">
					Mua thêm sản phẩm
				</Link>
			</div>

			<div className="flex gap-2 mb-6 flex-wrap">
				{[
					{ value: 'all', label: 'Tất cả' },
					{ value: 'active', label: 'Đang xử lý' },
					{ value: 'completed', label: 'Đã giao' },
					{ value: 'cancelled', label: 'Hủy / YC hủy' }
				].map((item) => (
					<button
						key={item.value}
						onClick={() => setActiveFilter(item.value)}
						className={`px-4 py-2 rounded-lg text-sm font-medium ${
							activeFilter === item.value
								? 'bg-primary text-white'
								: 'bg-gray-100 text-gray-700 hover:bg-gray-200'
						}`}
					>
						{item.label}
					</button>
				))}
			</div>

			{filteredOrders.length === 0 ? (
				<div className="bg-white border border-gray-100 rounded-2xl p-10 text-center">
					<p className="text-5xl mb-2">📦</p>
					<p className="text-gray-600">Bạn chưa có đơn hàng nào ở bộ lọc này.</p>
				</div>
			) : (
				<div className="space-y-5">
					{filteredOrders.map((order) => {
						const statusInfo = STATUS_MAP[order.status] || STATUS_MAP[1];
						const currentStep = getStatusStepIndex(order.status);
						const canCancelDirectly = order.cancelPolicy?.canCancelDirectly;
						const canRequestCancel = order.cancelPolicy?.canRequestCancel;

						return (
							<div key={order._id} className="bg-white border border-gray-100 rounded-2xl p-5 shadow-sm">
								<div className="flex items-start justify-between gap-3 flex-wrap">
									<div>
										<p className="text-sm text-gray-500">Mã đơn: #{String(order._id).slice(-8).toUpperCase()}</p>
										<p className="text-sm text-gray-500 mt-1">Đặt lúc: {formatDate(order.createdAt)}</p>
									</div>
									<span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
										{statusInfo.label}
									</span>
								</div>

								<div className="mt-4 overflow-x-auto">
									<div className="min-w-[560px] grid grid-cols-5 gap-2">
										{STATUS_STEPS.map((step, index) => {
											const active = index <= currentStep && ![6, 7].includes(order.status);
											return (
												<div key={step.status}>
													<div className={`h-2 rounded-full ${active ? 'bg-primary' : 'bg-gray-200'}`} />
													<p className={`mt-1 text-xs ${active ? 'text-primary font-semibold' : 'text-gray-500'}`}>
														{step.text}
													</p>
												</div>
											);
										})}
									</div>
								</div>

								{[6, 7].includes(order.status) && (
									<p className="mt-3 text-sm text-red-600 font-medium">
										{order.status === 6
											? 'Đơn hàng đã bị hủy.'
											: 'Đơn hàng đang ở bước chuẩn bị, hệ thống đã gửi yêu cầu hủy cho shop.'}
									</p>
								)}

								<div className="mt-4 space-y-3">
									{order.items.map((item) => (
										<div key={item._id || item.productId} className="flex items-center gap-3 border rounded-xl p-3">
											<img src={item.thumbnail} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
											<div className="flex-1">
												<p className="font-medium text-gray-900">{item.name}</p>
												<p className="text-sm text-gray-500">
													{item.quantity} x {Number(item.price).toLocaleString('vi-VN')}đ
												</p>
											</div>
										</div>
									))}
								</div>

								<div className="mt-4 flex items-center justify-between gap-4 flex-wrap">
									<div className="text-sm text-gray-600">
										<p>Thanh toán: <span className="font-medium">{order.paymentMethod}</span></p>
										<p>Tổng tiền: <span className="font-bold text-red-500">{Number(order.totalAmount).toLocaleString('vi-VN')}đ</span></p>
									</div>

									<div className="text-right">
										{canCancelDirectly && (
											<p className="text-xs text-orange-600 mb-2">
												Có thể hủy trực tiếp trong {order.cancelPolicy?.minutesLeftForDirectCancel} phút tới.
											</p>
										)}

										{(canCancelDirectly || canRequestCancel) ? (
											<button
												onClick={() => cancelOrder(order)}
												disabled={cancelingOrderId === String(order._id)}
												className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600 disabled:opacity-50"
											>
												{cancelingOrderId === String(order._id)
													? 'Đang xử lý...'
													: canRequestCancel
														? 'Gửi yêu cầu hủy'
														: 'Hủy đơn hàng'}
											</button>
										) : (
											<span className="text-sm text-gray-400">Không thể hủy ở trạng thái hiện tại</span>
										)}
									</div>
								</div>
							</div>
						);
					})}
				</div>
			)}
		</div>
	);
};

export default Orders;
