import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-xl font-bold text-white mb-4">SHOP</h3>
          <p className="text-sm">Chúng tôi cung cấp các sản phẩm chất lượng với giá cả hợp lý nhất thị trường.</p>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Sản phẩm</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/products?categoryId=dien-thoai" className="hover:text-primary">Điện thoại</Link></li>
            <li><Link to="/products?categoryId=laptop" className="hover:text-primary">Laptop</Link></li>
            <li><Link to="/products?categoryId=dong-ho" className="hover:text-primary">Đồng hồ</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Hỗ trợ</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-primary">Chính sách bảo hành</a></li>
            <li><a href="#" className="hover:text-primary">Chính sách đổi trả</a></li>
            <li><a href="#" className="hover:text-primary">Câu hỏi thường gặp</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-bold text-white mb-4">Liên hệ</h3>
          <ul className="space-y-2 text-sm">
            <li>📍 123 Đường ABC, Quận X, TP.HCM</li>
            <li>📞 1900 1234</li>
            <li>✉️ support@shop.com</li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-sm">
        <p>&copy; {new Date().getFullYear()} SHOP. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
