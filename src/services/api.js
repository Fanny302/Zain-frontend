import axios from 'axios';

// Configuración base de axios
const API = axios.create({
  baseURL: 'http://127.0.0.1:8000/api',
  headers: {
    'Accept': 'application/json',
  },
});

// Interceptor para añadir token automáticamente
API.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor de respuesta para manejar errores
API.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Servicios de API
export const authAPI = {
  login: (username, password) => 
    API.post('/login', { username, password }),
  
  logout: () => 
    API.post('/logout'),
  
  getUser: () => 
    API.get('/user'),
};

export const postsAPI = {
  // Públicos
  getPublicPosts: () => 
    API.get('/posts'),

  getFeatured: () => 
    API.get('/carusel/featured'),
    
  //Mejorar búsqueda con mejor manejo de errores
  search: async (query) => {
    try {
      if (!query || query.trim() === '') {
        throw new Error('Query de búsqueda vacía');
      }
      
      const response = await API.get(`/posts/search?q=${encodeURIComponent(query.trim())}`);
      return response;
    } catch (error) {
      console.error('Error en búsqueda:', error);
      throw error;
    }
  },
  
  getPost: (id) => 
    API.get(`/posts/${id}`),

  getByAsociacion: (asociacion) => 
    API.get(`/posts/asociacion/${asociacion}`),
  
  // Admin
  getAdminPosts: () => 
    API.get('/admin/posts'),
  
  createPost: (postData) => 
    API.post('/admin/posts', postData, { 
      headers: { 'Content-Type': 'multipart/form-data' } 
    }),
  
  updatePost: (id, postData) => 
    API.post(`/admin/posts/${id}?_method=PUT`, postData, { 
      headers: { 'Content-Type': 'multipart/form-data' } 
    }),
  
  deletePost: (id) => 
    API.delete(`/admin/posts/${id}`),
};

export const usersAPI = {
  getUsers: () => API.get('/admin/users'),
  getUser: (id) => API.get(`/admin/users/${id}`),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  createUser: (userData) => API.post('/admin/users', userData),
  updateUser: (id, userData) => API.put(`/admin/users/${id}`, userData),
};

export const carouselAPI = {
  getAll: () => API.get('/carousel'),
  create: (data) => API.post('/carousel', data),
  update: (id, data) => API.put(`/carousel/${id}`, data),
  delete: (id) => API.delete(`/carousel/${id}`),
  // Endpoints para primera sección (destacada)
  getFeaturedPost: () => API.get('/carousel/featured'),
  setFeaturedPost: (postId) => API.post('/carousel/featured', { post_id: postId }),
  removeFeaturedPost: () => API.delete('/carousel/featured'),
};

export default API;