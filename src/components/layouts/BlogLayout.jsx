import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Phone, MapPin, Clock, Mail, Menu, X } from 'lucide-react';

const BlogLayout = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCopyMessage, setShowCopyMessage] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  
  // Función para hacer scroll a una sección por id
  const scrollToSection = (id) => {
    setIsMenuOpen(false); // Cerrar menú al hacer clic
    if (location.pathname === "/"){
      const section = document.getElementById(id);
      if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate("/", {state: {scrollTo: id}});
    }
  };

  // Función para actualizar búsqueda en tiempo real
  const handleSearch = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    navigate(`/?search=${encodeURIComponent(value)}`);
  };

  // Nueva función para el logo
  const goToHome = () => {
    setSearchQuery(''); // Limpiar búsqueda
    setIsMenuOpen(false); // Cerrar menú

    if (location.pathname === "/") {
      // Si ya está en Home.js, solo hacer scroll arriba
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      // Si está en otra página, navegar a Home.js
      navigate('/');
    }
  };

  // Función para copiar número
  const copyPhoneNumber = async () => {
    const phoneNumber = "+52 612 129 6565";
    try {
      await navigator.clipboard.writeText(phoneNumber);
      setShowCopyMessage(true);
      setTimeout(() => setShowCopyMessage(false), 3000);
    } catch (err) {
      console.error('Error al copiar:', err);
    }
  };

  // Función para WhatsApp
  const openWhatsApp = () => {
    const phoneNumber = "526241093400"; 
    const message = "Hola, me interesa obtener más información sobre sus servicios.";
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b fixed top-0 left-0 w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <button onClick={goToHome} className="focus:outline-none">
                <img 
                  src="/images/Logo-azul.png" 
                  alt="ZAIN Corporativo Inmobiliario" 
                  className="h-12 w-auto cursor-pointer hover:opacity-80 transition-opacity"
                />
              </button>
            </div>

            {/* Navigation - Desktop */}
            <nav className="hidden md:flex items-center space-x-6">
              <button 
                onClick={() => scrollToSection('quienes-somos')} 
                className="nav-animated-btn"
              >
                Conócenos
              </button>
              <button 
                onClick={() => scrollToSection('servicios')} 
                className="nav-animated-btn"
              >
                Servicios
              </button>
              <button 
                onClick={() => document.getElementById('footer').scrollIntoView({ behavior: 'smooth' })}
                className="nav-animated-btn"
              >
                Contáctanos
              </button>
            </nav>

            {/* Search and Call Button - Desktop */}
            <div className="hidden md:flex items-center space-x-4">
              {/* Search Input */}
              <div className="flex items-center">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchQuery}
                    onChange={handleSearch}
                    className="pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
                  />
                  <button
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <Search className="h-5 w-5" />
                  </button>
                </div>
              </div>

              {/* Call Button */}
              <button
                onClick={copyPhoneNumber}
                className="bg-white border border-gray-500 text-gray-900 px-6 py-2 rounded-md hover:bg-gray-200 font-medium transition-colors"
              >
                LLÁMANOS
              </button>
            </div>

            {/* Mobile - Search and Hamburger */}
            <div className="flex md:hidden items-center space-x-3">
              {/* Search Input Mobile */}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="pl-3 pr-10 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent w-40"
                />
                <button
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <Search className="h-5 w-5" />
                </button>
              </div>

              {/* Hamburger Button */}
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 text-gray-600 hover:text-gray-900 focus:outline-none"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t shadow-lg">
            <nav className="px-4 py-4 space-y-3">
              <button 
                onClick={() => scrollToSection('quienes-somos')} 
                className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 rounded-md font-medium transition-colors"
              >
                Conócenos
              </button>
              <button 
                onClick={() => scrollToSection('servicios')} 
                className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 rounded-md font-medium transition-colors"
              >
                Servicios
              </button>
              <button 
                onClick={() => {
                  setIsMenuOpen(false);
                  document.getElementById('footer').scrollIntoView({ behavior: 'smooth' });
                }}
                className="block w-full text-left px-4 py-3 text-gray-800 hover:bg-gray-100 rounded-md font-medium transition-colors"
              >
                Contáctanos
              </button>
              <button
                onClick={() => {
                  setIsMenuOpen(false);
                  copyPhoneNumber();
                }}
                className="block w-full bg-white border border-gray-500 text-gray-900 px-4 py-3 rounded-md hover:bg-gray-200 font-medium transition-colors"
              >
                LLÁMANOS
              </button>
            </nav>
          </div>
        )}

        {showCopyMessage && (
          <div className="fixed top-20 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50 animate-fade-in">
            Número de teléfono copiado en papelera
          </div>
        )}
      </header>

      {/* CSS personalizado */}
      <style jsx>{`
        .nav-animated-btn {
          position: relative;
          background: #f3f4f6;
          color: #1f2937;
          padding: 0.5rem 1.5rem;
          border-radius: 0.5rem;
          font-weight: 500;
          border: 1px solid #d1d5db;
          overflow: hidden;
          z-index: 0;
          transition: color 0.3s ease;
        }

        .nav-animated-btn::before {
          content: "";
          position: absolute;
          top: 50%;
          left: 50%;
          width: 20em;
          height: 20em;
          border-radius: 50%;
          background: #1f2937;
          transform: translate(-50%, -50%) scale(0);
          transition: transform 0.5s ease;
          z-index: -1;
        }

        .nav-animated-btn:hover {
          color: #fff;
          border-color: #1f2937;
        }

        .nav-animated-btn:hover::before {
          transform: translate(-50%, -50%) scale(1);
        }
      `}</style>

      {/* Contenido de Home u otras páginas */}
      <main className="max-w-8xl mx-auto px-6 sm:px-8 lg:px-8 py-9 pt-20">
        <Outlet context={{ searchQuery }} />
      </main>

      {/* Footer */}
      <footer id="footer" className="bg-gradient-to-b from-gray-100 to-gray-200 border-t-4 border-blue-600 mt-16 shadow-lg w-full">
        <div className="w-full px-4 sm:px-6 lg:px-8 py-12">
          {/* Building Image with Text Overlay */}
          <div className="relative w-full mb-8">
            <div className="w-full h-80 overflow-hidden rounded-2xl shadow-2xl">
              <img 
                src="/images/edificio.jpeg" 
                alt="Edificio ZAIN" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="text-center text-white px-4">
                  <h2 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">
                    ¿TIENES DUDAS O COMENTARIO?
                  </h2>
                  <h3 className="text-3xl md:text-4xl font-bold mb-4">
                    ¡CONTÁCTANOS!
                  </h3>
                  <p className="text-xl md:text-2xl">
                    Estamos para ayudarte en todo momento.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="w-full bg-white/95 backdrop-blur-sm border-4 border-blue-600 rounded-2xl p-6 shadow-2xl" style={{backgroundColor: '#040441'}}>
          <div className="flex justify-center mb-6">
              <button onClick={goToHome} className="focus:outline-none">
                <img 
                  src="/images/Logo-blanco.png" 
                  alt="ZAIN" 
                  className="h-16 w-auto drop-shadow-lg cursor-pointer hover:opacity-80 transition-opacity filter brightness-125"
                />
              </button>
            </div>
  
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Dirección */}
          <div className="text-center space-y-3">
            <a 
              href="https://maps.app.goo.gl/depmiHxyLEUsetHX7" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-sky-400 hover:bg-sky-500 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-300 shadow-lg"
            >
            <MapPin className="h-7 w-7 text-white" />
            </a>
              <h4 className="text-lg font-bold text-white">Dirección</h4>
              <p className="text-gray-200 leading-relaxed">
                Carretera a Todos Santos, entre Cerro Colorado y Cerro Picacho,<br />
                Colonia Brisas del Pacifico 23080 <br />
                Cabo San Lucas, Mexico
              </p>
          </div>

          {/* Horario */}
          <div className="text-center space-y-3">
          <div className="bg-emerald-400 hover:bg-emerald-500 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-300 shadow-lg">
            <Clock className="h-7 w-7 text-white" />
          </div>
            <h4 className="text-lg font-bold text-white">Horario de atención</h4>
          <div className="text-gray-200 leading-relaxed">
            <p className="mb-2">
              <span className="font-semibold text-white">Lunes – Martes</span><br />
              9:00 – 5:00
            </p>
            <p>
              <span className="font-semibold text-white">Sábado</span><br />
                9:00 – 2:00
            </p>
          </div>
        </div>

          {/* Contacto */}
    <div className="text-center space-y-3">
      <div className="bg-violet-400 hover:bg-violet-500 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 transition-all duration-300 shadow-lg">
        <Mail className="h-7 w-7 text-white" />
      </div>
      <h4 className="text-lg font-bold text-white">Contacto</h4>
      <div className="text-gray-200 space-y-2">
        <p className="hover:text-white transition-colors cursor-pointer">zaincorporativoinmobiliario@gmail.com</p>
        <p className="hover:text-white transition-colors cursor-pointer">+52 624 109 3400</p>
      </div>
      
      {/* Social Media Icons */}
      <div className="flex justify-center space-x-4 mt-4">
       <a 
        href="https://www.instagram.com/corporativoinmobiliariozain?igsh=MXdrOG1xcm84b2w2MA==" 
        target="_blank" 
        rel="noopener noreferrer"
        className="transform hover:scale-110 transition-transform duration-200"
        >
          <img 
            src="/images/instagram.png" 
            alt="Instagram" 
            className="h-10 w-10 rounded-lg shadow-lg hover:shadow-xl"
          />
        </a>
        <a
        href="https://www.facebook.com/share/15y3RsJ8JB/" 
        target="_blank" 
        rel="noopener noreferrer"
        className="transform hover:scale-110 transition-transform duration-200" 
        >
          <img 
            src="/images/facebook.png" 
            alt="Facebook" 
            className="h-10 w-10 rounded-lg shadow-lg hover:shadow-xl"
          />
        </a>
      </div>
      
      {/* WhatsApp Button */}
      <button
        onClick={openWhatsApp}
        className="bg-white/20 hover:bg-white/30 text-white px-6 py-2 rounded-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 mt-4 border border-white/40 backdrop-blur-sm"
      >
        CONTÁCTANOS
      </button>
    </div>
  </div>
</div>
        </div>
      </footer>
    </div>
  );
};

export default BlogLayout;