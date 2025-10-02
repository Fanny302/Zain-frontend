import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import axios from 'axios';
import { postsAPI } from '../../services/api';

const PostForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const isEdit = Boolean(id);
  const { user } = useAuth();

  // Estados
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'published',
    is_featured: false,
    asociacion: ''
  });
  const [mediaFiles, setMediaFiles] = useState([]);
  const [selectedMediaIndex, setSelectedMediaIndex] = useState();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const maxFiles = 4;

  // Usuario y asociación
  const [userType, setUserType] = useState('');
  const [asociacion, setAsociacion] = useState('zain');

  // Cargar usuario
  useEffect(() => {
    if (user) {
      setUserType(user.user_type.toLowerCase());
      
      // Solo establecer valores por defecto si NO estamos editando
      if (!isEdit) {
        setFormData((prev) => ({
          ...prev,
          asociacion: user.user_type.toLowerCase() === 'admin' ? 'zain' : user.user_type
        }));
        setAsociacion(user.user_type.toLowerCase() === 'admin' ? 'zain' : user.user_type);
      }
    }
  }, [user, isEdit]);

  // Cargar datos del post si estamos editando
  useEffect(() => {
    if (isEdit) {
      loadPost();
    }
  }, [id, isEdit]);

  const loadPost = async () => {
    try {
      setLoading(true);
      const response = await postsAPI.getPost(id);
      const post = response.data;

      setFormData({
        title: post.titulo || '',
        description: post.descripcion || '',
        is_featured: Boolean(post.is_featured),
        status: post.status || 'published',
        asociacion: post.asociacion || 'zain' // ✅ Asegurar valor por defecto
      });

      // Establecer la asociación en la variable local también
      if (post.asociacion) {
        setAsociacion(post.asociacion);
      } else {
        setAsociacion('zain'); // Valor por defecto
      }

      // Manejar imágenes
      let images = [];
      if (post.imagenes) {
        try {
          images = typeof post.imagenes === 'string' ? JSON.parse(post.imagenes) : post.imagenes;
        } catch {
          images = [post.imagenes];
        }
      }

      // Manejar videos
      let videos = [];
      if (post.videos) {
        try {
          videos = typeof post.videos === 'string' ? JSON.parse(post.videos) : post.videos;
        } catch {
          videos = [post.videos];
        }
      }

      // Construir mediaFiles existentes
      const existingMedia = [
        ...images.map((url, index) => ({
          id: `existing_img_${index}`,
          url,
          relativePath: url.includes('/storage/') ? url.split('/storage/')[1] : url,
          type: 'image',
          isExisting: true,
        })),
        ...videos.map((url, index) => ({
          id: `existing_vid_${index}`,
          url,
          relativePath: url.includes('/storage/') ? url.split('/storage/')[1] : url,
          type: 'video',
          isExisting: true,
        })),
      ];

      setMediaFiles(existingMedia);
      if (existingMedia.length > 0) setSelectedMediaIndex(0);
    } catch (error) {
      console.error('Error loading post:', error);
      setMessage('Error al cargar los datos del post');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const newValue = type === 'checkbox' ? checked : value;
    setFormData((prev) => ({ ...prev, [name]: newValue }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // Handler específico para el cambio de asociación
  const handleAsociacionChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({ ...prev, asociacion: value }));
    setAsociacion(value); // Mantener sincronizada la variable local también
  };

  const handleAddMediaClick = () => {
    if (mediaFiles.length >= maxFiles) {
      alert(`Máximo ${maxFiles} archivos permitidos`);
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    files.forEach((file) => {
      if (mediaFiles.length >= maxFiles) {
        alert(`Máximo ${maxFiles} archivos permitidos`);
        return;
      }
      const isImage = file.type.startsWith('image/');
      const isVideo = file.type.startsWith('video/');
      if (!isImage && !isVideo) {
        alert('Solo se permiten imágenes y videos');
        return;
      }
      const maxSize = 50 * 1024 * 1024;
      if (file.size > maxSize) {
        alert('El archivo es demasiado grande. Máximo 50MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const newMedia = {
          id: Date.now() + Math.random(),
          file: file,
          url: e.target.result,
          type: isImage ? 'image' : 'video',
          name: file.name,
          isExisting: false,
        };
        setMediaFiles((prev) => {
          const updated = [...prev, newMedia];
          setSelectedMediaIndex(updated.length - 1);
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const removeMedia = (indexToRemove) => {
    setMediaFiles((prev) => {
      const updated = prev.filter((_, index) => index !== indexToRemove);
      if (selectedMediaIndex >= updated.length && updated.length > 0) {
        setSelectedMediaIndex(updated.length - 1);
      } else if (updated.length === 0) {
        setSelectedMediaIndex(0);
      } else if (selectedMediaIndex === indexToRemove) {
        setSelectedMediaIndex(0);
      }
      return updated;
    });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'El título es obligatorio';
    if (!formData.description.trim()) newErrors.description = 'La descripción es obligatoria';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    try {
      const data = new FormData();
      data.append('titulo', formData.title);
      data.append('descripcion', formData.description);
      data.append('is_featured', formData.is_featured ? '1' : '0');
      data.append('status', formData.status);

      // Agregar asociación si es admin - CORREGIDO: usar formData.asociacion
      if (userType === 'admin') {
        data.append('asociacion', formData.asociacion);
      }

      // Separar existentes de nuevos
      const existingImages = mediaFiles.filter((f) => f.isExisting && f.type === 'image')
        .map((f) => f.relativePath);
      const existingVideos = mediaFiles.filter((f) => f.isExisting && f.type === 'video')
        .map((f) => f.relativePath);

      data.append('existing_images', JSON.stringify(existingImages));
      data.append('existing_videos', JSON.stringify(existingVideos));

      // Agregar nuevos archivos
      mediaFiles.forEach((file) => {
        if (!file.isExisting) {
          if (file.type === 'image') data.append('imagenes[]', file.file);
          else if (file.type === 'video') data.append('videos[]', file.file);
        }
      });

      if (isEdit) {
        await postsAPI.updatePost(id, data);
        setMessage('Publicación actualizada con éxito');
      } else {
        await postsAPI.createPost(data);
        setMessage('Publicación creada con éxito');
      }

      navigate('/admin/posts');
    } catch (error) {
      console.error('Error guardando post:', error);
      setMessage('Error al guardar el post');
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEdit) {
    return (
      <div className="flex justify-center items-center min-h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const selectedMedia = mediaFiles[selectedMediaIndex];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <h1 className="text-2xl font-bold text-gray-800 mb-8 uppercase tracking-wide">
        {isEdit ? 'EDITAR PUBLICACIÓN' : 'PUBLICACIÓN NUEVA'}
      </h1>

      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.toLowerCase().includes('error')
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-green-50 text-green-700 border border-green-200'
        }`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Lado izquierdo */}
          <div className="space-y-6">
            <div>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="TÍTULO PRINCIPAL"
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700 placeholder-gray-400 uppercase ${errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
              />
              {errors.title && <p className="mt-2 text-sm text-red-600">{errors.title}</p>}
            </div>

            <div>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={10}
                placeholder="DESCRIPCIÓN"
                className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700 placeholder-gray-400 resize-none ${errors.description ? 'border-red-300 bg-red-50' : 'border-gray-300'}`}
              />
              {errors.description && <p className="mt-2 text-sm text-red-600">{errors.description}</p>}
            </div>

            {/* Destacado */}
            <div className="flex items-center gap-3 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <input
                type="checkbox"
                name="is_featured"
                checked={formData.is_featured}
                onChange={handleChange}
                id="is_featured"
                className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
              />
              <label htmlFor="is_featured" className="text-gray-700 font-medium flex items-center gap-2">
                <span className="text-yellow-600">⭐</span>
                Marcar como POST DESTACADO
              </label>
            </div>

            {formData.is_featured && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700">
                  ℹ️ Este post se mostrará como destacado en la página principal. Solo puede haber un post destacado a la vez.
                </p>
              </div>
            )}

            {/* Estado */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">Estado de la publicación</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                id="status"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700"
              >
                <option value="draft">Borrador</option>
                <option value="published">Publicado</option>
              </select>
            </div>
            
            {/* Asociación solo admin - CORREGIDO */}
            {userType === 'admin' && (
              <div>
                <label htmlFor="asociacion" className="block text-sm font-medium text-gray-700 mb-2">
                  Asociación
                </label>
                <select
                  name="asociacion"
                  id="asociacion"
                  value={formData.asociacion || ''}
                  onChange={handleAsociacionChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-700"
                >
                  <option value="zain">ZAIN</option>
                  <option value="ZAPATA">ZAPATA</option>
                  <option value="IYAZ">IYAZ</option>
                  <option value="prismas">PRISMA</option>
                  <option value="AGA">AGA</option>
                </select>
              </div>
            )}

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-16 rounded-full text-lg transition-all transform hover:scale-105 disabled:scale-100 uppercase tracking-wide"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    {isEdit ? 'ACTUALIZANDO...' : 'PUBLICANDO...'}
                  </div>
                ) : isEdit ? 'ACTUALIZAR' : 'PUBLICAR'}
              </button>
            </div>
          </div>

          {/* Lado derecho - Galería de medios */}
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddMediaClick}
                className="w-12 h-12 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center transition-colors"
                title="Agregar imagen o video"
              >
                <img src="/images/AgregarImg.png" alt="Agregar" className="w-8 h-8" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept="image/*,video/*"
                multiple
                className="hidden"
              />
            </div>

            <div className="relative">
              <div className="w-full h-80 border-2 border-gray-300 rounded-lg bg-gray-50 flex items-center justify-center overflow-hidden">
                {selectedMedia ? (
                  <>
                    {selectedMedia.type === 'image' ? (
                      <img src={selectedMedia.url} alt="Preview" className="w-full h-full object-contain bg-gray-100" />
                    ) : (
                      <video src={selectedMedia.url} controls className="w-full h-full object-contain bg-gray-100" />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(selectedMediaIndex)}
                      className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-colors"
                      title="Eliminar archivo"
                    >
                      ×
                    </button>
                  </>
                ) : (
                  <div className="text-gray-400 text-center">
                    <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                    </svg>
                    <p>Sin archivos seleccionados</p>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {Array.from({ length: maxFiles }).map((_, index) => (
                <div
                  key={index}
                  className={`relative w-full h-20 border-2 rounded-lg flex items-center justify-center overflow-hidden cursor-pointer transition-all ${
                    mediaFiles[index]
                      ? `border-blue-500 ${selectedMediaIndex === index ? 'ring-2 ring-blue-300' : 'border-gray-300'}`
                      : 'border-gray-300 bg-gray-50'
                  }`}
                  onClick={() => mediaFiles[index] && setSelectedMediaIndex(index)}
                >
                  {mediaFiles[index] ? (
                    <>
                      {mediaFiles[index].type === 'image' ? (
                        <img src={mediaFiles[index].url} alt={`Thumbnail ${index + 1}`} className="w-full h-full object-contain bg-gray-100" />
                      ) : (
                        <video src={mediaFiles[index].url} muted className="w-full h-full object-contain bg-gray-100" />
                      )}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeMedia(index); }}
                        className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center text-xs transition-colors"
                        title="Eliminar"
                      >
                        ×
                      </button>
                    </>
                  ) : (
                    <div className="text-gray-400 flex items-center justify-center w-full h-full">
                      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
                      </svg>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="text-center text-sm text-gray-500">
              {mediaFiles.length} / {maxFiles} archivos
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostForm;