import React, { useState, useEffect } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import api from '../api/axiosConfig';
import '../css/admin.css';

export default function AdminPerfil() {
  const leerSesionInicial = () => {
    try {
      const sesionRaw =
        localStorage.getItem('usuario') ||
        localStorage.getItem('user') ||
        localStorage.getItem('usuarioActivo');
      const perfilExtraRaw = localStorage.getItem('admin_perfil');

      const sesion = sesionRaw ? JSON.parse(sesionRaw) : {};
      const extra = perfilExtraRaw ? JSON.parse(perfilExtraRaw) : {};

      return {
        id: sesion.id || extra.id || null,
        nombre: sesion.nombre || extra.nombre || 'Administrador Huerto Hogar',
        email: sesion.correo || sesion.email || extra.email || 'admin@huertohogar.cl',
        telefono: sesion.telefono || extra.telefono || '+56 9 8765 4321',
        rol: sesion.rol || extra.rol || 'ADMIN',
        region: sesion.region || extra.region || 'Región Metropolitana de Santiago',
        comuna: sesion.comuna || extra.comuna || 'Santiago'
      };
    } catch (e) {
      console.error('Error al leer datos de sesión:', e);
      return {
        id: null,
        nombre: 'Administrador Huerto Hogar',
        email: 'admin@huertohogar.cl',
        telefono: '+56 9 8765 4321',
        rol: 'ADMIN',
        region: 'Región Metropolitana de Santiago',
        comuna: 'Santiago'
      };
    }
  };

  const [perfil, setPerfil] = useState(leerSesionInicial);
  const [editando, setEditando] = useState(false);
  const [formData, setFormData] = useState(leerSesionInicial);
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState(false);

  // Sincronizar con el usuario autenticado en el backend al cargar
  useEffect(() => {
    const cargarPerfilBackend = async () => {
      try {
        const res = await api.get('/usuarios');
        if (Array.isArray(res.data)) {
          const actual = res.data.find(
            (u) =>
              (perfil.id && String(u.id) === String(perfil.id)) ||
              (u.correo || u.email)?.toLowerCase() === perfil.email?.toLowerCase()
          );

          if (actual) {
            const actualizado = {
              ...perfil,
              id: actual.id,
              nombre: actual.nombre || perfil.nombre,
              email: actual.correo || actual.email || perfil.email,
              telefono: actual.telefono || perfil.telefono,
              rol: actual.rol || perfil.rol,
              region: actual.region || perfil.region,
              comuna: actual.comuna || perfil.comuna
            };
            setPerfil(actualizado);
            setFormData(actualizado);
          }
        }
      } catch {
        // Si el endpoint /usuarios no está habilitado o no responde, mantiene los datos de sesión
      }
    };

    cargarPerfilBackend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleGuardar = async (e) => {
    e.preventDefault();
    setGuardando(true);

    try {
      // Si el usuario tiene ID en BD, intentar actualizar en Spring Boot
      if (formData.id) {
        try {
          await api.put(`/usuarios/${formData.id}`, {
            nombre: formData.nombre.trim(),
            correo: formData.email.trim(),
            telefono: formData.telefono.trim(),
            region: formData.region.trim(),
            comuna: formData.comuna.trim(),
            rol: formData.rol
          });
        } catch {
          // Respaldo local si el backend no expone PUT /usuarios/{id} para perfil
        }
      }

      setPerfil(formData);
      localStorage.setItem('admin_perfil', JSON.stringify(formData));

      // Actualizar también la sesión activa para mantener consistencia en toda la app
      const sesionActual = JSON.parse(localStorage.getItem('usuario') || '{}');
      if (sesionActual && Object.keys(sesionActual).length > 0) {
        const sesionActualizada = {
          ...sesionActual,
          nombre: formData.nombre.trim(),
          correo: formData.email.trim(),
          telefono: formData.telefono.trim(),
          region: formData.region.trim(),
          comuna: formData.comuna.trim()
        };
        localStorage.setItem('usuario', JSON.stringify(sesionActualizada));
        window.dispatchEvent(new Event('storage'));
      }

      setEditando(false);
      setMensaje('¡Perfil actualizado correctamente!');
      setTimeout(() => setMensaje(''), 3000);
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="d-flex flex-column vh-100 bg-light">
      <header className="bg-dark text-white px-3 py-2 d-flex align-items-center">
        <span className="fw-semibold small">Huerto Hogar | Panel Admin</span>
      </header>

      <div className="d-flex flex-grow-1 overflow-hidden">
        <AdminSidebar />

        <main className="flex-grow-1 p-4 overflow-auto">
          <div className="card shadow-sm border rounded-0 bg-white p-4" style={{ maxWidth: '800px' }}>
            
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h1 className="h2 fw-bold text-dark m-0">Perfil de Administrador</h1>
              {!editando && (
                <button 
                  type="button" 
                  className="btn btn-primary fw-semibold btn-sm"
                  onClick={() => setEditando(true)}
                >
                  ✏️ Editar Perfil
                </button>
              )}
            </div>

            {mensaje && (
              <div className="alert alert-success py-2 small mb-4" role="alert">
                {mensaje}
              </div>
            )}

            {!editando ? (
              <div className="row g-3">
                <div className="col-12 text-center mb-3">
                  <div className="display-1">👤</div>
                  <h3 className="h4 fw-bold text-dark mt-2">{perfil.nombre}</h3>
                  <span className="badge bg-primary text-white">{perfil.rol}</span>
                </div>

                <div className="col-12 col-md-6">
                  <label className="text-secondary small fw-semibold">Correo Electrónico</label>
                  <p className="fw-medium text-dark">{perfil.email}</p>
                </div>

                <div className="col-12 col-md-6">
                  <label className="text-secondary small fw-semibold">Teléfono</label>
                  <p className="fw-medium text-dark">{perfil.telefono}</p>
                </div>

                <div className="col-12 col-md-6">
                  <label className="text-secondary small fw-semibold">Región</label>
                  <p className="fw-medium text-dark">{perfil.region}</p>
                </div>

                <div className="col-12 col-md-6">
                  <label className="text-secondary small fw-semibold">Comuna</label>
                  <p className="fw-medium text-dark">{perfil.comuna}</p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleGuardar}>
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Nombre Completo</label>
                    <input
                      type="text"
                      className="form-control"
                      name="nombre"
                      value={formData.nombre}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Correo Electrónico</label>
                    <input
                      type="email"
                      className="form-control"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Teléfono</label>
                    <input
                      type="text"
                      className="form-control"
                      name="telefono"
                      value={formData.telefono}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Región</label>
                    <input
                      type="text"
                      className="form-control"
                      name="region"
                      value={formData.region}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Comuna</label>
                    <input
                      type="text"
                      className="form-control"
                      name="comuna"
                      value={formData.comuna}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-12 d-flex gap-2 mt-4">
                    <button type="submit" disabled={guardando} className="btn btn-success fw-bold">
                      {guardando ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => {
                        setFormData({ ...perfil });
                        setEditando(false);
                      }}
                    >
                      Cancelar
                    </button>
                  </div>
                </div>
              </form>
            )}

          </div>
        </main>
      </div>
    </div>
  );
}