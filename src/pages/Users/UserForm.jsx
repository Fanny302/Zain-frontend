import React, { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersAPI } from '../../services/api';

const UserForm = ({ userId: propUserId, onSave, onCancel }) => {
  // Soporta id por props o por URL (/admin/users/edit/:id)
  const { id: idFromRoute } = useParams();
  const navigate = useNavigate();
  const userId = propUserId ?? idFromRoute;
  const isEdit = Boolean(userId);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    password_confirmation: '',
    user_type: ''
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  // Cargar datos del usuario si estamos editando
  useEffect(() => {
    if (isEdit) loadUser(userId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, userId]);

  const loadUser = async (id) => {
    try {
      setLoading(true);
      const response = await usersAPI.getUser(id);
      const user = response.data; // ajusta si tu API envía otra estructura
      setFormData({
        name: user.name || '',
        username: user.username || '',
        password: '',
        password_confirmation: '',
        user_type: user.user_type || ''
      });
    } catch (error) {
      console.error('Error loading user:', error);
      setMessage('Error al cargar los datos del usuario');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) newErrors.name = 'El nombre es obligatorio';
    if (!formData.username.trim()) newErrors.username = 'El nombre de usuario es obligatorio';
    if (!formData.user_type) newErrors.user_type = 'Debe seleccionar un tipo de usuario';

    // En edición la contraseña es opcional; si la escribe, validamos
    if (!isEdit || formData.password) {
      if (!formData.password) {
        newErrors.password = 'La contraseña es obligatoria';
      } else if (formData.password.length < 6) {
        newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
      }
      if (formData.password !== formData.password_confirmation) {
        newErrors.password_confirmation = 'Las contraseñas no coinciden';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Confirmación solo al editar (como pediste)
    if (isEdit) {
      const ok = window.confirm('¿Seguro que quieres guardar los cambios?');
      if (!ok) return;
    }

    try {
      setLoading(true);
      setMessage('');

      const submitData = { ...formData };
      // Si estamos editando y no se proporcionó contraseña, no la enviamos
      if (isEdit && !submitData.password) {
        delete submitData.password;
        delete submitData.password_confirmation;
      }

      if (isEdit) {
        await usersAPI.updateUser(userId, submitData);
        setMessage('Usuario actualizado exitosamente');
      } else {
        await usersAPI.createUser(submitData);
        setMessage('Usuario creado exitosamente');
      }

      // Si te pasan onSave (por un padre), lo usamos; si no, volvemos a la lista
      setTimeout(() => {
        if (onSave) onSave(submitData);
        else navigate('/admin/users');
      }, 800);

    } catch (error) {
      console.error('Error saving user:', error);
      setMessage('Error al guardar el usuario. Intenta nuevamente.');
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

  return (
    <div className="max-w-4xl mx-auto p-8 bg-gray-50 min-h-screen">
      {/* Título */}
      <h1 className="text-2xl font-bold text-gray-800 mb-8">
        {isEdit ? 'EDITAR USUARIO' : 'CREAR USUARIOS'}
      </h1>

      {/* Mensaje de estado */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg flex items-center gap-2 ${
          message.toLowerCase().includes('error')
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-green-50 text-green-700 border border-green-200'
        }`}>
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          {message}
        </div>
      )}

      {/* Formulario (diseño original) */}
      <div className="space-y-6">
        {/* Primera fila: Nombre y Contraseña */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nombre */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Nombre:
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-600 placeholder-gray-400 ${
                errors.name ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="NOMBRE"
            />
            {errors.name && (
              <p className="mt-2 text-sm text-red-600">{errors.name}</p>
            )}
          </div>

          {/* Contraseña */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Contraseña:
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-600 placeholder-gray-400 ${
                errors.password ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="Contraseña"
            />
            {errors.password && (
              <p className="mt-2 text-sm text-red-600">{errors.password}</p>
            )}
          </div>
        </div>

        {/* Segunda fila: Nombre de Usuario y Confirmar Contraseña */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Nombre de Usuario */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Nombre de Usuario:
            </label>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-600 placeholder-gray-400 ${
                errors.username ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="NOMBRE DE USUARIO"
            />
            {errors.username && (
              <p className="mt-2 text-sm text-red-600">{errors.username}</p>
            )}
          </div>

          {/* Confirmar Contraseña */}
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Confirmar contraseña:
            </label>
            <input
              type="password"
              name="password_confirmation"
              value={formData.password_confirmation}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-600 placeholder-gray-400 ${
                errors.password_confirmation ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
              placeholder="CONFIRMAR CONTRASEÑA"
            />
            {errors.password_confirmation && (
              <p className="mt-2 text-sm text-red-600">{errors.password_confirmation}</p>
            )}
          </div>
        </div>

        {/* Tercera fila: Tipo de Usuario */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <select
              name="user_type"
              value={formData.user_type}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-600 bg-white appearance-none cursor-pointer"
              style={{
                backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236B7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
                backgroundPosition: 'right 0.5rem center',
                backgroundRepeat: 'no-repeat',
                backgroundSize: '1.5em 1.5em',
                paddingRight: '2.5rem'
              }}
            >
              <option value="">TIPO DE USUARIO</option>
              <option value="admin">Administrador</option>
              <option value="zain">Zain</option>
              <option value="prismas">Prisma</option>
              <option value="ZAPATA">Zapata</option>
              <option value="IYAZ">IYAZ</option>
              <option value="AGA">AGA</option>
            </select>
            {errors.user_type && (
              <p className="mt-2 text-sm text-red-600">{errors.user_type}</p>
            )}
          </div>
        </div>

        {/* Botón Guardar */}
        <div className="flex justify-end pt-8">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold py-3 px-12 rounded-full text-lg transition-all transform hover:scale-105 disabled:scale-100"
          >
            {loading ? (
              <div className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                {isEdit ? 'ACTUALIZANDO...' : 'GUARDANDO...'}
              </div>
            ) : (
              isEdit ? 'ACTUALIZAR' : 'GUARDAR'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserForm;
