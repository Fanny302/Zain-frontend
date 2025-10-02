import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { postsAPI } from "../services/api";

const associatedLogos = [
  { name: "iyaz", logo: "/images/iyaz.png" },
  { name: "zapata", logo: "/images/zapata.png" },
  { name: "prismas", logo: "/images/prismas.png" },
  { name: "aga", logo: "/images/aga.jpeg" },
];

const buildImageUrl = (imagePath) => {
  const baseUrl = "http://127.0.0.1:8000";
  if (!imagePath) return null;
  if (imagePath.startsWith("http")) return imagePath;
  if (imagePath.startsWith("uploads/")) return `${baseUrl}/storage/${imagePath}`;
  return `${baseUrl}${imagePath}`;
};

const PostAsociados = ({ asociacion: propAsociacion }) => {
  const { asociacion: paramAsociacion } = useParams();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const asociacion = paramAsociacion || propAsociacion;

  const asociacionDisplayNames = {
    zain: "ZAIN",
    zapata: "ZAPATA",
    iyaz: "IYAZ",
    aga: "AGA",
    prismas: "PRISMA",
  };

  useEffect(() => {
    const fetchPosts = async () => {
      if (!asociacion) {
        setError("No se especificó una asociación válida");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const response = await postsAPI.getByAsociacion(asociacion);
        setPosts(response.data.data || []);
      } catch (error) {
        console.error("Error al cargar posts de asociación:", error);
        setError("Error al cargar las publicaciones");
        setPosts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [asociacion]);

  const handleReadMore = (postId) => {
    navigate(`/post/${postId}`);
  };

  const handleBackToHome = () => {
    navigate("/");
  };

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [asociacion]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando publicaciones...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white border border-red-200 rounded-xl shadow-lg p-6 max-w-md w-full text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={handleBackToHome}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-10">
        {/* Barra superior con botón y logo - RESPONSIVE */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
          {/* Botón volver */}
          <button
            onClick={handleBackToHome}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 transition-colors bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg w-full md:w-auto justify-center md:justify-start"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Volver
          </button>

          {/* Logo de la asociación */}
          <div className="flex items-center w-full md:w-auto justify-center">
            {associatedLogos
              .filter((logo) => logo.name.toLowerCase() === asociacion?.toLowerCase())
              .map((logo, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl shadow-md px-6 md:px-8 py-4 border border-gray-200 w-full md:min-w-[200px] max-w-[280px]"
                >
                  <div className="flex items-center justify-center">
                    <img
                      src={logo.logo}
                      alt={asociacionDisplayNames[logo.name.toLowerCase()] || logo.name}
                      className="h-12 md:h-16 w-auto max-w-[180px] object-contain"
                      onError={(e) => {
                        e.target.src = `data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="%23e5e7eb"/><text x="32" y="32" text-anchor="middle" dy=".3em" font-family="Arial" font-size="10" fill="%236b7280">${logo.name}</text></svg>`;
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Título centrado */}
        <div className="text-center">
          <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900 mb-4">
            Publicaciones de {asociacionDisplayNames[asociacion?.toLowerCase()] || asociacion}
          </h1>

          {posts.length > 0 && (
            <p className="text-sm md:text-lg text-gray-600 bg-blue-50 inline-block px-4 md:px-6 py-2 rounded-full">
              {posts.length} publicación{posts.length !== 1 ? "es" : ""} encontrada
              {posts.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>
      </div>

      {/* Posts */}
      <div className="max-w-7xl mx-auto">
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <div className="bg-white rounded-xl shadow-md p-10 max-w-md mx-auto">
              <p className="text-gray-600 mb-4">
                No hay publicaciones disponibles para{" "}
                {asociacionDisplayNames[asociacion?.toLowerCase()] || asociacion}.
              </p>
              <button
                onClick={handleBackToHome}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Explorar todas las publicaciones
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {posts.map((post) => (
              <div
                key={post.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg border border-blue-200 transition-all duration-300 cursor-pointer group overflow-hidden"
                onClick={() => handleReadMore(post.id)}
              >
                {/* Layout responsive: vertical en móvil, horizontal en desktop */}
                <div className="flex flex-col md:flex-row md:h-64">
                  {/* Imagen - Arriba en móvil, derecha en desktop */}
                  <div className="w-full md:w-80 h-56 md:h-full relative overflow-hidden md:order-2">
                    {post.imagenes && post.imagenes.length > 0 ? (
                      <img
                        src={buildImageUrl(post.imagenes[0])}
                        alt={post.titulo}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                        <svg
                          className="w-16 h-16 text-gray-400"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="1"
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                    )}

                    {/* Flecha azul */}
                    <div className="absolute top-4 right-4 bg-blue-500 rounded-full p-2 group-hover:bg-blue-600 transition-colors">
                      <svg
                        className="w-5 h-5 text-white"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M17 8l4 4m0 0l-4 4m4-4H3"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Contenido de texto - Abajo en móvil, izquierda en desktop */}
                  <div className="flex-1 p-6 md:p-8 flex flex-col justify-between md:order-1">
                    <div>
                      <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-3 md:mb-4 uppercase tracking-wide">
                        {post.titulo}
                      </h2>

                      <div className="text-gray-600 leading-relaxed mb-4 md:mb-6">
                        <p className="text-sm md:text-base">
                          {post.descripcion.length > 150
                            ? `${post.descripcion.substring(0, 150)}...`
                            : post.descripcion}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                      <button
                        className="bg-gray-800 hover:bg-gray-900 text-white px-6 py-2 text-sm font-semibold uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleReadMore(post.id);
                        }}
                      >
                        LEER MÁS
                      </button>

                      <span className="text-xs md:text-sm text-gray-500 text-center sm:text-right w-full sm:w-auto">
                        {new Date(post.fecha_publicacion).toLocaleDateString("es-ES", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostAsociados;