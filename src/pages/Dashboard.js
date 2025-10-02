// src/pages/Dashboard.jsx
import React, { useEffect, useState } from 'react';
import { postsAPI } from '../services/api'; // <- ajusta esta ruta si tu estructura es distinta

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalPosts: 0,
    featuredPosts: 0,
    recentPosts: 0
  });

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Helpers para normalizar campos
  const truthy = (v) => v === true || v === 1 || v === '1' || v === 'true';
  const isFeatured = (p) => truthy(p.is_featured) || truthy(p.is_feactured); // soporta el typo "is_feactured"
  const getDate = (p) => p.fecha_publicacion || p.created_at || p.updated_at;

  const fetchDashboardData = async () => {
    try {
      const res = await postsAPI.getAdminPosts(); // GET /admin/posts
      const list = res?.data || [];

      // Ordenar por fecha desc y tomar los 10 más recientes para la tabla
      const sorted = [...list].sort((a, b) => {
        const da = new Date(getDate(a) || 0);
        const db = new Date(getDate(b) || 0);
        return db - da;
      });

      setPosts(sorted.slice(0, 10));

      // Stats
      const totalPosts = list.length;
      const featuredPosts = list.filter((p) => isFeatured(p)).length;

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const recentPosts = list.filter((p) => {
        const d = getDate(p);
        return d ? new Date(d) > weekAgo : false;
      }).length;

      setStats({ totalPosts, featuredPosts, recentPosts });
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando ...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Header con logo grande */}
      <div className="mb-12 relative flex items-start">
        <div className="mx-auto flex flex-col items-center">
          <img src="/images/Logo-azul.png" alt="ZAIN Logo" className="h-32 mb-6" />
          <h1 className="text-4xl font-bold text-slate-800 mb-2 text-center">¡BIENVENIDO!</h1>
          <p className="text-slate-600 text-center">
            Mantén actualizado tu sitio.<br />
            Usa las herramientas del menú para comenzar.
          </p>
        </div>

        <div className="absolute top-0 right-0 mt-4 mr-4">
          <button
            onClick={() => (window.location.href = '/')}
            className="bg-white hover:bg-gray-50 text-slate-700 px-6 py-3 rounded-xl font-semibold shadow-lg border border-slate-200 transition-all hover:shadow-xl flex items-center"
          >
            <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Ver Blog Público
          </button>
        </div>
      </div>

      {/* Stats Cards (mismo diseño) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200/50 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-400/10 to-blue-600/20 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Total Posts</p>
                <p className="text-4xl font-bold text-slate-800">{stats.totalPosts}</p>
                <p className="text-xs text-slate-500 mt-1">Publicaciones totales</p>
              </div>
              <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-4 rounded-2xl shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200/50 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-yellow-400/10 to-yellow-600/20 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Posts Destacados</p>
                <p className="text-4xl font-bold text-slate-800">{stats.featuredPosts}</p>
                <p className="text-xs text-slate-500 mt-1">Propiedades destacadas</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-4 rounded-2xl shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-6 border border-slate-200/50 hover:shadow-2xl transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-400/10 to-green-600/20 rounded-full -mr-16 -mt-16"></div>
          <div className="relative">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600 mb-1">Posts Recientes</p>
                <p className="text-4xl font-bold text-slate-800">{stats.recentPosts}</p>
                <p className="text-xs text-slate-500 mt-1">Última semana</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-4 rounded-2xl shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row gap-4">
          <button
            onClick={() => (window.location.href = '/admin/posts/create')}
            className="bg-gradient-to-r from-[#040541] to-[#1a1a5e] hover:from-[#1a1a5e] hover:to-[#040541] text-white px-8 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-xl flex items-center"
          >
            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Crear Nuevo Post
          </button>
        </div>
      </div>

      {/* Recent Posts */}
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200/50">
        <div className="px-8 py-6 border-b border-slate-200/50 bg-gradient-to-r from-slate-50 to-white rounded-t-2xl">
          <h3 className="text-xl font-bold text-slate-800">Posts Recientes</h3>
          <p className="text-slate-600 text-sm mt-1">Gestiona tus publicaciones inmobiliarias</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50/50">
              <tr>
                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Título</th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Destacado</th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Fecha</th>
                <th className="px-8 py-4 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/50">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-8 py-6 text-sm font-semibold text-slate-800">{post.titulo}</td>
                  <td className="px-8 py-6">
                    {isFeatured(post) ? (
                      <div className="bg-yellow-100 p-2 rounded-lg w-fit">
                        <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                        </svg>
                      </div>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="px-8 py-6 text-sm text-slate-600">
                    {new Date(getDate(post)).toLocaleDateString()}
                  </td>
                  <td className="px-8 py-6">
                    <button
                      onClick={() => (window.location.href = `/admin/posts/edit/${post.id}`)}
                      className="text-blue-600 hover:text-blue-800 font-medium text-sm transition-colors"
                    >
                      Editar
                    </button>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-8 py-10 text-center text-slate-500">
                    No hay publicaciones para mostrar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
