import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Páginas públicas
import Home from './pages/Home';
import PostDetail from './pages/PostDetail';
import Login from './pages/Login';

// Componentes de protección y layout
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/layouts/AdminLayout';

//Blog y layout
import BlogLayout from "./components/layouts/BlogLayout";


// Páginas de admin
import Dashboard from './pages/Dashboard';

// Páginas de usuarios
import UsersPage from './pages/Users/UsersPage';
import UserForm from './pages/Users/UserForm';

// Páginas de posts
import PostsPage from './pages/Posts/PostsPage';
import PostForm from './pages/Posts/PostForm';

//Carrusel
import CarouselEdit from './pages/Carousel/CarouselEdit';

//Asociados
import PostAsociados from './pages/PostAsociados';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Rutas públicas */}
          {/* Rutas públicas con BlogLayout */}
          <Route path="/" element={<BlogLayout />}>
            <Route index element={<Home />} />
            <Route path="post/:id" element={<PostDetail />} />
            <Route path="posts/asociacion/:asociacion" element={<PostAsociados />} />
          </Route>

          {/* Rutas públicas sin layout*/}
          <Route path="/login" element={<Login />} />
          
          {/* Dashboard - SIN encabezado */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          
          {/* Usuarios - CON encabezado */}
          <Route 
            path="/admin/users" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UsersPage />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users/create" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UserForm />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/users/edit/:id" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <UserForm />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          
          {/* Posts - CON encabezado */}
          <Route 
            path="/admin/posts" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <PostsPage />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/posts/create" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <PostForm />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/posts/edit/:id" 
            element={
              <ProtectedRoute>
                <AdminLayout>
                  <PostForm />
                </AdminLayout>
              </ProtectedRoute>
            } 
          />

        {/* Carrusel - CON encabezado */}
        <Route 
          path="/admin/carousel" 
          element={
            <ProtectedRoute>
              <AdminLayout>
              <CarouselEdit /> 
              </AdminLayout>
            </ProtectedRoute>
          } 
        />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;