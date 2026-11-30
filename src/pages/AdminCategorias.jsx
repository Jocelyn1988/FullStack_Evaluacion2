import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../api/axiosConfig';
import { categoriasIniciales } from '../data/categorias';
import '../css/admin.css';

export default function AdminCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [productosBackend, setProductosBackend] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [usaApiCategorias, setUsaApiCategorias] = useState(false);

  const [mostrarModalNueva, setMostrarModalNueva] = useState(false);
  const [nuevaCategoria, setNuevaCategoria] = useState({ nombre: '', descripcion: '', estado: 'Activa' });
  const [categoriaEditando, setCategoriaEditando] = useState(null);

  useEffect(() => {
    const cargarDatos = async () => {
      setCargando(true);

      // 1. Obtener productos reales desde el backend para el conteo por categoría
      let prods = [];
      try {
        const resProds = await api.get('/productos');
        prods = Array.isArray(resProds.data) ? resProds.data : [];
        setProductosBackend(prods);
      } catch (error) {
        console.error('Error al cargar productos desde backend:', error);
      }

      // 2. Intentar cargar categorías desde /api/v1/categorias; si no existe, usar respaldo local + categorías de BD
      try {
        const resCats = await api.get('/categorias');
        if (Array.isArray(resCats.data)) {
          setCategorias(resCats.data);
          setUsaApiCategorias(true);
          setCargando(false);
          return;
        }
      } catch {
        setUsaApiCategorias(false);
      }

      // Respaldo combinado: categorías guardadas + categorías existentes en productos de BD
      let base = [];
      try {
        const guardadas = localStorage.getItem('categorias_registradas');
        base = guardadas ? JSON.parse(guardadas) : [...categoriasIniciales];
      } catch {
        base = [...categoriasIniciales];
      }

      const nombresExistentes = new Set(base.map((c) => c.nombre));
      prods.forEach((p, idx) => {
        const catNombre = p.categoria || 'General';
        if (!nombresExistentes.has(catNombre)) {
          nombresExistentes.add(catNombre);
          base.push({
            id: 1000 + idx,
            nombre: catNombre,
            descripcion: 'Categoría registrada en catálogo',
            estado: 'Activa'
          });
        }
      });

      localStorage.setItem('categorias_registradas', JSON.stringify(base));
      setCategorias(base);
      setCargando(false);
    };

    cargarDatos();
  }, []);

  const guardarLocal = (nuevaLista) => {
    setCategorias(nuevaLista);
    localStorage.setItem('categorias_registradas', JSON.stringify(nuevaLista));
  };

  // Acción: Crear Nueva Categoría
  const handleCrearCategoria = async (e) => {
    e.preventDefault();
    if (!nuevaCategoria.nombre.trim()) return;

    setGuardando(true);
    const payload = {
      nombre: nuevaCategoria.nombre.trim(),
      descripcion: nuevaCategoria.descripcion.trim() || 'Sin descripción',
      estado: nuevaCategoria.estado
    };

    try {
      if (usaApiCategorias) {
        const res = await api.post('/categorias', payload);
        setCategorias((prev) => [res.data, ...prev]);
      } else {
        guardarLocal([{ id: Date.now(), ...payload }, ...categorias]);
      }
      setNuevaCategoria({ nombre: '', descripcion: '', estado: 'Activa' });
      setMostrarModalNueva(false);
    } catch (error) {
      console.error('Error al crear categoría:', error);
    } finally {
      setGuardando(false);
    }
  };

  // Acción: Guardar Edición
  const handleGuardarEdicion = async (e) => {
    e.preventDefault();
    setGuardando(true);

    try {
      if (usaApiCategorias) {
        const res = await api.put(`/categorias/${categoriaEditando.id}`, categoriaEditando);
        setCategorias((prev) =>
          prev.map((cat) => (cat.id === categoriaEditando.id ? res.data : cat))
        );
      } else {
        const modificadas = categorias.map((cat) =>
          cat.id === categoriaEditando.id ? categoriaEditando : cat
        );
        guardarLocal(modificadas);
      }
      setCategoriaEditando(null);
    } catch (error) {
      console.error('Error al editar categoría:', error);
    } finally {
      setGuardando(false);
    }
  };

  // Acción: Eliminar Categoría
  const handleEliminar = async (id, nombre) => {
    if (!window.confirm(`¿Estás seguro de eliminar la categoría "${nombre}"?`)) return;

    try {
      if (usaApiCategorias) {
        await api.delete(`/categorias/${id}`);
        setCategorias((prev) => prev.filter((cat) => cat.id !== id));
      } else {
        guardarLocal(categorias.filter((cat) => cat.id !== id));
      }
    } catch (error) {
      console.error('Error al eliminar categoría:', error);
    }
  };

  return (
    <div className="d-flex flex-column vh-100 bg-light">
      {/* Header Admin */}
      <header className="bg-dark text-white px-3 py-2 d-flex align-items-center">
        <span className="fw-semibold small">Huerto Hogar | Panel Admin</span>
      </header>

      <div className="d-flex flex-grow-1 overflow-hidden">
        {/* Sidebar Reutilizable */}
        <AdminSidebar />

        {/* Panel Central */}
        <main className="flex-grow-1 p-4 overflow-auto">
          <div className="card shadow-sm border rounded-0 bg-white p-4">
            
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h1 className="h2 fw-bold text-dark m-0">Categorías</h1>
                <p className="text-secondary small m-0">
                  Recuento de productos sincronizado con el servidor
                </p>
              </div>
              
              <button 
                type="button" 
                className="btn btn-dark text-uppercase fw-semibold"
                onClick={() => setMostrarModalNueva(true)}
              >
                NUEVA CATEGORÍA
              </button>
            </div>

            {/* TABLA DE CATEGORÍAS */}
            {cargando ? (
              <div className="text-center py-5">
                <div className="spinner-border text-success" role="status"></div>
                <p className="text-muted small mt-2">Cargando categorías...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm table-striped align-middle m-0">
                  <thead>
                    <tr className="table-light">
                      <th className="fw-semibold py-2">ID</th>
                      <th className="fw-semibold py-2">Nombre de Categoría</th>
                      <th className="fw-semibold py-2">Descripción</th>
                      <th className="fw-semibold py-2">Productos Asociados</th>
                      <th className="fw-semibold py-2">Estado</th>
                      <th className="fw-semibold py-2 text-center" style={{ width: '130px' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categorias.map((cat) => {
                      const totalProds = productosBackend.filter(
                        (p) => (p.categoria || 'General') === cat.nombre
                      ).length;
                      return (
                        <tr key={cat.id}>
                          <td className="py-2 text-secondary small">#{cat.id}</td>
                          <td className="py-2 text-dark small fw-bold">{cat.nombre}</td>
                          <td className="py-2 text-secondary small">{cat.descripcion}</td>
                          <td className="py-2 small">
                            <span className="badge bg-light text-dark border">
                              {totalProds} producto(s)
                            </span>
                          </td>
                          <td className="py-2 small">
                            <span className={`badge ${cat.estado === 'Activa' ? 'bg-success-subtle text-success' : 'bg-secondary-subtle text-secondary'}`}>
                              {cat.estado}
                            </span>
                          </td>
                          <td className="py-2 text-center">
                            <div className="d-flex justify-content-center gap-2">
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-primary px-2 py-0"
                                title="Editar categoría"
                                onClick={() => setCategoriaEditando({ ...cat })}
                              >
                                ✏️
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger px-2 py-0"
                                title="Eliminar categoría"
                                onClick={() => handleEliminar(cat.id, cat.nombre)}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {categorias.length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-4 text-muted">
                          No hay categorías registradas.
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

      {/* MODAL: NUEVA CATEGORÍA */}
      {mostrarModalNueva && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">NUEVA CATEGORÍA</h5>
                <button type="button" className="btn-close" onClick={() => setMostrarModalNueva(false)}></button>
              </div>
              <form onSubmit={handleCrearCategoria}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre de la Categoría</label>
                    <input
                      type="text"
                      className="form-control"
                      value={nuevaCategoria.nombre}
                      onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, nombre: e.target.value })}
                      placeholder="Ej: Frutos Secos"
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={nuevaCategoria.descripcion}
                      onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, descripcion: e.target.value })}
                      placeholder="Descripción de la categoría..."
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Estado</label>
                    <select
                      className="form-select"
                      value={nuevaCategoria.estado}
                      onChange={(e) => setNuevaCategoria({ ...nuevaCategoria, estado: e.target.value })}
                    >
                      <option value="Activa">Activa</option>
                      <option value="Inactiva">Inactiva</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setMostrarModalNueva(false)}>
                    Cancelar
                  </button>
                  <button type="submit" disabled={guardando} className="btn btn-success btn-sm fw-bold">
                    {guardando ? 'Guardando...' : 'Guardar Categoría'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: EDITAR CATEGORÍA */}
      {categoriaEditando && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content shadow">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">EDITAR CATEGORÍA</h5>
                <button type="button" className="btn-close" onClick={() => setCategoriaEditando(null)}></button>
              </div>
              <form onSubmit={handleGuardarEdicion}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Nombre de la Categoría</label>
                    <input
                      type="text"
                      className="form-control"
                      value={categoriaEditando.nombre}
                      onChange={(e) => setCategoriaEditando({ ...categoriaEditando, nombre: e.target.value })}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Descripción</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={categoriaEditando.descripcion}
                      onChange={(e) => setCategoriaEditando({ ...categoriaEditando, descripcion: e.target.value })}
                    ></textarea>
                  </div>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold">Estado</label>
                    <select
                      className="form-select"
                      value={categoriaEditando.estado}
                      onChange={(e) => setCategoriaEditando({ ...categoriaEditando, estado: e.target.value })}
                    >
                      <option value="Activa">Activa</option>
                      <option value="Inactiva">Inactiva</option>
                    </select>
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setCategoriaEditando(null)}>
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