import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { usersAPI } from '../../services/api';


const UsersPage = () => {
  const navigate = useNavigate();

  // Estados
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [filterBy, setFilterBy] = useState(""); // Nombre | Usuario | Tipo
  const [filterValue, setFilterValue] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [loading, setLoading] = useState(true);

  const userTypeDisplayNames = {
    admin: "ADMIN",
    zain: "ZAIN",
    zapata: "ZAPATA",
    iyaz: "IYAZ", 
    aga: "AGA",
    prismas: "PRISMA" 
  };

  // Cargar usuarios desde backend
  useEffect(() => {
  const fetchUsers = async () => {
    try {
      const { data } = await usersAPI.getUsers();
      setUsers(data);
      setFilteredUsers(data);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchUsers();
}, []);

  // Filtrar usuarios
  useEffect(() => {
    let filtered = users;

    if (filterBy && filterValue) {
      if (filterBy === "nombre") {
        filtered = users.filter((u) =>
          u.name.toLowerCase().includes(filterValue.toLowerCase())
        );
      } else if (filterBy === "usuario") {
        filtered = users.filter((u) =>
          u.username.toLowerCase().includes(filterValue.toLowerCase())
        );
      } else if (filterBy === "tipo") {
        filtered = users.filter((u) => u.user_type === filterValue);
      }
    }

    setFilteredUsers(filtered);
  }, [filterBy, filterValue, users]);

  const handleCreateUser = () => {
    navigate("/admin/users/create");
  };

  const handleEditUser = (userId) => {
    navigate(`/admin/users/edit/${userId}`);
  };

  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };

  // Para eliminar usuario
  const confirmDelete = async () => {
    if (userToDelete) {
      try {
        await usersAPI.deleteUser(userToDelete.id);
        setUsers((prev) => prev.filter((u) => u.id !== userToDelete.id));
        setShowDeleteModal(false);
        setUserToDelete(null);
      } catch (error) {
        console.error("Error eliminando usuario:", error);
      }
    }
  };

  const cancelDelete = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filtros y botón crear */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex flex-col lg:flex-row gap-4 items-end">
          {/* Selector principal */}
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Filtrar por
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                value={filterBy}
                onChange={(e) => {
                  setFilterBy(e.target.value);
                  setFilterValue(""); // reset cuando cambia filtro
                }}
              >
                <option value="">Selecciona filtro</option>
                <option value="nombre">Nombre</option>
                <option value="usuario">Usuario</option>
                <option value="tipo">Tipo</option>
              </select>
            </div>

            {/* Campo dinámico */}
            {filterBy === "nombre" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  placeholder="Buscar por nombre..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                />
              </div>
            )}

            {filterBy === "usuario" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Usuario
                </label>
                <input
                  type="text"
                  placeholder="Buscar por usuario..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                />
              </div>
            )}

            {filterBy === "tipo" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                >
                  <option value="">Todos</option>
                  <option value="admin">ADMIN</option>
                  <option value="zain">ZAIN</option>
                  <option value="prismas">PRISMA</option>
                  <option value="ZAPATA">ZAPATA</option>
                  <option value="IYAZ">IYAZ</option>
                  <option value="AGA">AGA</option>
                </select>
              </div>
            )}
          </div>

          {/* Botón crear usuario */}
          <button
            onClick={handleCreateUser}
            className="px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors whitespace-nowrap"
          >
            CREAR USUARIO
          </button>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Nombre Completo
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Usuario
                </th>
                <th className="px-6 py-4 text-left text-sm font-semibold">
                  Tipo
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => (
                  <tr
                    key={user.id}
                    className={`hover:bg-gray-50 transition-colors ${
                      index % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                    }`}
                  >
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">
                      {user.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700">
                      {user.username}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${
                          user.user_type === "admin"
                            ? "bg-red-100 text-red-800"
                            : user.user_type === "zain"
                            ? "bg-blue-100 text-blue-800"
                            : user.user_type === "prismas"
                            ? "bg-purple-100 text-purple-800"
                            : user.user_type === "ZAPATA"
                            ? "bg-yellow-100 text-yellow-800"
                            : user.user_type === "IYAZ"
                            ? "bg-indigo-100 text-indigo-800"
                            : user.user_type === "AGA"
                            ? "bg-pink-100 text-pink-800"
                            : "bg-gray-100 text-gray-800"
                          }`}
                      >
                        {userTypeDisplayNames[user.user_type] || user.user_type}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {/* Botón Eliminar */}
                        <button
                          onClick={() => handleDeleteClick(user)}
                          className="w-10 h-10 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center transition-all hover:scale-105"
                          title="Eliminar usuario"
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
                          onClick={() => handleEditUser(user.id)}
                          className="w-10 h-10 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-full flex items-center justify-center transition-all hover:scale-105"
                          title="Editar usuario"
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
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
                        />
                      </svg>
                      <p className="text-lg font-medium">No hay usuarios</p>
                      <p className="text-sm">
                        No se encontraron usuarios con los filtros aplicados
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
                    Se eliminará el usuario "{userToDelete?.nombre_completo}"
                  </p>
                </div>
              </div>

              <p className="text-gray-700 mb-6">
                Esta acción no se puede deshacer. El usuario será eliminado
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

export default UsersPage;
