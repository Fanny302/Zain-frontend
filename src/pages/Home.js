import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { postsAPI, carouselAPI } from "../services/api"; 
import { useOutletContext, useNavigate } from "react-router-dom";
import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";

// 1. FUNCIÓN PARA CONSTRUIR URLs DE IMÁGENES
const buildImageUrl = (imagePath) => {
  if (!imagePath) return null;
  
  // Si ya es una URL completa, usarla tal como está
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  
  // Base URL del backend Laravel
  const baseUrl = 'http://127.0.0.1:8000';
  
  // Si empieza con /storage, agregar la base URL
  if (imagePath.startsWith('/storage')) {
    return `${baseUrl}${imagePath}`;
  }
  
  // Para rutas como "uploads/posts/images/..." que vienen de tu BD
  if (imagePath.startsWith('uploads/')) {
    return `${baseUrl}/storage/${imagePath}`;
  }
  
  // Si no empieza con /, agregar /storage/
  if (!imagePath.startsWith('/')) {
    return `${baseUrl}/storage/${imagePath}`;
  }
  
  // Para cualquier otra ruta que empiece con /
  return `${baseUrl}${imagePath}`;
};

const Home = () => {
  const { searchQuery } = useOutletContext();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [blogPosts, setBlogPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [carouselPosts, setCarouselPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const handleAsociacionClick = (asociacion) => {
    navigate(`/posts/asociacion/${asociacion}`);
  };

  // Logos de asociados
  const associatedLogos = [
    { name: "IYAZ", logo: "/images/iyaz.png" },
    { name: "ZAPATA", logo: "/images/zapata.png" },
    { name: "PRISMAS", logo: "/images/prismas.png" },
    { name: "AGA", logo: "/images/aga.jpeg" }
  ];

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError('');
      
      try {
        if (searchQuery && searchQuery.trim() !== "") {
          // Búsqueda - mantener funcionalidad existente
          const response = await postsAPI.search(searchQuery);
          setBlogPosts(response.data.data || []);
          setFeaturedPost(null);
          setCarouselPosts([]);
        } else {
          // Cargar posts normales
          const postsResponse = await postsAPI.getPublicPosts();
          const posts = postsResponse.data.data || postsResponse.data || [];
          
          // Buscar el post destacado
          const featured = posts.find(post => post.is_featured === true || post.is_featured === 1);
          
          if (featured) {
            setFeaturedPost(featured);
            setBlogPosts(posts.filter(post => post.id !== featured.id));
          } else {
            if (posts.length > 0) {
              setFeaturedPost(posts[0]);
              setBlogPosts(posts.slice(1));
            } else {
              setFeaturedPost(null);
              setBlogPosts([]);
            }
          }

          // Cargar posts del carrusel público
          try {
            console.log('Cargando carrusel...');
            const carouselResponse = await carouselAPI.getAll();
            console.log('Respuesta del carrusel:', carouselResponse.data);
            
            const carouselData = carouselResponse.data || [];
            
            // Filtrar y mapear los posts del carrusel
            const validCarouselPosts = carouselData
              .filter(item => item.post) // Solo items con post válido
              .sort((a, b) => a.position - b.position) // Ordenar por posición
              .map(item => item.post); // Extraer solo el post
            
            console.log('Posts del carrusel procesados:', validCarouselPosts.length);
            setCarouselPosts(validCarouselPosts);
            
          } catch (carouselError) {
            console.error('Error cargando carrusel:', {
              status: carouselError.response?.status,
              data: carouselError.response?.data,
              message: carouselError.message
            });
            
            // No romper la página si falla el carrusel
            setCarouselPosts([]);
          }
        }
        
      } catch (error) {
        console.error('Error:', error);
        if (error.response?.status === 404) {
          setBlogPosts([]);
          setError('No se encontraron publicaciones.');
        } else if (error.response?.status === 400) {
          setError('Búsqueda inválida.');
        } else {
          setError('Error al cargar las publicaciones.');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
    window.scrollTo(0, 0);
  }, [searchQuery]);

  const handleReadMore = (postId) => {
    navigate(`/post/${postId}`);
  };

  // Funciones mejoradas del carrusel
  const nextSlide = () => {
    if (carouselPosts.length === 0 || isTransitioning) return;
    
    setIsTransitioning(true);
    setCurrentSlide(prev => {

      const maxSlide = Math.max(0, carouselPosts.length - postsPerView);

       if (prev >= maxSlide) {
        // Volver al inicio
        setTimeout(() => {
          setIsTransitioning(false);
        }, 500);
        return 0;
      } else {
        setTimeout(()=> {
          setIsTransitioning(false);
        }, 500);
        return prev + 1;
      }
    });
  };

  const prevSlide = () => {
    if (carouselPosts.length === 0 || isTransitioning) return;
  
    setIsTransitioning(true);
    setCurrentSlide(prev => {
      if (prev <= 0) {
        // Ir al final
        const maxSlide = Math.max(0, carouselPosts.length - postsPerView);
        setTimeout(() => {
          setIsTransitioning(false);
        }, 500);
        return maxSlide;
      } else {
      setTimeout(() => {
        setIsTransitioning(false);
      }, 500);
      return prev - 1;
    }
  });
};

  const goToSlide = (index) => {
    if (isTransitioning) return;
    setCurrentSlide(index);
  };

  // Auto-play del carrusel
  useEffect(() => {
    if (carouselPosts.length > 1 && !searchQuery) {
      const interval = setInterval(() => {
        nextSlide();
      }, 5000); // Cambia cada 4 segundos

      return () => clearInterval(interval);
    }
  }, [carouselPosts.length, searchQuery, currentSlide]);

  // Calcular cuántos posts mostrar por vez según el tamaño de pantalla
  const getPostsPerView = () => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 640) return 1; // móvil
      if (window.innerWidth < 1024) return 2; // tablet
      return 2; // desktop
    }
    return 2;
  };

  const [postsPerView, setPostsPerView] = useState(getPostsPerView());

  useEffect(() => {
    const handleResize = () => {
      setPostsPerView(getPostsPerView());
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
  const handleScrollToSection = () => {
    if (location.state?.scrollTo && !loading) {
      const targetId = location.state.scrollTo;
      
      // Intentar scroll múltiples veces si es necesario
      let attempts = 0;
      const maxAttempts = 5;
      
      const attemptScroll = () => {
        const section = document.getElementById(targetId);
        if (section) {
          section.scrollIntoView({ behavior: 'smooth' });
          // Limpiar el estado
          navigate("/", { replace: true, state: {} });
        } else if (attempts < maxAttempts) {
          attempts++;
          setTimeout(attemptScroll, 300);
        }
      };
      
      // Pequeño delay inicial
      setTimeout(attemptScroll, 200);
    }
  };

  handleScrollToSection();
}, [location.state, loading, navigate]);



  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Cargando publicaciones...</p>
      </div>
    );
  }

  return (
    <div>
      {searchQuery ? (
        // Vista de búsqueda (mantener la funcionalidad existente)
        <>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            Resultados de búsqueda para: "{searchQuery}"
          </h2>
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <p className="text-red-600">{error}</p>
            </div>
          )}
          
          {blogPosts.length === 0 && !error ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <p className="text-gray-600 text-lg mb-4">
                No se encontraron publicaciones relacionadas con "{searchQuery}".
              </p>
              <p className="text-gray-500">
                Intenta con otros términos de búsqueda.
              </p>
            </div>
          ) : (
            <>
              <p className="text-gray-600 mb-6">
                Se encontraron {blogPosts.length} resultado(s)
              </p>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {blogPosts.map(post => (
                  <div key={post.id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border cursor-pointer"
                       onClick={() => handleReadMore(post.id)}>
                    {post.imagenes && post.imagenes.length > 0 && (
                      <img
                        src={buildImageUrl(post.imagenes[0])}  
                        alt={post.titulo}
                        className="h-40 w-full object-cover rounded-md mb-4"
                        onError={(e) => {
                          e.target.style.display = 'none';
                        }}
                      />
                    )}
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                      {post.titulo}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {post.descripcion.length > 150 
                        ? `${post.descripcion.substring(0, 150)}...` 
                        : post.descripcion
                      }
                    </p>
                    <div className="text-sm text-gray-500">
                      <p>Por: {post.autor}</p>
                      <p>Fecha: {new Date(post.fecha_publicacion).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        // Vista principal del Home
        <div>
          {/* Mensaje de bienvenida */}
          <div className="text-center py-8 mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Bienvenido al Blog de ZAIN
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Encuentra las mejores propiedades y consejos inmobiliarios en La Paz, Baja California Sur.
            </p>
          </div>
          
          {/* 2. PUBLICACIÓN DESTACADA */}
{featuredPost && (
  <div className="relative w-full rounded-2xl overflow-hidden shadow-lg mb-16">
    {/* Imagen principal */}
    {featuredPost.imagenes && featuredPost.imagenes.length > 0 ? (
      <img
        src={buildImageUrl(featuredPost.imagenes[0])}
        alt={featuredPost.titulo}
        className="w-full h-96 md:h-[500px] object-cover transform hover:scale-105 transition duration-700"
      />
    ) : (
      <div className="w-full h-96 md:h-[500px] bg-gray-200 flex items-center justify-center">
        <span className="text-gray-400 text-lg">Sin imagen</span>
      </div>
    )}

    {/* Overlay degradado */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

    {/* Contenido superpuesto */}
    <div className="absolute bottom-8 left-8 right-8 text-white">
      {/* Badge destacado */}
      {(featuredPost.is_featured === true || featuredPost.is_featured === 1) && (
        <span className="inline-block mb-3 px-3 py-1 bg-yellow-500 text-black rounded-full text-sm font-semibold">
          ⭐ DESTACADO
        </span>
      )}

      {/* Asociación */}
      {featuredPost.asociacion && (
        <span
          className={`inline-block mb-4 px-3 py-1 rounded-full text-sm font-semibold mr-2 ${
            featuredPost.asociacion.toLowerCase() === "zain"
              ? "bg-blue-600"
              : featuredPost.asociacion.toLowerCase() === "prismas"
              ? "bg-purple-600"
              : featuredPost.asociacion.toLowerCase() === "ZAPATA"
              ? "bg-green-700"
              : featuredPost.asociacion.toLowerCase() === "IYAZ"
              ? "bg-green-500"
              : "bg-gray-600"
          }`}
        >
          {featuredPost.asociacion}
        </span>
      )}

      {/* Título */}
      <h1
        className="text-3xl md:text-5xl font-bold mb-3 drop-shadow-lg"
        style={{ fontFamily: "Quattrocento, serif" }}
      >
        {featuredPost.titulo}
      </h1>

      {/* Descripción */}
      <p
        className="max-w-2xl mb-6 text-sm md:text-base text-gray-200 leading-relaxed line-clamp-3"
        style={{ fontFamily: "Montserrat, sans-serif" }}
      >
        {featuredPost.descripcion.length > 180
          ? `${featuredPost.descripcion.substring(0, 180)}...`
          : featuredPost.descripcion}
      </p>

      {/* Botón */}
      <button
        onClick={() => handleReadMore(featuredPost.id)}
        className="bg-white text-black px-6 py-3 rounded-full font-semibold hover:bg-gray-200 transition"
        style={{ fontFamily: "Montserrat, sans-serif" }}
      >
        LEER MÁS →
      </button>
    </div>
  </div>
)}


        {/* 3. CARRUSEL RESPONSIVE MEJORADO */}
{carouselPosts.length > 0 && (
  <div className="relative mb-16">
    <div className="relative py-6 md:py-16 px-3 md:px-8 rounded-2xl md:rounded-3xl overflow-hidden bg-gradient-to-br from-slate-100 via-gray-100 to-blue-100 border border-gray-200 shadow-lg">
      {/* Patrón de fondo */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Ccircle cx='7' cy='7' r='1'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          backgroundSize: '60px 60px'
        }}></div>
      </div>

      {/* Contenedor principal con diseño adaptativo */}
      <div className="flex flex-col lg:flex-row gap-6">
        
        {/* CARRUSEL PRINCIPAL - 100% móvil, 78% desktop */}
        <div className="w-full lg:flex-1 lg:max-w-[78%]">
          {/* Controles */}
<div className="flex justify-between items-center mb-4 md:mb-8 px-2 relative z-10">
  <button
    onClick={prevSlide}
    className="bg-white/90 hover:bg-white text-slate-700 p-2 md:p-3 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-50 relative z-20"
    disabled={isTransitioning}
  >
    <ChevronLeftIcon className="w-5 h-5 md:w-6 md:h-6" />
  </button>

  <div className="flex space-x-2 md:space-x-3 relative z-20">
    {carouselPosts.map((_, index) => (
      <button
        key={index}
        onClick={() => goToSlide(index)}
        className={`w-2 h-2 md:w-3 md:h-3 rounded-full transition-all ${
          currentSlide === index 
            ? 'bg-slate-600 scale-125' 
            : 'bg-slate-300 hover:bg-slate-400'
        }`}
        disabled={isTransitioning}
      />
    ))}
  </div>

  <button
    onClick={nextSlide}
    className="bg-white/90 hover:bg-white text-slate-700 p-2 md:p-3 rounded-full shadow-md hover:shadow-lg transition-all disabled:opacity-50 relative z-20"
    disabled={isTransitioning}
  >
    <ChevronRightIcon className="w-5 h-5 md:w-6 md:h-6" />
  </button>
</div>

          {/* Contenedor del carrusel */}
          <div className="overflow-hidden">
            <div 
              className="flex transition-transform duration-500 ease-in-out"
              style={{ 
                transform: `translateX(-${currentSlide * (100 / postsPerView)}%)`,
              }}
            >
              {carouselPosts.map((post, index) => {
                const imageUrl = post.imagenes && post.imagenes.length > 0 
                  ? buildImageUrl(post.imagenes[0]) 
                  : null;

                return (
                  <div 
                    key={`${post.id}-${index}`}
                    className="flex-shrink-0 px-2"
                    style={{ 
                      width: postsPerView === 1 ? '100%' : 
                             postsPerView === 2 ? '50%' : '50%'
                    }}
                  >
                    <div 
                      className="relative cursor-pointer group h-80 lg:h-[490px]"
                      onClick={() => handleReadMore(post.id)}
                    >
                      <div className="relative w-full h-full rounded-xl lg:rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all bg-white border border-gray-100 hover:shadow-blue-500/30">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={post.titulo}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              const fallback = e.target.parentElement.querySelector('.fallback-bg');
                              if (fallback) fallback.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        
                        <div 
                          className="fallback-bg w-full h-full bg-gradient-to-br from-gray-100 to-slate-200 items-center justify-center"
                          style={{ display: !imageUrl ? 'flex' : 'none' }}
                        >
                          <span className="text-gray-400 text-sm">Sin imagen</span>
                        </div>
                        
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent group-hover:from-black/60 transition-all"></div>
                        
                        <div className="absolute bottom-0 left-0 right-0 p-3 lg:p-4">
                          <div className="bg-white/95 backdrop-blur-md rounded-lg lg:rounded-xl p-3 lg:p-4 shadow-lg transform group-hover:scale-105 transition-all border border-white/50">
                            <h4 className="text-sm lg:text-base font-bold text-gray-900 mb-1 lg:mb-2 line-clamp-2 leading-tight">
                              {post.titulo}
                            </h4>
                            <p className="text-xs text-slate-600 mb-1 lg:mb-2 font-medium">
                              {new Date(post.fecha_publicacion).toLocaleDateString('es-ES', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </p>
                            <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed hidden lg:block">
                              {post.descripcion && post.descripcion.length > 50 
                                ? `${post.descripcion.substring(0, 50)}...` 
                                : post.descripcion || 'Sin descripción'
                              }
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ASOCIADOS - Abajo en móvil, lado derecho en desktop */}
        <div className="w-full lg:w-auto lg:flex-shrink-0 lg:min-w-[200px] mt-6 lg:mt-0">
          <div className="bg-white/80 backdrop-blur-md rounded-xl lg:rounded-3xl p-4 lg:p-4 shadow-xl border border-white/50 lg:min-h-[400px]">
            <div className="text-center mb-4 lg:mb-8">
              <h4 className="text-slate-800 text-base lg:text-lg font-bold mb-2">
                Conoce Más
              </h4>
              <div className="w-16 h-1 bg-gradient-to-r from-slate-300 to-slate-500 mx-auto rounded-full"></div>
            </div>
            
            {/* Grid: 2 columnas en móvil, 1 columna en desktop */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3 lg:gap-4">
              {associatedLogos.map((associate, index) => (
                <button
                  key={index}
                  onClick={() => handleAsociacionClick(associate.name)}
                  className="bg-white hover:bg-slate-50 p-4 lg:p-6 rounded-lg lg:rounded-2xl shadow-md hover:shadow-lg transition-all transform hover:scale-105 hover:-translate-y-1 border border-gray-100 group"
                >
                  <div className="w-full h-16 lg:h-20 flex items-center justify-center p-2">
                    <img
                      src={associate.logo}
                      alt={associate.name}
                      className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23e5e7eb"/><text x="32" y="32" text-anchor="middle" dy=".3em" font-family="Arial" font-size="10" fill="%236b7280">${associate.name}</text></svg>`;
                      }}
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
)}
          

          {/* LO MÁS RECIENTE - DISEÑO VERTICAL MEJORADO */}
{blogPosts.length > 0 && (
  <div className="mb-20">
    {/* Encabezado */}
    <div className="text-center mb-14">
      <h3 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">
        LO MÁS RECIENTE
      </h3>
      <p className="text-gray-500 text-base md:text-lg max-w-2xl mx-auto mb-5">
        Descubre las últimas publicaciones destacadas de ZAIN
      </p>
      <div className="w-28 h-1 bg-gradient-to-r from-blue-600 to-blue-400 mx-auto rounded-full"></div>
    </div>

    {/* Posts */}
    <div className="space-y-12">
      {blogPosts
        .filter(post => post.asociacion?.toLowerCase() === "zain")
        .slice(0, 3)
        .map((post) => (
          <div
            key={post.id}
            className="relative h-[30rem] md:h-[32rem] w-full rounded-3xl overflow-hidden shadow-2xl hover:shadow-[0_10px_45px_rgba(0,0,0,0.35)] transition-all duration-500 cursor-pointer group"
            onClick={() => handleReadMore(post.id)}
          >
            {/* Imagen */}
            {post.imagenes?.length > 0 ? (
              <img
                src={buildImageUrl(post.imagenes[0])}
                alt={post.titulo}
                className="w-full h-full object-cover transform group-hover:scale-110 group-hover:blur-[1px] transition-all duration-700"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-400 flex items-center justify-center">
                <svg
                  className="w-24 h-24 text-gray-500"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="1.5"
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </div>
            )}

            {/* Overlay degradado */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-transparent"></div>

            {/* Contenido */}
            <div className="absolute inset-0 flex items-center justify-center p-6">
              <div className="bg-white/95 backdrop-blur-lg rounded-2xl p-10 max-w-2xl w-full text-center shadow-xl opacity-90 group-hover:opacity-100 transform group-hover:-translate-y-2 transition-all duration-500">
                <h4 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
                  {post.titulo}
                </h4>
                <p className="text-gray-600 text-base md:text-lg mb-6 line-clamp-3">
                  {post.descripcion?.length > 160
                    ? `${post.descripcion.substring(0, 160)}...`
                    : post.descripcion}
                </p>
                <button
                  className="bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 text-white px-8 py-3 font-bold uppercase rounded-lg tracking-wide shadow-lg transition-transform transform hover:scale-105"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReadMore(post.id);
                  }}
                >
                  Leer más →
                </button>
              </div>
            </div>

            {/* Badge */}
            <div className="absolute top-6 left-6">
              <div className="bg-white/20 backdrop-blur-lg border border-white/40 text-white px-4 py-1.5 rounded-full shadow-lg">
                <span className="font-semibold text-sm uppercase tracking-wide">
                  ZAIN
                </span>
              </div>
            </div>

            {/* Fecha */}
            <div className="absolute top-6 right-6">
              <div className="bg-white/90 backdrop-blur-sm rounded-full px-4 py-1 shadow-md">
                <span className="text-gray-900 font-medium text-sm">
                  {new Date(post.fecha_publicacion).toLocaleDateString("es-ES", {
                    day: "2-digit",
                    month: "short",
                  })}
                </span>
              </div>
            </div>
          </div>
        ))}
    </div>
  </div>
)}

{/* ¿QUIÉNES SOMOS? */}
<div id="quienes-somos" className="mb-25">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
    {/* Imagen - Lado izquierdo */}
    <div className="relative">
      <img
        src="/images/somos.png"
        alt="ZAIN Corporativo Inmobiliario"
        className="w-full h-96 object-cover rounded-lg shadow-lg"
        onError={(e) => {
          e.target.style.display = 'none';
        }}
      />
    </div>

    {/* Contenido - Lado derecho */}
    <div>
      {/* Título con estilo */}
      <div className="mb-8">
        <div className="bg-blue-900 text-white px-6 py-3 rounded-none inline-block mb-4 relative">
          <h3 className="text-xl font-bold tracking-wide">¿QUIÉNES SOMOS?</h3>
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600"></div>
        </div>
      </div>

      {/* Descripción */}
      <div className="space-y-6" style={{ fontFamily: 'Arial, sans-serif' }}>
        <p className="text-gray-700 text-sm leading-relaxed text-justify">
          En <strong>Grupo Corporativo Inmobiliario ZAIN</strong> somos un conjunto de empresas con más de 15 años de experiencia en el sector inmobiliario y de servicios en Baja California Sur. Nuestro propósito es ser un facilitador estratégico, vinculando inversionistas, desarrolladores y propietarios para estructurar, diseñar y comercializar proyectos que generen valor económico, social y ambiental.
        </p>
        
        <p className="text-gray-700 text-sm leading-relaxed text-justify">
          Nos diferenciamos por la sinergia de nuestras marcas, la capacitación constante de nuestro equipo y un enfoque sostenible que nos posiciona como aliados de confianza para construir no solo proyectos, sino futuro y patrimonio para nuestros clientes.
        </p>
      </div>
    </div>
  </div>
</div>


{/* HISTORIA */}
<div className="my-16 mb-25">
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
    {/* Contenido - Lado izquierdo */}
    <div>
      {/* Título con estilo */}
      <div className="mb-8">
        <div className="bg-white text-gray-900 px-6 py-3 rounded-none inline-block mb-4 relative border-b-4 border-black">
          <h3 className="text-xl font-bold tracking-wide">HISTORIA</h3>
        </div>
      </div>

      {/* Descripción */}
      <div className="mb-8" style={{ fontFamily: 'Arial, sans-serif' }}>
        <p className="text-gray-700 text-sm leading-relaxed text-justify">
          <strong>Grupo Corporativo Inmobiliario ZAIN</strong> surge en 2010 en Cabo San Lucas con la creación de <strong>Inmobiliaria y Administración Zapata S.A. de C.V.</strong>, empresa dedicada a la venta de terrenos y proyectos de lotificación. Desde sus inicios, la filosofía fue clara: acompañar y asesorar a cada cliente en el logro de su meta más importante, la creación de su patrimonio.
        </p>
        <p className="text-gray-700 text-sm leading-relaxed text-justify mt-4">
          Con el paso del tiempo, la empresa consolidó más de 10 proyectos exitosos en Baja California Sur y expandió su presencia con sucursales estratégicamente ubicadas. Esta trayectoria marcó el inicio de una visión más amplia: integrar bajo un mismo grupo diversas marcas especializadas para brindar un servicio integral y de alto valor.
        </p>
      </div>

      {/* Iconos con valores */}
      <div className="grid grid-cols-3 gap-6">
        <div className="text-center">
          <div className="w-16 h-16 bg-white border-2 border-gray-300 rounded-none flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
            </svg>
          </div>
          <p className="text-xs text-gray-600 font-medium">Transparencia</p>
        </div>

        <div className="text-center">
          <div className="w-16 h-16 bg-white border-2 border-gray-300 rounded-none flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </div>
          <p className="text-xs text-gray-600 font-medium">Innovación</p>
        </div>

        <div className="text-center">
          <div className="w-16 h-16 bg-white border-2 border-gray-300 rounded-none flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 24 24">
              <path d="M16 6l2.29 2.29-4.88 4.88-4-4L2 16.59 3.41 18l6-6 4 4 6.3-6.29L22 12V6z"/>
            </svg>
          </div>
          <p className="text-xs text-gray-600 font-medium">Crecimiento</p>
        </div>
      </div>
    </div>

    {/* Imagen - Lado derecho */}
    <div className="relative">
      <img
        src="/images/historia.png"
        alt="Historia ZAIN"
        className="w-full h-96 object-cover rounded-lg shadow-lg"
        onError={(e) => {
          e.target.style.display = 'none';
        }}
      />
    </div>
  </div>
</div>

{/* SERVICIOS */}
<div id="servicios" className="mb-20">
  <style jsx>{`
    .service-card {
      position: relative;
      overflow: hidden;
      cursor: pointer;
      transition: color 0.3s 0.1s ease-out;
    }

    .service-card::before {
      position: absolute;
      top: 50%;
      left: 50%;
      margin: auto;
      content: '';
      border-radius: 50%;
      display: block;
      width: 80em;
      height: 80em;
      transform: translate(-50%, -50%);
      transition: box-shadow 0.5s ease-out;
      z-index: 0;
    }

    .service-card:hover::before {
      box-shadow: inset 0 0 0 40em rgba(59, 130, 246, 0.08);
    }

    .service-content {
      position: relative;
      z-index: 1;
    }
  `}</style>

  <div className="text-center mb-12">
    <div className="bg-blue-900 text-white px-6 py-3 inline-block relative">
      <h3 className="text-xl font-bold tracking-wide">SERVICIOS</h3>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600"></div>
    </div>
  </div>

  <div className="max-w-6xl mx-auto space-y-8">
    {/* Servicio 1 - Icono Izquierda */}
    <div className="service-card flex flex-col md:flex-row items-center gap-6 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="service-content w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md">
        <img
          src="/images/inversion.png"
          alt="Inversión Inmobiliaria"
          className="w-12 h-12 object-contain"
        />
      </div>
      <div className="service-content flex-1 text-center md:text-left">
        <h4 className="text-xl font-bold text-gray-900 mb-3">Inversión Inmobiliaria</h4>
        <p className="text-gray-600 leading-relaxed">
          Realizamos análisis de oportunidades de inversión para identificar proyectos con alto potencial,
          estructuración financiera adecuada y acompañamos la gestión de riesgos
          para garantizar un retorno sólido y sostenible a nuestros clientes.
        </p>
      </div>
    </div>

    {/* Servicio 2 - Icono Derecha */}
    <div className="service-card flex flex-col md:flex-row-reverse items-center gap-6 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="service-content w-20 h-20 bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md">
        <img
          src="/images/comercializacion.png"
          alt="Comercialización"
          className="w-12 h-12 object-contain"
        />
      </div>
      <div className="service-content flex-1 text-center md:text-right">
        <h4 className="text-xl font-bold text-gray-900 mb-3">Comercialización</h4>
        <p className="text-gray-600 leading-relaxed">
          Diseñamos estrategias de venta y marketing que posicionan cada proyecto en el mercado adecuado.
          Nos encargamos de la administración integral de propiedades y proyectos,
          ofreciendo soluciones que fortalecen la rentabilidad y la visibilidad de cada desarrollo inmobiliario.
        </p>
      </div>
    </div>

    {/* Servicio 3 - Icono Izquierda */}
    <div className="service-card flex flex-col md:flex-row items-center gap-6 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="service-content w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md">
        <img
          src="/images/tecnica.png"
          alt="Consultoría Técnica y Legal"
          className="w-12 h-12 object-contain"
        />
      </div>
      <div className="service-content flex-1 text-center md:text-left">
        <h4 className="text-xl font-bold text-gray-900 mb-3">Consultoría Técnica & Legal</h4>
        <p className="text-gray-600 leading-relaxed">
          Ofrecemos acompañamiento en procesos legales y técnicos: licencias, normativas y permisos.
          Además brindamos asesoría personalizada para desarrolladores e inversionistas,
          asegurando que cada proyecto cumpla con la legislación vigente y avance sin contratiempos.
        </p>
      </div>
    </div>

    {/* Servicio 4 - Icono Derecha */}
    <div className="service-card flex flex-col md:flex-row-reverse items-center gap-6 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="service-content w-20 h-20 bg-gradient-to-br from-orange-100 to-orange-200 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md">
        <img
          src="/images/estrategia.png"
          alt="Vinculación Estratégica"
          className="w-12 h-12 object-contain"
        />
      </div>
      <div className="service-content flex-1 text-center md:text-right">
        <h4 className="text-xl font-bold text-gray-900 mb-3">Vinculación Estratégica</h4>
        <p className="text-gray-600 leading-relaxed">
          Actuamos como puente entre inversionistas, entidades financieras, proveedores y clientes.
          Gestionamos alianzas estratégicas y vínculos comerciales que generan valor agregado
          y permiten que los proyectos inmobiliarios alcancen un mayor impacto y sostenibilidad.
        </p>
      </div>
    </div>

    {/* Servicio 5 - Icono Izquierda */}
    <div className="service-card flex flex-col md:flex-row items-center gap-6 bg-white shadow-lg rounded-xl p-6 hover:shadow-xl transition-shadow border border-gray-100">
      <div className="service-content w-20 h-20 bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center rounded-2xl flex-shrink-0 shadow-md">
        <img
          src="/images/capacitacion.png"
          alt="Capacitaciones"
          className="w-12 h-12 object-contain"
        />
      </div>
      <div className="service-content flex-1 text-center md:text-left">
        <h4 className="text-xl font-bold text-gray-900 mb-3">Capacitaciones</h4>
        <p className="text-gray-600 leading-relaxed">
          Ofrecemos talleres especializados para el sector inmobiliario, incluyendo habilidades de comunicación, 
          técnicas de ventas, estructuración de proyectos y desarrollo profesional. Nuestro objetivo es capacitar 
          a equipos y clientes para que tomen decisiones informadas y eficaces, potenciando el éxito de cada proyecto.
        </p>
      </div>
    </div>
  </div>
</div>


{/* 4. PUBLICACIONES RECIENTES - MODIFICADA */}
{blogPosts.length > 3 && (
  <div>
    <h3 className="text-2xl font-bold text-gray-900 mb-6">
      Publicaciones Recientes
    </h3>
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {blogPosts.slice(3, 9).map(post => (
        <div key={post.id} 
             className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border"
             onClick={() => handleReadMore(post.id)}>
          {post.imagenes && post.imagenes.length > 0 && (
            <img
              src={buildImageUrl(post.imagenes[0])}  
              alt={post.titulo}
              className="h-40 w-full object-cover rounded-md mb-4"
              onError={(e) => {
                console.error('Error cargando imagen en publicaciones recientes:', buildImageUrl(post.imagenes[0]));
                e.target.style.display = 'none';
              }}
            />
          )}

          {/* Badge de asociación */}
          <div className="mb-2">
            <span
  className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
    post.asociacion?.toLowerCase() === "zain"
      ? "bg-blue-100 text-blue-800"
      : post.asociacion?.toLowerCase() === "prismas"
      ? "bg-purple-100 text-purple-800"
      : post.asociacion?.toLowerCase() === "zapata"
      ? "bg-green-200 text-green-900" // verde oscuro
      : post.asociacion?.toLowerCase() === "iyaz"
      ? "bg-green-100 text-green-700" // verde claro
      : "bg-gray-100 text-gray-800"
  }`}
>
  {post.asociacion || "Sin asociación"}
</span>
          </div>

          <h4 className="text-xl font-semibold text-gray-900 mb-2">
            {post.titulo}
          </h4>
          <p className="text-gray-600 mb-4">
            {post.descripcion.length > 100 
              ? `${post.descripcion.substring(0, 100)}...` 
              : post.descripcion
            }
          </p>
          <div className="text-sm text-gray-500">
            <p>Fecha: {new Date(post.fecha_publicacion).toLocaleDateString()}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

          {/* Mensaje si no hay posts */}
          {!featuredPost && blogPosts.length === 0 && carouselPosts.length === 0 && !error && (
            <div className="text-center py-16">
              <p className="text-gray-600 text-lg">No hay publicaciones disponibles.</p>
            </div>
          )}
          
          {/* Mostrar errores si los hay */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <p className="text-red-600">{error}</p>
            </div>
            )}
        </div>
      )}
    </div>
  );
};

export default Home;