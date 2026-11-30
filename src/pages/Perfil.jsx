import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';

export default function Perfil() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userGuardado = JSON.parse(
      localStorage.getItem('usuario') || localStorage.getItem('user') || 'null'
    );

    if (!token || !userGuardado) {
      navigate('/iniciar_sesion');
      return;
    }

    setUsuario(userGuardado);
    cargarHistorialCompras(userGuardado);
  }, [navigate]);

  const cargarHistorialCompras = async (user) => {
    try {
      setCargando(true);
      const res = await api.get('/ordenes');
      const todasLasOrdenes = Array.isArray(res.data) ? res.data : [];

      const correoUsuario = (user.correo || '').toLowerCase().trim();

      const misOrdenes = todasLasOrdenes.filter((orden) => {
        const correoOrden = (
          orden.clienteCorreo ||
          orden.correoCliente ||
          orden.usuario?.correo ||
          orden.correo ||
          ''
        )
          .toLowerCase()
          .trim();

        const idOrden = orden.usuario?.id || orden.usuarioId;

        return (
          (user.id && idOrden && String(idOrden) === String(user.id)) ||
          (correoUsuario && correoOrden === correoUsuario)
        );
      });

      misOrdenes.sort((a, b) => (b.id || 0) - (a.id || 0));
      setOrdenes(misOrdenes);
    } catch (err) {
      console.error('Error al cargar historial de compras:', err);
      setError('No se pudo cargar tu historial de compras desde el servidor.');
    } finally {
      setCargando(false);
    }
  };

  const handleCerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('user');
    localStorage.removeItem('usuarioActivo');
    localStorage.removeItem('carrito');
    window.dispatchEvent(new Event('sesionActualizada'));
    window.dispatchEvent(new Event('carritoActualizado'));
    navigate('/iniciar_sesion');
  };

  if (!usuario) return null;

  const nombreCompleto =
    [usuario.nombre, usuario.apellidos].filter(Boolean).join(' ') || 'Cliente HuertoHogar';

  return (
    <>
      <Navbar />

      <main className="container my-5 pagina-interior">
        <div className="row g-4">
          <div className="col-12 col-lg-4">
            <div className="card shadow-sm border-0 p-4 rounded-3">
              <div className="text-center mb-3">
                <div
                  className="rounded-circle bg-success text-white d-inline-flex align-items-center justify-content-center fw-bold fs-3 mb-2"
                  style={{ width: '64px', height: '64px' }}
                >
                  {(usuario.nombre || usuario.correo || 'U').charAt(0).toUpperCase()}
                </div>
                <h2 className="h5 fw-bold mb-1">{nombreCompleto}</h2>
                <span className="badge bg-success-subtle text-success border border-success-subtle">
                  {usuario.rol || 'CLIENTE'}
                </span>
              </div>

              <hr />

              <div className="small">
                <p className="mb-2">
                  <strong>Correo:</strong>
                  <br />
                  <span className="text-muted">{usuario.correo}</span>
                </p>
                {usuario.region && (
                  <p className="mb-2">
                    <strong>Región:</strong>
                    <br />
                    <span className="text-muted">{usuario.region}</span>
                  </p>
                )}
                {usuario.comuna && (
                  <p className="mb-2">
                    <strong>Comuna:</strong>
                    <br />
                    <span className="text-muted">{usuario.comuna}</span>
                  </p>
                )}
                {usuario.direccion && (
                  <p className="mb-3">
                    <strong>Dirección de envío:</strong>
                    <br />
                    <span className="text-muted">{usuario.direccion}</span>
                  </p>
                )}
              </div>

              <div className="d-grid gap-2 mt-2">
                {usuario.rol === 'ADMIN' && (
                  <Link to="/admin/productos" className="btn btn-outline-success btn-sm fw-semibold">
                    Ir al Panel Administrador
                  </Link>
                )}
                <button
                  onClick={handleCerrarSesion}
                  className="btn btn-outline-danger btn-sm fw-semibold"
                >
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-8">
            <div className="card shadow-sm border-0 p-4 rounded-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h1 className="h4 fw-bold mb-0">Mis Compras</h1>
                <Link to="/productos" className="btn btn-success btn-sm fw-semibold">
                  Seguir comprando
                </Link>
              </div>

              {error && <div className="alert alert-warning small py-2">{error}</div>}

              {cargando ? (
                <p className="text-muted my-4 text-center">Cargando tus pedidos...</p>
              ) : ordenes.length === 0 ? (
                <div className="text-center py-5 bg-light rounded-3">
                  <p className="text-muted mb-3">Aún no has realizado compras con esta cuenta.</p>
                  <Link to="/productos" className="btn btn-success btn-sm">
                    Explorar catálogo
                  </Link>
                </div>
              ) : (
                <div>
                  {ordenes.map((orden) => {
                    const detalles = orden.detalles || orden.items || [];
                    const fecha = orden.fecha
                      ? new Date(orden.fecha).toLocaleDateString('es-CL')
                      : 'Reciente';

                    return (
                      <div className="card mb-3 border" key={orden.id}>
                        <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                          <div>
                            <span className="fw-bold me-2">Orden #{orden.id}</span>
                            <span className="text-muted small">({fecha})</span>
                          </div>
                          <div className="d-flex align-items-center gap-3">
                            <span className="badge bg-success">{orden.estado || 'COMPLETADA'}</span>
                            <span className="fw-bold text-success">
                              ${Number(orden.total || 0).toLocaleString('es-CL')}
                            </span>
                          </div>
                        </div>

                        <div className="card-body py-2">
                          {detalles.length > 0 ? (
                            <ul className="list-group list-group-flush small">
                              {detalles.map((item, idx) => (
                                <li
                                  key={idx}
                                  className="list-group-item px-0 d-flex justify-content-between align-items-center"
                                >
                                  <span>
                                    {item.producto?.nombre || item.nombreProducto || item.nombre || 'Producto'} ×{' '}
                                    <strong>{item.cantidad}</strong>
                                  </span>
                                  <span>
                                    $
                                    {Number(
                                      (item.precioUnitario || item.producto?.precio || 0) *
                                        item.cantidad
                                    ).toLocaleString('es-CL')}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="small text-muted mb-0">
                              Detalle de productos registrado en la orden.
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}