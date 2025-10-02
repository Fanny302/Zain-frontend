import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  // Todos los items posibles
  const allMenuItems = [
    { name: 'Usuarios', icon: '/images/usuario.png', path: '/admin/users', adminOnly: true },
    { name: 'Publicaciones', icon: '/images/publicacion.png', path: '/admin/posts' },
    { name: 'Carrusel', icon: '/images/carrusel.png', path: '/admin/carousel' },
  ];

  // Solo los que el usuario puede ver
  const menuItems = allMenuItems.filter(item => {
    if (item.adminOnly) {
      return user?.user_type === 'admin'; 
    }
    return true;
  });

  // Función para obtener el encabezado según la ruta
  const getPageHeader = () => {
    const pathname = location.pathname;

    if (pathname.startsWith('/admin/users')) {
      if (pathname === '/admin/users' || pathname === '/admin/users/') {
        return { title: 'Usuarios', subtitle: 'Gestión de usuarios del sistema' };
      }
      if (pathname.includes('/create') || pathname.includes('/edit')) {
        return { title: 'Usuarios', subtitle: 'Formulario de usuario' };
      }
      return { title: 'Usuarios', subtitle: 'Gestión de usuarios del sistema' };
    }

    if (pathname.startsWith('/admin/posts')) {
      if (pathname === '/admin/posts' || pathname === '/admin/posts/') {
        return { title: 'Publicaciones', subtitle: 'Gestión de publicaciones' };
      }
      if (pathname.includes('/create') || pathname.includes('/edit')) {
        return { title: 'Publicaciones', subtitle: 'Formulario de publicación' };
      }
      return { title: 'Publicaciones', subtitle: 'Gestión de publicaciones' };
    }

    if (pathname.startsWith('/admin/carousel')) {
      return { title: 'Carrusel', subtitle: 'Gestión de imágenes del carrusel' };
    }

    return null;
  };

  const currentPageHeader = getPageHeader();
  const showHeader = !!currentPageHeader;

  return (
    <div className="h-screen flex overflow-hidden">
      {/* Sidebar */}
      <div
        className={`flex flex-col bg-gradient-to-b from-gray-100 via-gray-300 to-[#040541] shadow-2xl transition-all duration-300 ${
          sidebarOpen ? 'w-64' : 'w-20'
        } h-full`}
      >
        {/* Top: Logo y botón hamburguesa */}
        <div className="flex items-center justify-between p-4 border-b border-gray-500/30">
          {sidebarOpen ? (
            <>
              <img
                src="/images/Logo-azul.png"
                alt="ZAIN Logo"
                className="h-12 cursor-pointer"
                onClick={() => navigate('/admin/dashboard')}
              />
              <button
                onClick={() => setSidebarOpen(false)}
                className="text-white focus:outline-none"
              >
                <img src="/images/menumin.png" alt="Cerrar menú" className="h-6 w-6" />
              </button>
            </>
          ) : (
            <button
              onClick={() => setSidebarOpen(true)}
              className="mx-auto my-4 focus:outline-none"
            >
              <img src="/images/menumin.png" alt="Abrir menú" className="h-6 w-6" />
            </button>
          )}
        </div>

        {/* Menu Items */}
        <nav className="mt-6 flex-1 overflow-y-auto">
          {menuItems.map((item) => (
            <div key={item.name} className="px-3 mb-3 relative group">
              <button
                onClick={() => navigate(item.path)}
                className={`w-full flex items-center p-2 rounded-lg transition-all duration-200 font-medium ${
                  sidebarOpen
                    ? 'justify-start hover:scale-105 hover:bg-blue-500/20'
                    : 'justify-center'
                }`}
              >
                <div
                  className={`flex items-center justify-center rounded-lg shadow-lg border border-gray-300 ${
                    sidebarOpen ? 'w-14 h-14 mr-3' : 'w-14 h-14'
                  }`}
                >
                  <img
                    src={item.icon}
                    alt={`${item.name} icon`}
                    className="h-8 w-8 object-contain"
                  />
                </div>
                {sidebarOpen && <span className="text-gray-700 text-xs">{item.name}</span>}
              </button>

              {/* Tooltip cuando sidebar cerrado */}
              {!sidebarOpen && (
                <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-white text-gray-800 text-xs font-medium px-2 py-1 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.name}
                </span>
              )}
            </div>
          ))}
        </nav>

        {/* User Profile */}
        <div className="mb-6 p-4 border-t border-gray-500/30 relative group">
          <div className={`flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-[#040541] font-bold text-sm">
                {user?.name?.charAt(0) || 'A'}
              </div>
              {sidebarOpen && (
                <div className="ml-3">
                  <p className="text-white text-sm font-medium truncate">{user?.name || 'Admin'}</p>
                  <p className="text-gray-200 text-xs">
                    {user?.user_type ? user.user_type.charAt(0).toUpperCase() + user.user_type.slice(1) : 'Usuario'}
                  </p>
                </div>
              )}
            </div>
            {sidebarOpen && (
              <button
                onClick={handleLogout}
                className="text-gray-200 hover:text-white transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </button>
            )}
          </div>

          {!sidebarOpen && (
            <span className="absolute left-full top-1/2 -translate-y-1/2 ml-2 bg-white text-gray-800 text-xs font-medium px-2 py-1 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
              Usuario
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-100 overflow-y-auto">
        {showHeader && (
          <header className="bg-gradient-to-r from-gray-100 via-gray-200 to-gray-300 border-b border-gray-300 shadow-sm">
            <div className="flex items-center justify-between px-8 py-6">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">{currentPageHeader.title}</h1>
                <p className="text-gray-600 text-sm mt-1">{currentPageHeader.subtitle}</p>
              </div>

              <div className="flex items-center">
                <button
                  onClick={() => navigate('/admin/dashboard')}
                  className="p-2 rounded-full hover:bg-gray-200 transition"
                >
                  <img 
                    src="/images/regresar.png" 
                    alt="Dashboard" 
                    className="h-11 w-11"
                  />
                </button>
              </div>
            </div>
          </header>
        )}

        <div className={showHeader ? 'p-8' : 'p-8'}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
