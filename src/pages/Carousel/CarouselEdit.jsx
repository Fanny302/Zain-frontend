// src/components/admin/CarouselEdit.jsx
import React, { useEffect, useState } from "react";
import { carouselAPI, postsAPI } from "../../services/api";
import { XMarkIcon, PencilIcon, PlusIcon, CheckIcon } from "@heroicons/react/24/outline";
import { useNavigate } from 'react-router-dom';

export default function CarouselEdit() {
  const [carouselItems, setCarouselItems] = useState([]);
  const [posts, setPosts] = useState([]);
  const [featuredPost, setFeaturedPost] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const navigate = useNavigate();

  // Cargar publicaciones, carrusel y post destacado
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Posts
        const postsRes = await postsAPI.getAdminPosts();
        setPosts(postsRes.data || postsRes);

        // Carrusel
        const carouselRes = await carouselAPI.getAll();
        const carouselData = carouselRes.data || carouselRes;
        const sortedItems = carouselData
          .sort((a, b) => a.position - b.position)
          .map(item => ({
            ...item,
            post: item.post || postsRes.data?.find(p => p.id === item.post_id)
          }));
        setCarouselItems(sortedItems);

        // Post destacado actual
        try {
          const featuredRes = await postsAPI.getFeatured();
          if (featuredRes.data?.data) {
            setFeaturedPost(featuredRes.data.data);
          }
        } catch (error) {
          console.log("No hay publicación destacada configurada");
        }
      } catch (error) {
        console.error("Error al cargar datos:", error);
        showMessage("error", "Error al cargar los datos");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Mensajes temporales
  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: "", text: "" }), 3000);
  };

  // Filtrar posts para modal del carrusel
  const filteredPosts = posts.filter((post) =>
    post.titulo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Guardar cambios en el carrusel
  const saveCarouselChanges = async () => {
    try {
      setLoading(true);

      const promises = carouselItems.map(async (item, index) => {
        if (item && item.post) {
          if (item.id) {
            return await carouselAPI.update(item.id, {
              post_id: item.post.id,
              position: index + 1,
            });
          } else {
            return await carouselAPI.create({
              post_id: item.post.id,
              position: index + 1,
            });
          }
        }
      });

      await Promise.all(promises.filter(Boolean));
      showMessage("success", "Carrusel actualizado exitosamente");
    } catch (error) {
      console.error("Error al guardar:", error);
      showMessage("error", "Error al guardar los cambios");
    } finally {
      setLoading(false);
    }
  };

  // Asignar post a slot
  const handleAssignPost = async (index, post) => {
    const updated = [...carouselItems];
    if (updated[index]?.id) {
      updated[index] = { ...updated[index], post_id: post.id, post: post };
    } else {
      updated[index] = { id: null, post_id: post.id, post: post, position: index + 1 };
    }
    setCarouselItems(updated);
    setEditingIndex(null);
  };

  // Eliminar post de slot
  const handleRemovePost = async (index) => {
    const item = carouselItems[index];
    try {
      if (item?.id) {
        await carouselAPI.delete(item.id);
      }
      const updated = [...carouselItems];
      updated.splice(index, 1);
      setCarouselItems(updated);
      showMessage("success", "Item eliminado");
    } catch (error) {
      console.error("Error al eliminar:", error);
      showMessage("error", "Error al eliminar el item");
    }
  };

  // Agregar slot
  const handleAddSlot = () => {
    setCarouselItems([...carouselItems, null]);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-800 uppercase tracking-wide">
          CONFIGURACIÓN DEL CARRUSEL
        </h1>
        
        {/* Botón de guardar */}
        <button
          onClick={saveCarouselChanges}
          disabled={loading}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold uppercase tracking-wide transition-colors"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              GUARDANDO...
            </>
          ) : (
            <>
              <CheckIcon className="w-5 h-5" />
              GUARDAR CAMBIOS
            </>
          )}
        </button>
      </div>

      {/* Mensajes */}
      {message.text && (
        <div
          className={`mb-6 p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-700 border border-green-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Configuración de carrusel */}
        <div className="space-y-6">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold text-gray-700 uppercase tracking-wide">
                Items del Carrusel ({carouselItems.length})
              </h3>
              {carouselItems.length > 0 && (
                <span className="text-sm text-gray-500">
                  {carouselItems.filter((item) => item?.post).length} de {carouselItems.length} ocupados
                </span>
              )}
            </div>
            <div className="space-y-4">
              {carouselItems.map((item, index) => (
                <div
                  key={`carousel-${index}`}
                  className="flex items-center justify-between p-4 border-2 border-gray-300 rounded-lg bg-white"
                >
                  <div className="flex-1">
                    {item?.post ? (
                      <div>
                        <p className="font-bold text-gray-700 uppercase tracking-wide">
                          {item.post.titulo}
                        </p>
                        <p className="text-sm text-gray-500 mt-1">
                          Posición: {index + 1}
                        </p>
                        {item.post.imagenes && item.post.imagenes.length > 0 && (
                          <p className="text-xs text-green-600 mt-1">
                            ✓ Con imagen
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-gray-400 uppercase tracking-wide">
                        Slot vacío - Posición {index + 1}
                      </p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    {item?.post ? (
                      <>
                        <button
                          onClick={() => setEditingIndex(index)}
                          className="p-2 bg-yellow-500 text-white rounded-full hover:bg-yellow-600 transition-colors"
                          title="Cambiar publicación"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleRemovePost(index)}
                          className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                          title="Eliminar del carrusel"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => setEditingIndex(index)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors uppercase tracking-wide text-sm"
                      >
                        <PlusIcon className="w-4 h-4" />
                        Agregar
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <button
                onClick={handleAddSlot}
                className="w-full py-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-400 hover:text-blue-600 hover:border-blue-600 transition-colors flex items-center justify-center gap-2 uppercase tracking-wide font-bold"
              >
                <PlusIcon className="w-6 h-6" />
                Nuevo Slot
              </button>
            </div>


          </div>
        </div>

        {/* Vista previa del post destacado */}
        <div className="space-y-6">
          {featuredPost && (
            <div className="bg-white p-6 border-2 border-gray-300 rounded-lg">
              <h4 className="text-lg font-bold text-gray-700 mb-4 uppercase tracking-wide">
                Vista Previa - Publicación Destacada
              </h4>
              <div className="space-y-3">
                <h5 className="font-bold text-blue-600 uppercase tracking-wide">
                  {featuredPost.titulo}
                </h5>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {featuredPost.descripcion}
                </p>
                <div className="text-xs text-gray-400 uppercase tracking-wide">
                  Estado: {featuredPost.status || "Sin estado"}
                </div>
              </div>
            </div>
          )}

          {/* Estadísticas */}
          <div className="bg-white p-6 border-2 border-gray-300 rounded-lg">
            <h4 className="text-lg font-bold text-gray-700 mb-4 uppercase tracking-wide">
              Estadísticas del Carrusel
            </h4>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600 uppercase text-sm tracking-wide">
                  Total de slots:
                </span>
                <span className="font-bold text-gray-800">
                  {carouselItems.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 uppercase text-sm tracking-wide">
                  Slots ocupados:
                </span>
                <span className="font-bold text-gray-800">
                  {carouselItems.filter((item) => item?.post).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 uppercase text-sm tracking-wide">
                  Slots vacíos:
                </span>
                <span className="font-bold text-gray-800">
                  {carouselItems.filter((item) => !item?.post).length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 uppercase text-sm tracking-wide">
                  Publicación destacada:
                </span>
                <span className="font-bold text-gray-800">
                  {featuredPost ? "Configurada" : "Sin configurar"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 uppercase text-sm tracking-wide">
                  Posts con imagen:
                </span>
                <span className="font-bold text-gray-800">
                  {carouselItems.filter((item) => item?.post?.imagenes?.length > 0).length}
                </span>
              </div>
            </div>
          </div>

          {/* Instrucciones */}
          <div className="bg-blue-50 p-6 border-2 border-blue-200 rounded-lg">
            <h4 className="text-lg font-bold text-blue-700 mb-3 uppercase tracking-wide">
              Instrucciones
            </h4>
            <ul className="space-y-2 text-sm text-blue-600">
              <li>• Agrega posts al carrusel usando el botón "Agregar"</li>
              <li>• Los posts con imágenes se ven mejor en el carrusel</li>
              <li>• Guarda los cambios para aplicar la configuración</li>
              <li>• El carrusel se muestra en la página principal</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal para elegir post del carrusel */}
      {editingIndex !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-hidden">
            <div className="bg-blue-600 px-6 py-4">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-white uppercase tracking-wide">
                  Seleccionar Publicación - Posición {editingIndex + 1}
                </h3>
                <button
                  onClick={() => setEditingIndex(null)}
                  className="p-2 hover:bg-blue-700 rounded-full transition-colors"
                >
                  <XMarkIcon className="w-6 h-6 text-white" />
                </button>
              </div>
              <input
                type="text"
                placeholder="BUSCAR PUBLICACIÓN..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full p-3 border-2 border-blue-300 rounded-lg mt-4 text-gray-700 placeholder-gray-400 uppercase tracking-wide focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
                autoFocus
              />
            </div>
            <div className="p-6 overflow-y-auto max-h-96">
              {filteredPosts.length > 0 ? (
                <div className="space-y-3">
                  {filteredPosts.map((post) => (
                    <div
                      key={post.id}
                      onClick={() => handleAssignPost(editingIndex, post)}
                      className="p-4 border-2 border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="font-bold text-gray-800 uppercase tracking-wide">
                            {post.titulo}
                          </h4>
                          {post.descripcion && (
                            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                              {post.descripcion}
                            </p>
                          )}
                          <p className="text-xs text-gray-500 mt-2 uppercase tracking-wide">
                            ID: {post.id} • {post.status || "Sin estado"}
                          </p>
                        </div>
                        {post.imagenes && post.imagenes.length > 0 && (
                          <div className="ml-4">
                            <img
                              src={post.imagenes[0]}
                              alt={post.titulo}
                              className="w-16 h-16 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <p className="text-lg uppercase tracking-wide">
                    No se encontraron publicaciones
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}