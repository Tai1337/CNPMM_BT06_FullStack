import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/products?keyword=${encodeURIComponent(keyword.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/home" className="text-2xl font-bold text-primary">SHOP</Link>
        
        <nav className="hidden md:flex gap-6">
          <Link to="/home" className="hover:text-primary transition">Trang chủ</Link>
          <Link to="/products" className="hover:text-primary transition">Sản phẩm</Link>
          <Link to="/products?isFeatured=true" className="hover:text-primary transition">Khuyến mãi</Link>
          <Link to="/cart" className="hover:text-primary transition">Giỏ hàng</Link>
          <Link to="/orders" className="hover:text-primary transition">Đơn hàng</Link>
        </nav>

        <div className="flex items-center gap-4">
          <form onSubmit={handleSearch} className="hidden md:flex items-center border rounded-full px-3 py-1 bg-gray-50">
            <input 
              type="text" 
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Tìm kiếm..." 
              className="bg-transparent outline-none px-2 py-1 text-sm w-48"
            />
            <button type="submit" className="text-gray-500 hover:text-primary">🔍</button>
          </form>

          {user && (
            <Link to="/cart" className="text-gray-600 hover:text-primary transition relative text-xl">
              🛒
            </Link>
          )}

          {user ? (
            <div className="relative">
              <div 
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center font-bold">
                  {user.name?.charAt(0).toUpperCase() || user.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className="hidden sm:block font-medium">{user.name || user.username}</span>
              </div>
              
              {showDropdown && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg overflow-hidden py-1">
                  <div className="px-4 py-2 border-b">
                    <p className="text-sm font-bold">{user.name || user.username}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <Link to="/profile" className="block px-4 py-2 text-sm hover:bg-gray-100">Thông tin tài khoản</Link>
                  <Link to="/orders" className="block px-4 py-2 text-sm hover:bg-gray-100">Đơn hàng</Link>
                  <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary/90">
              Đăng nhập
            </Link>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
