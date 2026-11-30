import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import Home from './pages/Home';
import Productos from './pages/Productos';
import DetalleProducto from './pages/DetalleProducto';
import Nosotros from './pages/Nosotros';
import Blogs from './pages/Blogs';
import Contacto from './pages/Contacto';
import Carrito from './pages/Carrito';
import IniciarSesion from './pages/IniciarSesion';
import RegistrarUsuario from './pages/RegistrarUsuario';
import Perfil from './pages/Perfil';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsuarios from './pages/AdminUsuarios';
import AdminCategorias from './pages/AdminCategorias';
import AdminReportes from './pages/AdminReportes';
import AdminPerfil from './pages/AdminPerfil';
import Categorias from './pages/Categorias';
import Checkout from './pages/Checkout';
import PagoExitoso from './pages/PagoExitoso';
import PagoError from './pages/PagoError';
import Ofertas from './pages/Ofertas';
import AdminOrdenes from './pages/AdminOrdenes';
import AdminProductos from './pages/AdminProductos';

const obtenerSesion = () => {
  const token = localStorage.getItem('token');
  if (!token) return { autenticado: false, rol: null };

  try {
    const rawUser =
      localStorage.getItem('usuario') ||
      localStorage.getItem('user') ||
      localStorage.getItem('usuarioActivo');
    const usuario = rawUser ? JSON.parse(rawUser) : {};
    return {
      autenticado: true,
      rol: (usuario.rol || '').toUpperCase()
    };
  } catch {
    return { autenticado: true, rol: '' };
  }
};

function RutaProtegida({ children }) {
  const { autenticado } = obtenerSesion();
  return autenticado ? children : <Navigate to="/iniciar_sesion" replace />;
}

function RutaAdmin({ children }) {
  const { autenticado, rol } = obtenerSesion();
  if (!autenticado) return <Navigate to="/iniciar_sesion" replace />;
  if (rol !== 'ADMIN' && rol !== 'ROLE_ADMIN') return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Tienda y Rutas Públicas */}
        <Route path="/" element={<Home />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/detalle_producto" element={<DetalleProducto />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/iniciar_sesion" element={<IniciarSesion />} />
        <Route path="/registrar_usuario" element={<RegistrarUsuario />} />
        <Route path="/categorias" element={<Categorias />} />
        <Route path="/ofertas" element={<Ofertas />} />

        {/* Rutas Protegidas (Requieren Sesión Iniciada) */}
        <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />
        <Route path="/checkout" element={<RutaProtegida><Checkout /></RutaProtegida>} />
        <Route path="/pago_exitoso" element={<RutaProtegida><PagoExitoso /></RutaProtegida>} />
        <Route path="/pago_error" element={<RutaProtegida><PagoError /></RutaProtegida>} />

        {/* Rutas Protegidas del Administrador (Requieren Rol ADMIN) */}
        <Route path="/admin" element={<RutaAdmin><AdminDashboard /></RutaAdmin>} />
        <Route path="/admin/usuarios" element={<RutaAdmin><AdminUsuarios /></RutaAdmin>} />
        <Route path="/admin/categorias" element={<RutaAdmin><AdminCategorias /></RutaAdmin>} />
        <Route path="/admin/reportes" element={<RutaAdmin><AdminReportes /></RutaAdmin>} />
        <Route path="/admin/perfil" element={<RutaAdmin><AdminPerfil /></RutaAdmin>} />
        <Route path="/admin/ordenes" element={<RutaAdmin><AdminOrdenes /></RutaAdmin>} />
        <Route path="/admin/productos" element={<RutaAdmin><AdminProductos /></RutaAdmin>} />

        {/* Redirección por defecto */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;