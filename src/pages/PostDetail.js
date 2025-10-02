import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowLeft, Calendar, Tag } from 'lucide-react';
import { postsAPI } from "../services/api";

const PostDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentPostsLoading, setRecentPostsLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);

  // Función para construir URLs de imágenes (igual que en Home.js)
  const buildImageUrl = (imagePath) => {
    if (!imagePath) return null;
    
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    
    const baseUrl = 'http://127.0.0.1:8000';
    
    if (imagePath.startsWith('/storage')) {
      return `${baseUrl}${imagePath}`;
    }
    
    if (imagePath.startsWith('uploads/')) {
      return `${baseUrl}/storage/${imagePath}`;
    }
    
    if (!imagePath.startsWith('/')) {
      return `${baseUrl}/storage/${imagePath}`;
    }
    
    return `${baseUrl}${imagePath}`;
  };

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      setError('');
      
      try {
        const response = await postsAPI.getPost(id);
        setPost(response.data.data || response.data);
        console.log("Post cargado:", response.data);
      } catch (error) {
        console.error("Error al cargar el post:", error);
        setError('Error al cargar la publicación.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
    window.scrollTo(0, 0);
  }, [id]);

  // Cargar posts recientes cuando se carga el post principal
  useEffect(() => {
    const fetchRecentPosts = async () => {
      if (!post) return;
      
      setRecentPostsLoading(true);
      try {
        const response = await postsAPI.getPublicPosts();
        const posts = response.data.data || response.data || [];
        
        // Filtrar el post actual y tomar los 6 más recientes
        const filteredPosts = posts
          .filter(p => p.id !== parseInt(id))
          .slice(0, 6);
        
        setRecentPosts(filteredPosts);
      } catch (error) {
        console.error("Error al cargar posts recientes:", error);
        // No mostrar error para posts recientes, solo fallar silenciosamente
      } finally {
        setRecentPostsLoading(false);
      }
    };

    fetchRecentPosts();
  }, [post, id]);

  // Combinar imágenes y videos en un solo array de medios
  const getMediaItems = () => {
    if (!post) return [];
    
    const media = [];
    
    // Agregar imágenes
    if (post.imagenes && post.imagenes.length > 0) {
      post.imagenes.forEach(imagen => {
        media.push({ type: 'image', src: imagen, alt: post.titulo });
      });
    }
    
    // Agregar videos
    if (post.videos && post.videos.length > 0) {
      post.videos.forEach(video => {
        media.push({ type: 'video', src: video });
      });
    }
    
    return media;
  };

  const mediaItems = getMediaItems();

  const nextMedia = () => {
    setCurrentMediaIndex((prevIndex) => 
      prevIndex === mediaItems.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevMedia = () => {
    setCurrentMediaIndex((prevIndex) => 
      prevIndex === 0 ? mediaItems.length - 1 : prevIndex - 1
    );
  };

  const goBack = () => {
    navigate(-1);
  };

  const handleReadMore = (postId) => {
    navigate(`/post/${postId}`);
  };

  // Función para procesar y mantener el formato de la descripción
  const formatDescription = (text) => {
    if (!text) return [];
    
    // Dividir por saltos de línea dobles para párrafos
    const paragraphs = text.split('\n\n');
    
    return paragraphs.map((paragraph, index) => {
      // Mantener saltos de línea simples dentro del párrafo
      const lines = paragraph.split('\n');
      return (
        <div key={index} className="mb-6">
          {lines.map((line, lineIndex) => (
            <p 
              key={lineIndex} 
              className="text-gray-700 leading-relaxed text-justify mb-2"
              style={{fontFamily: 'Montserrat, sans-serif'}}
            >
              {line}
            </p>
          ))}
        </div>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-md mx-4">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-6"></div>
          <p className="text-gray-700 text-lg font-medium" style={{fontFamily: 'Montserrat, sans-serif'}}>
            Cargando publicación...
          </p>
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center bg-white p-12 rounded-2xl shadow-xl max-w-md mx-4">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.924-.833-2.598 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <p className="text-red-600 text-xl mb-8 font-semibold" style={{fontFamily: 'Montserrat, sans-serif'}}>
            {error || 'Publicación no encontrada'}
          </p>
          <button
            onClick={goBack}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            style={{fontFamily: 'Montserrat, sans-serif'}}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Importar fuentes */}
      <link href="https://fonts.googleapis.com/css2?family=Alatsi&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
      
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Header con botón de regresar */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <button
              onClick={goBack}
              className="flex items-center text-blue-600 hover:text-blue-700 transition-all duration-200 group bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg"
              style={{fontFamily: 'Montserrat, sans-serif'}}
            >
              <ArrowLeft className="h-5 w-5 mr-2 transform group-hover:-translate-x-1 transition-transform duration-200" />
              <span className="font-semibold">Volver</span>
            </button>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          
          {/* Título principal - Estilo minimalista elegante */}
          <div className="mb-8">
            <div className="bg-white rounded-xl shadow-lg border-l-8 border-blue-600 p-8">
              <h1 
                className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-800 uppercase tracking-wide"
                style={{fontFamily: 'Alatsi, sans-serif'}}
              >
                {post.titulo}
              </h1>
            </div>
          </div>

          {/* Layout principal */}
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-200 mb-16">
            <div className="lg:flex">
              
              {/* Panel izquierdo - Media */}
              <div className="lg:w-3/5">
                {mediaItems.length > 0 ? (
                  <div className="relative bg-gray-900">
                    <div className="min-h-[400px] lg:min-h-[600px] flex items-center justify-center">
                      {mediaItems[currentMediaIndex].type === 'image' ? (
                        <img
                          src={mediaItems[currentMediaIndex].src}
                          alt={mediaItems[currentMediaIndex].alt}
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                          style={{ maxHeight: '600px' }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <video
                          src={mediaItems[currentMediaIndex].src}
                          controls
                          className="max-w-full max-h-full w-auto h-auto object-contain"
                          style={{ maxHeight: '600px' }}
                        >
                          Tu navegador no soporta videos.
                        </video>
                      )}
                      
                      {/* Flechas de navegación */}
                      {mediaItems.length > 1 && (
                        <>
                          <button
                            onClick={prevMedia}
                            className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all duration-200 shadow-lg hover:scale-110"
                            aria-label="Anterior"
                          >
                            <ChevronLeft className="h-6 w-6" />
                          </button>
                          
                          <button
                            onClick={nextMedia}
                            className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-60 hover:bg-opacity-80 text-white p-3 rounded-full transition-all duration-200 shadow-lg hover:scale-110"
                            aria-label="Siguiente"
                          >
                            <ChevronRight className="h-6 w-6" />
                          </button>
                        </>
                      )}
                      
                      {/* Indicadores de posición */}
                      {mediaItems.length > 1 && (
                        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-2">
                          {mediaItems.map((_, index) => (
                            <button
                              key={index}
                              onClick={() => setCurrentMediaIndex(index)}
                              className={`w-3 h-3 rounded-full transition-all duration-200 ${
                                index === currentMediaIndex
                                  ? 'bg-white shadow-lg'
                                  : 'bg-white bg-opacity-50 hover:bg-opacity-75 hover:scale-110'
                              }`}
                              aria-label={`Ir al medio ${index + 1}`}
                            />
                          ))}
                        </div>
                      )}

                      {/* Contador de medios */}
                      {mediaItems.length > 1 && (
                        <div className="absolute top-6 right-6 bg-black bg-opacity-60 text-white px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-sm">
                          {currentMediaIndex + 1} / {mediaItems.length}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="min-h-[400px] lg:min-h-[600px] bg-gray-100 flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="w-24 h-24 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-12 h-12 text-gray-500" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <span className="text-gray-500 text-lg font-medium" style={{fontFamily: 'Montserrat, sans-serif'}}>
                        Sin contenido multimedia disponible
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Panel derecho - Contenido */}
              <div className="lg:w-2/5 flex flex-col">
                
                {/* Información superior */}
                <div className="p-8 border-b border-gray-100 bg-gray-50">
                  <div className="flex items-center text-gray-600 mb-4">
                    <Calendar className="h-5 w-5 mr-3 text-blue-600" />
                    <p className="text-sm font-medium" style={{fontFamily: 'Montserrat, sans-serif'}}>
                      Publicado el {' '}
                      <span className="text-gray-800 font-semibold">
                        {new Date(post.fecha_publicacion).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </p>
                  </div>
                  
                  {post.categoria && (
                    <div className="flex items-center">
                      <Tag className="h-4 w-4 mr-2 text-blue-600" />
                      <span className="inline-block bg-blue-100 text-blue-800 text-sm font-semibold px-4 py-2 rounded-full">
                        {post.categoria}
                      </span>
                    </div>
                  )}
                </div>

                {/* Descripción */}
                <div className="flex-1 p-8 overflow-y-auto">
                  <h2 
                    className="text-xl font-bold text-gray-800 mb-6 border-b-2 border-blue-600 pb-2 inline-block"
                    style={{fontFamily: 'Montserrat, sans-serif'}}
                  >
                    Descripción
                  </h2>
                  <div className="prose max-w-none">
                    {formatDescription(post.descripcion)}
                  </div>
                </div>

                {/* Tags */}
                {post.tags && post.tags.length > 0 && (
                  <div className="p-8 pt-0">
                    <h3 
                      className="text-lg font-bold text-gray-800 mb-4 flex items-center"
                      style={{fontFamily: 'Montserrat, sans-serif'}}
                    >
                      <Tag className="h-5 w-5 mr-2 text-blue-600" />
                      Etiquetas
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {post.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-block bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm px-4 py-2 rounded-full font-medium transition-colors duration-200 border border-gray-200"
                          style={{fontFamily: 'Montserrat, sans-serif'}}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* PUBLICACIONES RECIENTES */}
          {recentPosts.length > 0 && (
            <div className="mb-20">
              <h3 
                className="text-2xl font-bold text-gray-900 mb-6"
                style={{fontFamily: 'Montserrat, sans-serif'}}
              >
                Publicaciones Recientes
              </h3>
              
              {recentPostsLoading ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[...Array(6)].map((_, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                      <div className="h-40 bg-gray-300 rounded-md mb-4"></div>
                      <div className="h-4 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 bg-gray-300 rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {recentPosts.map(recentPost => (
                    <div 
                      key={recentPost.id} 
                      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border transform hover:-translate-y-1 hover:scale-105 duration-300"
                      onClick={() => handleReadMore(recentPost.id)}
                    >
                      {recentPost.imagenes && recentPost.imagenes.length > 0 && (
                        <img
                          src={buildImageUrl(recentPost.imagenes[0])}  
                          alt={recentPost.titulo}
                          className="h-40 w-full object-cover rounded-md mb-4"
                          onError={(e) => {
                            console.error('Error cargando imagen en publicaciones recientes:', buildImageUrl(recentPost.imagenes[0]));
                            e.target.style.display = 'none';
                          }}
                        />
                      )}

                      {/* Badge de asociación */}
                      <div className="mb-2">
                        <span
                          className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                            recentPost.asociacion?.toLowerCase() === "zain"
                              ? "bg-blue-100 text-blue-800"
                              : recentPost.asociacion?.toLowerCase() === "prismas"
                              ? "bg-purple-100 text-purple-800"
                              : recentPost.asociacion?.toLowerCase() === "zapata"
                              ? "bg-green-200 text-green-900"
                              : recentPost.asociacion?.toLowerCase() === "iyaz"
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {recentPost.asociacion || "Sin asociación"}
                        </span>
                      </div>

                      <h4 
                        className="text-xl font-semibold text-gray-900 mb-2"
                        style={{fontFamily: 'Montserrat, sans-serif'}}
                      >
                        {recentPost.titulo}
                      </h4>
                      <p 
                        className="text-gray-600 mb-4"
                        style={{fontFamily: 'Montserrat, sans-serif'}}
                      >
                        {recentPost.descripcion.length > 100 
                          ? `${recentPost.descripcion.substring(0, 100)}...` 
                          : recentPost.descripcion
                        }
                      </p>
                      <div className="text-sm text-gray-500">
                        <p style={{fontFamily: 'Montserrat, sans-serif'}}>
                          Fecha: {new Date(recentPost.fecha_publicacion).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default PostDetail;