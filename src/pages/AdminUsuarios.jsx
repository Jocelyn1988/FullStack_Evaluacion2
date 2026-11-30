import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';
import api from '../api/axiosConfig';
import '../css/admin.css';
import '../css/admin_usuarios.css';

export default function AdminUsuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [paginaActual, setPaginaActual] = useState(1);
  const [usuarioDetalle, setUsuarioDetalle] = useState(null);
  const [usuarioEditando, setUsuarioEditando] = useState(null);
  const [historialUsuario, setHistorialUsuario] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      setErrorMsg('');

      const [resUsuarios, resOrdenes] = await Promise.allSettled([
        api.get('/usuarios'),
        api.get('/ordenes')
      ]);

      if (resUsuarios.status === 'fulfilled') {
        setUsuarios(resUsuarios.value.data || []);
      } else {
        const status = resUsuarios.reason?.response?.status;
        if (status === 401 || status === 403) {
          setErrorMsg('Acceso denegado: Inicia sesión como Administrador para ver los usuarios.');
        } else {
          setErrorMsg('No se pudieron cargar los usuarios desde el servidor.');
        }
      }

      if (resOrdenes.status === 'fulfilled') {
        setOrdenes(resOrdenes.value.data || []);
      }
    } catch (error) {
      console.error('Error al cargar datos de usuarios:', error);
      setErrorMsg('Error de conexión con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const obtenerOrdenesDeUsuario = (user) => {
    const correoUser = (user.correo || '').toLowerCase();
    return ordenes.filter(
      (ord) => (ord.clienteCorreo || ord.usuario?.correo || '').toLowerCase() === correoUser
    );
  };

  const obtenerResumenOrdenes = (user) => {
    const lista = obtenerOrdenesDeUsuario(user);
    if (lista.length === 0) {
      return {
        ultimaFecha: '-',
        ultimaOrden: 'Sin órdenes',
        estado: 'Activo',
        montoTotal: 0
      };
    }

    const ultima = lista[lista.length - 1];
    const montoTotal = lista.reduce((acc, o) => acc + Number(o.total || 0), 0);

    return {
      ultimaFecha: String(ultima.fecha || ultima.fechaCreacion || '').split('T')[0] || '-',
      ultimaOrden: ultima.numeroOrden || `ORD-${ultima.id}`,
      estado: ultima.estado || 'Completada',
      montoTotal
    };
  };

  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar a "${nombre}" de la base de datos?`)) {
      return;
    }

    setErrorMsg('');
    try {
      await api.delete(`/usuarios/${id}`);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.error('Error al eliminar usuario:', error);
      setErrorMsg('No se pudo eliminar el usuario en el servidor.');
    }
  };

  const handleEditarClick = (user) => {
    setUsuarioEditando({
      id: user.id,
      nombre: user.nombre || '',
      correo: user.correo || '',
      telefono: user.telefono || '',
      direccion: user.direccion || '',
      rol: user.rol || 'CLIENTE'
    });
  };

  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setErrorMsg('');

    try {
      const payload = {
        nombre: usuarioEditando.nombre.trim(),
        correo: usuarioEditando.correo.trim(),
        telefono: usuarioEditando.telefono.trim(),
        direccion: usuarioEditando.direccion.trim(),
        rol: usuarioEditando.rol
      };

      const response = await api.put(`/usuarios/${usuarioEditando.id}`, payload);
      setUsuarios((prev) =>
        prev.map((u) => (u.id === usuarioEditando.id ? response.data : u))
      );
      setUsuarioEditando(null);
    } catch (error) {
      console.error('Error al actualizar usuario:', error);
      setErrorMsg(error.response?.data?.message || 'Error al actualizar el usuario en el servidor.');
    } finally {
      setGuardando(false);
    }
  };

  const itemsPorPagina = 10;
  const totalPaginas = Math.max(1, Math.ceil(usuarios.length / itemsPorPagina));
  const usuariosPaginados = usuarios.slice(
    (paginaActual - 1) * itemsPorPagina,
    paginaActual * itemsPorPagina
  );

  return (
    <div className="d-flex flex-column vh-100 bg-light">
      <header className="bg-dark text-white px-3 py-2 d-flex align-items-center">
        <span className="fw-semibold small">Huerto Hogar | Panel Admin</span>
      </header>

      <div className="d-flex flex-grow-1 overflow-hidden">
        <AdminSidebar />

        <main className="flex-grow-1 p-4 overflow-auto">
          <div className="card shadow-sm border rounded-0 bg-white p-4">

            {errorMsg && (
              <div className="alert alert-danger py-2 small mb-3" role="alert">
                ⚠️ {errorMsg}
              </div>
            )}
            
            <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
              <div className="d-flex align-items-center gap-3">
                <h1 className="h2 fw-bold text-dark m-0">Usuarios</h1>
                <Link to="/registrar_usuario" className="btn btn-dark text-uppercase fw-semibold btn-nuevo-usuario">
                  NUEVO USUARIO
                </Link>
              </div>

              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary fw-semibold"
                  onClick={cargarDatos}
                >
                  🔄 Actualizar
                </button>
              </div>
            </div>

            <div className="mb-3">
              <span className="fw-semibold text-secondary small d-inline-flex align-items-center gap-1">
                Usuarios sincronizados con el servidor ({usuarios.length})
              </span>
            </div>

            {cargando ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
                <p className="text-muted small mt-2">Cargando usuarios desde el backend...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-striped align-middle tabla-ordenes m-0">
                  <thead>
                    <tr className="table-light-header">
                      <th className="fw-semibold py-2">ID</th>
                      <th className="fw-semibold py-2">Usuario / Cliente</th>
                      <th className="fw-semibold py-2">Correo</th>
                      <th className="fw-semibold py-2">Rol</th>
                      <th className="fw-semibold py-2">Última Orden</th>
                      <th className="fw-semibold py-2 text-end">Monto Compras</th>
                      <th className="fw-semibold py-2 text-center" style={{ width: '150px' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usuariosPaginados.map((user) => {
                      const resumen = obtenerResumenOrdenes(user);
                      const esAdmin = (user.rol || '').toUpperCase() === 'ADMIN';
                      return (
                        <tr key={user.id}>
                          <td className="py-2 text-secondary small fw-bold">#{user.id}</td>
                          <td className="py-2 text-dark small fw-medium">{user.nombre}</td>
                          <td className="py-2 text-secondary small">{user.correo}</td>
                          <td className="py-2 small">
                            <span className={`badge ${esAdmin ? 'bg-success-subtle text-success' : 'bg-primary-subtle text-primary'}`}>
                              {user.rol || 'CLIENTE'}
                            </span>
                          </td>
                          <td className="py-2 text-secondary small">{resumen.ultimaOrden}</td>
                          <td className="py-2 text-dark small text-end fw-medium">
                            ${resumen.montoTotal.toLocaleString('es-CL')}
                          </td>
                          <td className="py-2 text-center">
                            <div className="d-flex justify-content-center gap-1">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-info px-2 py-0"
                                title="Mostrar usuario"
                                onClick={() => setUsuarioDetalle(user)}
                              >
                                👁️
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary px-2 py-0"
                                title="Editar usuario"
                                onClick={() => handleEditarClick(user)}
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger px-2 py-0"
                                title="Eliminar usuario"
                                onClick={() => handleEliminar(user.id, user.nombre)}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {usuarios.length === 0 && !errorMsg && (
                      <tr>
                        <td colSpan="7" className="text-center py-4 text-muted">
                          No hay usuarios registrados actualmente en el servidor.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* Paginación */}
            {totalPaginas > 1 && (
              <div className="d-flex justify-content-center mt-4">
                <div className="btn-group paginador-custom" role="group">
                  <button
                    type="button"
                    className="btn btn-light border py-1 px-3 small"
                    disabled={paginaActual === 1}
                    onClick={() => setPaginaActual((p) => Math.max(1, p - 1))}
                  >
                    &lsaquo;
                  </button>
                  {Array.from({ length: totalPaginas }, (_, idx) => idx + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      className={`btn border py-1 px-3 small ${paginaActual === num ? 'btn-primary text-white' : 'btn-light'}`}
                      onClick={() => setPaginaActual(num)}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    className="btn btn-light border py-1 px-3 small"
                    disabled={paginaActual === totalPaginas}
                    onClick={() => setPaginaActual((p) => Math.min(totalPaginas, p + 1))}
                  >
                    &rsaquo;
                  </button>
                </div>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* MODAL MOSTRAR USUARIO */}
      {usuarioDetalle && (() => {
        const resumen = obtenerResumenOrdenes(usuarioDetalle);
        return (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">MOSTRAR USUARIO</h5>
                  <button type="button" className="btn-close" onClick={() => setUsuarioDetalle(null)}></button>
                </div>
                <div className="modal-body">
                  <p><strong>ID Usuario:</strong> #{usuarioDetalle.id}</p>
                  <p><strong>Nombre:</strong> {usuarioDetalle.nombre}</p>
                  <p><strong>Correo Electrónico:</strong> {usuarioDetalle.correo}</p>
                  <p><strong>Rol:</strong> {usuarioDetalle.rol || 'CLIENTE'}</p>
                  <p><strong>Teléfono:</strong> {usuarioDetalle.telefono || 'No registrado'}</p>
                  <p><strong>Dirección:</strong> {usuarioDetalle.direccion || 'No registrada'}</p>
                  <p><strong>Última Orden:</strong> {resumen.ultimaOrden} ({resumen.ultimaFecha})</p>
                  <p className="mb-0"><strong>Monto Acumulado:</strong> ${resumen.montoTotal.toLocaleString('es-CL')}</p>
                </div>
                <div className="modal-footer justify-content-between">
                  <div className="d-flex gap-2">
                    <button 
                      type="button" 
                      className="btn btn-primary btn-sm fw-semibold"
                      onClick={() => {
                        handleEditarClick(usuarioDetalle);
                        setUsuarioDetalle(null);
                      }}
                    >
                      ✏️ EDITAR USUARIO
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-success btn-sm fw-semibold"
                      onClick={() => {
                        setHistorialUsuario(usuarioDetalle);
                        setUsuarioDetalle(null);
                      }}
                    >
                      📜 HISTORIAL DE COMPRAS
                    </button>
                  </div>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setUsuarioDetalle(null)}>
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL HISTORIAL DE COMPRAS */}
      {historialUsuario && (() => {
        const comprasUsuario = obtenerOrdenesDeUsuario(historialUsuario);
        return (
          <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content shadow">
                <div className="modal-header">
                  <h5 className="modal-title fw-bold">HISTORIAL DE COMPRAS</h5>
                  <button type="button" className="btn-close" onClick={() => setHistorialUsuario(null)}></button>
                </div>
                <div className="modal-body">
                  <h6 className="fw-bold mb-3">Cliente: {historialUsuario.nombre}</h6>
                  {comprasUsuario.length > 0 ? (
                    <div className="list-group">
                      {comprasUsuario.map((ord) => (
                        <div key={ord.id} className="list-group-item d-flex justify-content-between align-items-center">
                          <div>
                            <strong>Orden Nº: {ord.numeroOrden || `ORD-${ord.id}`}</strong>
                            <br />
                            <small className="text-muted">
                              Fecha: {String(ord.fecha || ord.fechaCreacion || '').split('T')[0] || '-'}
                            </small>
                          </div>
                          <span className="badge bg-success fs-6">
                            ${Number(ord.total || 0).toLocaleString('es-CL')}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted small mb-0">Este usuario aún no registra compras en el servidor.</p>
                  )}
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setHistorialUsuario(null)}>
                    Volver
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL EDITAR USUARIO */}
      {usuarioEditando && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">EDITAR USUARIO #{usuarioEditando.id}</h5>
                <button type="button" className="btn-close" onClick={() => setUsuarioEditando(null)}></button>
              </div>
              <form onSubmit={handleGuardarEdicion}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre del Usuario</label>
                    <input
                      type="text"
                      className="form-control"
                      value={usuarioEditando.nombre}
                      onChange={(e) => setUsuarioEditando({ ...usuarioEditando, nombre: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Correo Electrónico</label>
                    <input
                      type="email"
                      className="form-control"
                      value={usuarioEditando.correo}
                      onChange={(e) => setUsuarioEditando({ ...usuarioEditando, correo: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Teléfono</label>
                    <input
                      type="text"
                      className="form-control"
                      value={usuarioEditando.telefono}
                      onChange={(e) => setUsuarioEditando({ ...usuarioEditando, telefono: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Dirección</label>
                    <input
                      type="text"
                      className="form-control"
                      value={usuarioEditando.direccion}
                      onChange={(e) => setUsuarioEditando({ ...usuarioEditando, direccion: e.target.value })}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Rol</label>
                    <select
                      className="form-select"
                      value={usuarioEditando.rol}
                      onChange={(e) => setUsuarioEditando({ ...usuarioEditando, rol: e.target.value })}
                    >
                      <option value="CLIENTE">CLIENTE</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setUsuarioEditando(null)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={guardando} className="btn btn-success btn-sm fw-bold">
                    {guardando ? 'Guardando...' : 'Guardar Cambios'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}