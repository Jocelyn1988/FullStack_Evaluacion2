import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';

const regionesYComunas = {
  'Región Metropolitana de Santiago': ['Santiago', 'Providencia', 'Las Condes', 'Maipú', 'La Florida', 'Puente Alto', 'Ñuñoa', 'San Bernardo', 'La Pintana'],
  'Región de Valparaíso': ['Valparaíso', 'Viña del Mar', 'Quilpué', 'Villa Alemana', 'San Antonio', 'Quillota'],
  'Región del Biobío': ['Concepción', 'Talcahuano', 'Los Ángeles', 'Chiguayante', 'Coronel', 'San Pedro de la Paz'],
  'Región de La Araucanía': ['Temuco', 'Padre Las Casas', 'Villarrica', 'Pucón', 'Angol', 'Teodoro Schmidt'],
  'Región de Los Lagos': ['Puerto Montt', 'Osorno', 'Castro', 'Ancud', 'Puerto Varas', 'Quellón', 'Quemchi'],
  'Región del Maule': ['Talca', 'Curicó', 'Linares', 'Constitución', 'Cauquenes'],
  'Región de Coquimbo': ['La Serena', 'Coquimbo', 'Ovalle', 'Illapel'],
  'Región de Antofagasta': ['Antofagasta', 'Calama', 'Tocopilla', 'Mejillones']
};

export default function RegistrarUsuario() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    confirmarCorreo: '',
    password: '',
    confirmarPassword: '',
    telefono: '',
    region: '',
    comuna: ''
  });

  const [errorMsg, setErrorMsg] = useState('');
  const [exitoMsg, setExitoMsg] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'region') {
      setFormData({ ...formData, region: value, comuna: '' });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setExitoMsg('');

    if (!formData.nombre.trim()) {
      setErrorMsg('Por favor ingresa tu nombre completo.');
      return;
    }

    if (formData.correo.trim().toLowerCase() !== formData.confirmarCorreo.trim().toLowerCase()) {
      setErrorMsg('Los correos electrónicos no coinciden.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (formData.password !== formData.confirmarPassword) {
      setErrorMsg('Las contraseñas no coinciden.');
      return;
    }

    if (!formData.region || !formData.comuna) {
      setErrorMsg('Por favor selecciona tu región y comuna.');
      return;
    }

    setCargando(true);
    try {
      const partesNombre = formData.nombre.trim().split(' ');
      const nombrePila = partesNombre[0] || '';
      const apellidos = partesNombre.slice(1).join(' ') || '';

      const payload = {
        nombre: nombrePila,
        apellidos: apellidos,
        correo: formData.correo.trim().toLowerCase(),
        password: formData.password,
        region: formData.region,
        comuna: formData.comuna,
        direccion: `${formData.comuna}, ${formData.region}`,
        rol: 'CLIENTE'
      };

      await api.post('/auth/register', payload);

      setExitoMsg('¡Usuario registrado exitosamente! Redirigiendo al inicio de sesión...');
      setTimeout(() => {
        navigate('/iniciar_sesion');
      }, 1500);
    } catch (error) {
      console.error('Error al registrar usuario:', error);
      if (error.response) {
        const mensajeBackend =
          typeof error.response.data === 'string'
            ? error.response.data
            : error.response.data?.message || 'No se pudo completar el registro.';
        setErrorMsg(mensajeBackend);
      } else {
        setErrorMsg('Error al conectar con el servidor. Verifica que el backend esté encendido en el puerto 8080.');
      }
    } finally {
      setCargando(false);
    }
  };

  const comunasDisponibles = formData.region ? regionesYComunas[formData.region] || [] : [];

  return (
    <>
      <Navbar />

      <main className="container my-5 pagina-interior">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8 col-lg-6">
            <div className="card shadow-sm border-0 p-4 p-md-5 bg-white rounded-3">
              <h1 className="h3 fw-bold text-center mb-4">NUEVO USUARIO</h1>

              {errorMsg && (
                <div className="alert alert-danger py-2 small" role="alert">
                  {errorMsg}
                </div>
              )}

              {exitoMsg && (
                <div className="alert alert-success py-2 small" role="alert">
                  {exitoMsg}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Nombre completo</label>
                  <input
                    type="text"
                    name="nombre"
                    className="form-control"
                    placeholder="Ej: Nombre Apellido"
                    value={formData.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Correo electrónico</label>
                    <input
                      type="email"
                      name="correo"
                      className="form-control"
                      placeholder="usuario@huertohogar.cl"
                      value={formData.correo}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Confirme correo electrónico</label>
                    <input
                      type="email"
                      name="confirmarCorreo"
                      className="form-control"
                      placeholder="usuario@huertohogar.cl"
                      value={formData.confirmarCorreo}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Ingrese la contraseña</label>
                    <input
                      type="password"
                      name="password"
                      className="form-control"
                      placeholder="••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Confirme la contraseña</label>
                    <input
                      type="password"
                      name="confirmarPassword"
                      className="form-control"
                      placeholder="••••••"
                      value={formData.confirmarPassword}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Teléfono</label>
                  <input
                    type="tel"
                    name="telefono"
                    className="form-control"
                    placeholder="+56 9 1234 5678"
                    value={formData.telefono}
                    onChange={handleChange}
                  />
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Selecciona la región</label>
                    <select
                      name="region"
                      className="form-select"
                      value={formData.region}
                      onChange={handleChange}
                      required
                    >
                      <option value="">-- Seleccionar --</option>
                      {Object.keys(regionesYComunas).map((reg) => (
                        <option key={reg} value={reg}>
                          {reg}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12 col-md-6">
                    <label className="form-label small fw-semibold">Selecciona la comuna</label>
                    <select
                      name="comuna"
                      className="form-select"
                      value={formData.comuna}
                      onChange={handleChange}
                      disabled={!formData.region}
                      required
                    >
                      <option value="">-- Seleccionar --</option>
                      {comunasDisponibles.map((com) => (
                        <option key={com} value={com}>
                          {com}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="row g-3">
                  <div className="col-6">
                    <Link to="/" className="btn btn-outline-secondary w-100 fw-semibold">
                      Volver
                    </Link>
                  </div>
                  <div className="col-6">
                    <button
                      type="submit"
                      disabled={cargando}
                      className="btn btn-success w-100 fw-bold text-uppercase"
                    >
                      {cargando ? 'Registrando...' : 'REGISTRAR'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}