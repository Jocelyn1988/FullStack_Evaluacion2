import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../api/axiosConfig';
import '../css/admin.css';

export default function AdminOrdenes() {
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [boletaSeleccionada, setBoletaSeleccionada] = useState(null);

  const cargarOrdenes = async () => {
    try {
      setCargando(true);
      setErrorMsg('');
      const response = await api.get('/ordenes');
      setOrdenes(response.data);
    } catch (error) {
      console.error('Error al cargar órdenes desde el backend:', error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        setErrorMsg('Acceso denegado: Inicia sesión como Administrador para ver las órdenes.');
      } else {
        setErrorMsg('No se pudieron cargar las órdenes desde el servidor.');
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarOrdenes();
  }, []);

  const formatearFecha = (fechaRaw) => {
    if (!fechaRaw) return 'Sin fecha';
    return String(fechaRaw).split('T')[0];
  };

  const obtenerNumeroOrden = (ord) => {
    return ord.numeroOrden || `ORD-${ord.id}`;
  };

  const obtenerCliente = (ord) => {
    return ord.clienteNombre || ord.cliente || ord.usuario?.nombre || 'Cliente';
  };

  const obtenerCorreo = (ord) => {
    return ord.clienteCorreo || ord.email || ord.usuario?.correo || 'No informado';
  };

  const obtenerDireccion = (ord) => {
    return ord.direccionEnvio || ord.direccion || 'Retiro / Despacho estándar';
  };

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
            
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1 className="h2 fw-bold text-dark m-0">Órdenes / Boletas</h1>
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary fw-semibold"
                onClick={cargarOrdenes}
              >
                🔄 Actualizar
              </button>
            </div>

            {cargando ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
                <p className="text-muted small mt-2">Cargando órdenes desde el backend...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-striped align-middle m-0">
                  <thead>
                    <tr className="table-light">
                      <th className="fw-semibold py-2">N° Orden / Boleta</th>
                      <th className="fw-semibold py-2">Fecha</th>
                      <th className="fw-semibold py-2">Cliente</th>
                      <th className="fw-semibold py-2">Estado</th>
                      <th className="fw-semibold py-2 text-end">Monto Total</th>
                      <th className="fw-semibold py-2 text-center" style={{ width: '160px' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.map((ord) => {
                      const estado = ord.estado || 'Completada';
                      return (
                        <tr key={ord.id}>
                          <td className="py-2 text-dark fw-bold small">{obtenerNumeroOrden(ord)}</td>
                          <td className="py-2 text-secondary small">{formatearFecha(ord.fecha || ord.fechaCreacion)}</td>
                          <td className="py-2 text-dark small">{obtenerCliente(ord)}</td>
                          <td className="py-2 small">
                            <span className={`badge ${
                              estado === 'Enviado' || estado === 'Completada' ? 'bg-success-subtle text-success' :
                              estado === 'Pendiente' ? 'bg-warning-subtle text-warning-emphasis' :
                              'bg-primary-subtle text-primary'
                            }`}>
                              {estado}
                            </span>
                          </td>
                          <td className="py-2 text-end fw-bold small">
                            ${Number(ord.total || 0).toLocaleString('es-CL')} CLP
                          </td>
                          <td className="py-2 text-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-success fw-semibold px-2 py-1 small d-inline-flex align-items-center gap-1"
                              onClick={() => setBoletaSeleccionada(ord)}
                            >
                              <span>📄</span> MOSTRAR BOLETA
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {ordenes.length === 0 && !errorMsg && (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
                          Aún no hay órdenes registradas en el servidor.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </main>
      </div>

      {/* MODAL: MOSTRAR BOLETA */}
      {boletaSeleccionada && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content shadow border-0">
              
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">BOLETA ELECTRÓNICA #{obtenerNumeroOrden(boletaSeleccionada)}</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setBoletaSeleccionada(null)}></button>
              </div>

              <div className="modal-body p-4">
                <div className="d-flex justify-content-between border-bottom pb-3 mb-3">
                  <div>
                    <h4 className="fw-bold text-success m-0">HUERTO HOGAR S.A.</h4>
                    <small className="text-muted d-block">Giro: Venta de Productos Agrícolas u Orgánicos</small>
                    <small className="text-muted d-block">R.U.T.: 76.890.123-K</small>
                    <small className="text-muted d-block">Santiago, Chile</small>
                  </div>
                  <div className="text-end">
                    <span className="badge bg-success fs-6 px-3 py-2 mb-1">ORDEN #{boletaSeleccionada.id}</span>
                    <div className="small fw-semibold text-secondary">BOLETA ELECTRÓNICA</div>
                    <div className="small text-muted">Fecha: {formatearFecha(boletaSeleccionada.fecha || boletaSeleccionada.fechaCreacion)}</div>
                  </div>
                </div>

                <div className="bg-light p-3 rounded mb-3 small">
                  <div className="row">
                    <div className="col-6"><strong>Señor(es):</strong> {obtenerCliente(boletaSeleccionada)}</div>
                    <div className="col-6"><strong>Email:</strong> {obtenerCorreo(boletaSeleccionada)}</div>
                    <div className="col-6 mt-1"><strong>Dirección:</strong> {obtenerDireccion(boletaSeleccionada)}</div>
                    <div className="col-6 mt-1"><strong>Medio de Pago:</strong> Tarjeta / Webpay</div>
                  </div>
                </div>

                <table className="table table-bordered table-sm small mb-3">
                  <thead className="table-light">
                    <tr>
                      <th>Producto / Descripción</th>
                      <th className="text-center">Cant.</th>
                      <th className="text-end">P. Unitario</th>
                      <th className="text-end">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(boletaSeleccionada.items || []).map((it, i) => {
                      const nombreProd = it.nombre || it.producto?.nombre || it.producto || `Producto #${it.productoId || i + 1}`;
                      const cant = Number(it.cantidad || 1);
                      const pUnit = Number(it.precioUnitario || it.precio || 0);
                      const sub = Number(it.subtotal || cant * pUnit);
                      return (
                        <tr key={i}>
                          <td>{nombreProd}</td>
                          <td className="text-center">{cant}</td>
                          <td className="text-end">${pUnit.toLocaleString('es-CL')}</td>
                          <td className="text-end">${sub.toLocaleString('es-CL')}</td>
                        </tr>
                      );
                    })}
                    {(!boletaSeleccionada.items || boletaSeleccionada.items.length === 0) && (
                      <tr>
                        <td colSpan="4" className="text-center text-muted">Detalle de ítems no disponible para esta orden.</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                <div className="d-flex justify-content-end">
                  <div className="w-50">
                    <div className="d-flex justify-content-between border-bottom py-1 small">
                      <span>Monto Neto:</span>
                      <span>${Math.round(Number(boletaSeleccionada.total || 0) / 1.19).toLocaleString('es-CL')} CLP</span>
                    </div>
                    <div className="d-flex justify-content-between border-bottom py-1 small">
                      <span>I.V.A. (19%):</span>
                      <span>${(Number(boletaSeleccionada.total || 0) - Math.round(Number(boletaSeleccionada.total || 0) / 1.19)).toLocaleString('es-CL')} CLP</span>
                    </div>
                    <div className="d-flex justify-content-between py-2 h5 fw-bold text-dark">
                      <span>TOTAL:</span>
                      <span>${Number(boletaSeleccionada.total || 0).toLocaleString('es-CL')} CLP</span>
                    </div>
                  </div>
                </div>

              </div>

              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-outline-primary btn-sm fw-semibold"
                  onClick={() => window.print()}
                >
                  🖨️ Imprimir Boleta
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-sm" 
                  onClick={() => setBoletaSeleccionada(null)}
                >
                  Cerrar
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}