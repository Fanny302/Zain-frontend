import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { postsAPI } from '../../services/api';


const PostsPage = () => {
  const navigate = useNavigate();

  // Estados
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [filterBy, setFilterBy] = useState(""); // titulo | autor | fecha
  const [searchValue, setSearchValue] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  // Cargar posts desde backend
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await postsAPI.getAdminPosts();
        setPosts(response.data);
        setFilteredPosts(response.data);
      } catch (error) {
        console.error("Error cargando posts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Filtrar posts automáticamente
  useEffect(() => {
    let filtered = posts;

    if (filterBy && searchValue) {
      if (filterBy === "titulo") {
        filtered = posts.filter((post) =>
          post.titulo.toLowerCase().includes(searchValue.toLowerCase())
        );
      } else if (filterBy === "autor") {
        filtered = posts.filter((post) =>
          post.autor?.toLowerCase().includes(searchValue.toLowerCase()) ||
          post.user?.name?.toLowerCase().includes(searchValue.toLowerCase())
        );
      } else if (filterBy === "fecha") {
        filtered = posts.filter((post) => {
          const postDate = new Date(post.fecha_publicacion);
          const searchDate = new Date(searchValue);
          return (
            postDate.getFullYear() === searchDate.getFullYear() &&
            postDate.getMonth() === searchDate.getMonth() &&
            postDate.getDate() === searchDate.getDate()
          );
        });
      }
    }

    setFilteredPosts(filtered);
  }, [filterBy, searchValue, posts]);

  const handleCreatePost = () => {
    navigate("/admin/posts/create");
  };

  const handleEditPost = (postId) => {
    navigate(`/admin/posts/edit/${postId}`);
  };

  const handleDeleteClick = (post) => {
    setPostToDelete(post);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    if (postToDelete) {
      try {
        await postsAPI.deletePost(postToDelete.id);
        setPosts((prev) => prev.filter((p) => p.id !== postToDelete.id));
        setShowDeleteModal(false);
        setPostToDelete(null);
      } catch (error) {
        console.error("Error eliminando post:", error);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setPostToDelete(null);
  };

  const formatDate = (dateString) => {
    if (!dateString) return ""; // seguridad por si viene null
    const datePart = dateString.split("T")[0];
    const [year, month, day] = datePart.split("-");
    return `${day}/${month}/${year}`;
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      {/* Título */}
      <h1 className="text-2xl font-bold text-gray-800 uppercase tracking-wide">
        PUBLICACIONES
      </h1>

      {/* Filtros y botón crear */}
      {/* Filtros y botón crear */}
<div className="bg-white rounded-lg shadow-sm border p-6">
  <div className="flex flex-col lg:flex-row gap-4 items-end">
    
    {/* Etiqueta y filtros */}
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Texto Filtrar por */}
      <div className="col-span-full">
        <label className="text-gray-700 font-medium uppercase text-sm">Filtrar por:</label>
      </div>

      {/* Selector de filtro */}
      <div>
        <select
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white text-gray-700 font-medium uppercase"
          value={filterBy}
          onChange={(e) => {
            setFilterBy(e.target.value);
            setSearchValue(""); // reset cuando cambia filtro
          }}
        >
          <option value="">PUBLICACIÓN</option>
          <option value="titulo">TÍTULO</option>
          <option value="autor">AUTOR</option>
          <option value="fecha">FECHA</option>
        </select>
      </div>

      {/* Campo de búsqueda dinámico */}
      {filterBy && (
        <div>
          <input
            type={filterBy === "fecha" ? "date" : "text"}
            placeholder={
              filterBy === "titulo" ? "BUSCAR POR TÍTULO..." :
              filterBy === "autor" ? "BUSCAR POR AUTOR..." :
              filterBy === "fecha" ? "SELECCIONA FECHA..." :
              "PUBLICACIÓN"
            }
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-700 placeholder-gray-400 uppercase"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
          />
        </div>
      )}
    </div>

    {/* Botón crear publicación */}
    <button
      onClick={handleCreatePost}
      className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded-lg transition-colors whitespace-nowrap uppercase tracking-wide"
    >
      CREAR PUBLICACIÓN
    </button>
  </div>
</div>


      {/* Tabla de publicaciones */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-blue-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wide">
                  PUBLICACIÓN
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wide">
                  AUTOR
                </th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase tracking-wide">
                  FECHA
                </th>
                <th className="px-6 py-4 text-center text-sm font-bold uppercase tracking-wide">
                  ACCIONES
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPosts.length > 0 ? (
                filteredPosts.map((post, index) => (
                  <tr
                    key={post.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {/* Imagen del post */}
                        {post.featured_image && (
                          <img
                            src={post.featured_image}
                            alt={post.titulo}
                            className="w-12 h-12 object-cover rounded-lg border"
                          />
                        )}
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {post.titulo}
                          </div>
                          {post.excerpt && (
                            <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">
                              {post.excerpt}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {post.autor || post.user?.name || "Sin autor"}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {formatDate(post.fecha_publicacion)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
  {/* Botón Eliminar */}
  <button
    onClick={() => handleDeleteClick(post)}
    className="w-10 h-10 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center transition-all hover:scale-105"
    title="Eliminar publicación"
  >
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
      />
    </svg>
  </button>

  {/* Botón Editar */}
  <button
    onClick={() => handleEditPost(post.id)}
    className="w-10 h-10 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-full flex items-center justify-center transition-all hover:scale-105"
    title="Editar publicación"
  >
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
      />
    </svg>
  </button>
</div>

                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-6 py-12 text-center">
                    <div className="text-gray-500">
                      <svg
                        className="w-12 h-12 mx-auto mb-4 text-gray-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                        />
                      </svg>
                      <p className="text-lg font-medium">No hay publicaciones</p>
                      <p className="text-sm">
                        No se encontraron publicaciones con los filtros aplicados
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de confirmación */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4">
            <div className="p-6">
              <div className="flex items-center mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mr-4">
                  <svg
                    className="w-6 h-6 text-red-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    ¿Estás seguro de eliminar?
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    Se eliminará la publicación "{postToDelete?.titulo}"
                  </p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                Esta acción no se puede deshacer. La publicación será eliminada
                permanentemente del sistema.
              </p>

              <div className="flex gap-3 justify-end">
                <button
                  onClick={cancelDelete}
                  className="px-4 py-2 text-gray-700 bg-gray-200 hover:bg-gray-300 rounded-lg font-medium transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmDelete}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostsPage;