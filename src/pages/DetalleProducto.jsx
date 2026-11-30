import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';
import '../css/detalle.css';

export default function DetalleProducto() {
  const [searchParams] = useSearchParams();
  const idProducto = searchParams.get('id');
  const [cantidad, setCantidad] = useState(1);
  const [mensajeExito, setMensajeExito] = useState(false);
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        setCargando(true);
        setErrorCarga('');

        if (idProducto) {
          const response = await api.get(`/productos/${idProducto}`);
          setProducto(response.data);
        } else {
          const response = await api.get('/productos');
          setProducto(response.data?.[0] || null);
        }
      } catch (error) {
        console.error('Error al cargar el detalle del producto:', error);
        setErrorCarga('No se pudo encontrar el producto solicitado en el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [idProducto]);

  const formatearPrecio = (valor) => {
    return `$${Number(valor || 0).toLocaleString('es-CL')}`;
  };

  const handleAgregar = () => {
    if (!producto || producto.stock <= 0) return;

    const carritoActual = JSON.parse(localStorage.getItem('carrito') || '[]');
    const existe = carritoActual.find((item) => String(item.id) === String(producto.id));

    if (existe) {
      if (existe.cantidad + cantidad > producto.stock) {
        alert(`Solo quedan ${producto.stock} unidades disponibles de ${producto.nombre}.`);
        return;
      }
      existe.cantidad += cantidad;
    } else {
      if (cantidad > producto.stock) {
        alert(`Solo quedan ${producto.stock} unidades disponibles de ${producto.nombre}.`);
        return;
      }
      carritoActual.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: Number(producto.precio) || 0,
        cantidad: cantidad,
        imagen: producto.imagen,
        stock: producto.stock
      });
    }

    localStorage.setItem('carrito', JSON.stringify(carritoActual));
    window.dispatchEvent(new Event('carritoActualizado'));

    setMensajeExito(true);
    setTimeout(() => {
      setMensajeExito(false);
    }, 3500);
  };

  if (cargando) {
    return (
      <>
        <Navbar />
        <main className="container my-5 text-center py-5">
          <div className="spinner-border text-success" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          <p className="text-muted mt-2">Cargando detalle del producto...</p>
        </main>
        <Footer />
      </>
    );
  }

  if (errorCarga || !producto) {
    return (
      <>
        <Navbar />
        <main className="container my-5 text-center py-5">
          <div className="alert alert-warning d-inline-block px-4 py-3">
            {errorCarga || 'Producto no disponible.'}
          </div>
          <div className="mt-3">
            <Link to="/productos" className="btn btn-success fw-semibold">
              Volver al catálogo
            </Link>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="container my-4">
        {/* Breadcrumbs dinámicos */}
        <nav aria-label="breadcrumb" className="mb-4">
          <ol className="breadcrumb">
            <li className="breadcrumb-item">
              <Link to="/" className="text-success text-decoration-none">Home</Link>
            </li>
            <li className="breadcrumb-item">
              <Link to={`/productos?cat=${encodeURIComponent(producto.categoria || 'General')}`} className="text-success text-decoration-none">
                {producto.categoria || 'General'}
              </Link>
            </li>
            <li className="breadcrumb-item active" aria-current="page">{producto.nombre}</li>
          </ol>
        </nav>

        <div className="row g-5 align-items-start mb-5">
          <div className="col-12 col-md-6">
            <div className="card border shadow-sm p-2 bg-white rounded-3">
              <img
                src={producto.imagen}
                alt={producto.nombre}
                className="img-fluid rounded-2 imagen-detalle-principal"
                onError={(e) => { e.target.src = 'https://via.placeholder.com/400'; }}
              />
            </div>
          </div>

          <div className="col-12 col-md-6">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h1 className="h2 fw-bold m-0 text-dark">{producto.nombre}</h1>
              <span className="fs-3 fw-bold text-success">{formatearPrecio(producto.precio)}</span>
            </div>

            <p className={`fw-semibold mb-3 ${producto.stock > 0 ? 'text-success' : 'text-danger'}`}>
              {producto.stock > 0 ? `Stock disponible: ${producto.stock} unidades` : 'Producto agotado'}
            </p>

            <p className="text-secondary lh-base mb-4">
              {producto.descripcion}
            </p>

            <hr className="my-4 text-muted" />

            <div className="d-flex align-items-center justify-content-between mb-4">
              <label htmlFor="inputCantidad" className="fw-semibold text-secondary">Cantidad:</label>
              <input
                id="inputCantidad"
                type="number"
                className="form-control text-center w-25"
                min="1"
                max={producto.stock || 1}
                disabled={producto.stock <= 0}
                value={cantidad}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10) || 1;
                  setCantidad(Math.min(Math.max(1, val), producto.stock || 1));
                }}
              />
            </div>

            {mensajeExito && (
              <div className="alert alert-success alert-dismissible fade show mb-3 shadow-sm" role="alert">
                ✅ Se agregaron <strong>{cantidad}</strong> unidad(es) de <strong>{producto.nombre}</strong> al carrito.
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Cerrar"
                  onClick={() => setMensajeExito(false)}
                ></button>
              </div>
            )}

            <button
              type="button"
              disabled={producto.stock <= 0}
              className="btn btn-success btn-lg w-100 fw-bold shadow-sm"
              onClick={handleAgregar}
            >
              {producto.stock > 0 ? 'Añadir al carrito' : 'Sin stock disponible'}
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}