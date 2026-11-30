import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import '../css/header.css';

export default function Navbar() {
  const navigate = useNavigate();
  const [totalProductos, setTotalProductos] = useState(0);
  const [usuario, setUsuario] = useState(null);

  const cargarEstadoSesion = () => {
    const rawUser =
      localStorage.getItem('usuario') ||
      localStorage.getItem('user') ||
      localStorage.getItem('usuarioActivo');

    if (rawUser) {
      try {
        setUsuario(JSON.parse(rawUser));
      } catch (e) {
        setUsuario(null);
      }
    } else {
      setUsuario(null);
    }
  };

  const calcularTotal = () => {
    const guardados = localStorage.getItem('carrito');
    if (guardados) {
      try {
        const carrito = JSON.parse(guardados);
        const count = carrito.reduce((acc, item) => acc + item.cantidad, 0);
        setTotalProductos(count);
      } catch (e) {
        setTotalProductos(0);
      }
    } else {
      setTotalProductos(0);
    }
  };

  useEffect(() => {
    calcularTotal();
    cargarEstadoSesion();

    const actualizarTodo = () => {
      calcularTotal();
      cargarEstadoSesion();
    };

    window.addEventListener('carritoActualizado', calcularTotal);
    window.addEventListener('sesionActualizada', cargarEstadoSesion);
    window.addEventListener('storage', actualizarTodo);

    return () => {
      window.removeEventListener('carritoActualizado', calcularTotal);
      window.removeEventListener('sesionActualizada', cargarEstadoSesion);
      window.removeEventListener('storage', actualizarTodo);
    };
  }, []);

  const handleCerrarSesion = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    localStorage.removeItem('user');
    localStorage.removeItem('usuarioActivo');
    localStorage.removeItem('carrito');
    setUsuario(null);
    setTotalProductos(0);
    window.dispatchEvent(new Event('sesionActualizada'));
    window.dispatchEvent(new Event('carritoActualizado'));
    navigate('/iniciar_sesion');
  };

  return (
    <>
      <div className="bg-light border-bottom py-1">
        <div className="container d-flex justify-content-end align-items-center gap-2 small">
          {usuario ? (
            <>
              <Link
                to={usuario.rol === 'ADMIN' ? '/admin' : '/perfil'}
                className="top-bar-link fw-semibold"
              >
                👤 {usuario.rol === 'ADMIN' ? 'Panel Admin' : `Mi Perfil (${usuario.nombre || usuario.correo})`}
              </Link>
              <span className="text-secondary">|</span>
              <button
                type="button"
                onClick={handleCerrarSesion}
                className="btn btn-link btn-sm top-bar-link text-danger p-0 text-decoration-none"
              >
                Cerrar sesión
              </button>
            </>
          ) : (
            <>
              <Link to="/iniciar_sesion" className="top-bar-link">Iniciar sesión</Link>
              <span className="text-secondary">|</span>
              <Link to="/registrar_usuario" className="top-bar-link">Registrar usuario</Link>
            </>
          )}
        </div>
      </div>

      <header className="bg-white border-bottom shadow-sm">
        <nav className="navbar navbar-expand-md navbar-light py-3">
          <div className="container">
            <Link to="/" className="navbar-brand d-flex align-items-center m-0 text-decoration-none">
              <h1 className="logo-titulo m-0">Huerto Hogar</h1>
            </Link>

            <button
              className="navbar-toggler"
              type="button"
              data-bs-toggle="collapse"
              data-bs-target="#menuPrincipal"
              aria-controls="menuPrincipal"
              aria-expanded="false"
              aria-label="Abrir navegación"
            >
              <span className="navbar-toggler-icon"></span>
            </button>

            <div className="collapse navbar-collapse justify-content-between" id="menuPrincipal">
              <ul className="navbar-nav mx-auto my-3 my-md-0 gap-md-2 text-center align-items-center">
                <li className="nav-item">
                  <Link to="/" className="nav-link-custom">Home</Link>
                </li>
                <li className="nav-item">
                  <Link to="/categorias" className="nav-link-custom">Categorías</Link>
                </li>
                <li className="nav-item">
                  <Link to="/productos" className="nav-link-custom">Productos</Link>
                </li>
                <li className="nav-item">
                  <Link to="/ofertas" className="nav-link-custom text-danger fw-bold">
                    🔥 Ofertas
                  </Link>
                </li>
                <li className="nav-item">
                  <Link to="/nosotros" className="nav-link-custom">Nosotros</Link>
                </li>
                <li className="nav-item">
                  <Link to="/blogs" className="nav-link-custom">Blogs</Link>
                </li>
                <li className="nav-item">
                  <Link to="/contacto" className="nav-link-custom">Contacto</Link>
                </li>
              </ul>

              <div className="text-center">
                <Link to="/carrito" className="btn-carrito-custom shadow-sm text-decoration-none">
                  🛒 Carrito ({totalProductos})
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </header>
    </>
  );
}