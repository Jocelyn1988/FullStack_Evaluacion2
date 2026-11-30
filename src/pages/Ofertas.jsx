import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';
import '../css/productos.css';

export default function Ofertas() {
  const [productosEnOferta, setProductosEnOferta] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    const cargarOfertas = async () => {
      try {
        setCargando(true);
        const response = await api.get('/productos');
        const prods = Array.isArray(response.data) ? response.data : [];

        // Si el backend envía flag enOferta, filtra por él; si no, selecciona productos destacados con stock
        const marcados = prods.filter((p) => p.enOferta);
        const seleccion = marcados.length > 0 ? marcados : prods.filter((p) => p.stock > 0).slice(0, 4);

        const conDescuento = seleccion.map((p) => {
          const precioActual = Number(p.precio) || 0;
          const precioAntes = p.precioOriginal
            ? Number(p.precioOriginal)
            : Math.round(precioActual * 1.2);
          return {
            ...p,
            precioActual,
            precioAntes,
            etiquetaDescuento: p.descuento || '-20%'
          };
        });

        setProductosEnOferta(conDescuento);
        setErrorCarga('');
      } catch (error) {
        console.error('Error al cargar ofertas desde el backend:', error);
        setErrorCarga('No se pudieron cargar las ofertas. Verifica que el servidor backend esté activo.');
      } finally {
        setCargando(false);
      }
    };

    cargarOfertas();
  }, []);

  const formatearPrecio = (valor) => {
    return `$${Number(valor || 0).toLocaleString('es-CL')}`;
  };

  return (
    <>
      <Navbar />

      <main className="container my-5">
        {/* Banner de Ofertas */}
        <div className="bg-success text-white p-4 p-md-5 rounded-3 mb-5 text-center shadow-sm">
          <span className="badge bg-warning text-dark fw-bold px-3 py-2 text-uppercase mb-2">
            Promociones de Temporada
          </span>
          <h1 className="display-5 fw-bold mb-2">OFERTAS IMPERDIBLES</h1>
          <p className="lead m-0 text-white-50">
            Aprovecha los mejores descuentos en productos frescos y orgánicos directamente del campo a tu hogar.
          </p>
        </div>

        {errorCarga && (
          <div className="alert alert-danger text-center" role="alert">
            {errorCarga}
          </div>
        )}

        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="text-muted mt-2">Cargando ofertas desde el servidor...</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
            {productosEnOferta.map((prod) => (
              <div className="col" key={prod.id}>
                <div className="card h-100 shadow-sm border tarjeta-producto-catalogo p-3 text-center position-relative d-flex flex-column justify-content-between">
                  <div>
                    {/* Insignia de descuento */}
                    <span className="position-absolute top-0 end-0 m-3 badge bg-danger fw-bold fs-6 shadow-sm">
                      {prod.etiquetaDescuento}
                    </span>

                    <Link to={`/detalle_producto?id=${prod.id}`}>
                      <img 
                        src={prod.imagen} 
                        alt={prod.nombre} 
                        className="card-img-top img-catalogo mb-3" 
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/180'; }}
                      />
                    </Link>

                    <div className="card-body p-0">
                      <span className="badge bg-light text-secondary border w-auto mx-auto mb-2 small">
                        {prod.categoria || 'General'}
                      </span>
                      
                      <h4 className="h6 m-0 mb-2">
                        <Link to={`/detalle_producto?id=${prod.id}`} className="text-decoration-none titulo-producto-link">
                          {prod.nombre}
                        </Link>
                      </h4>

                      {/* Precios: Original tachado y precio real de BD */}
                      <div className="mb-2">
                        <span className="text-muted text-decoration-line-through small d-block">
                          {formatearPrecio(prod.precioAntes)}
                        </span>
                        <span className="precio-producto-texto fw-bold text-danger fs-5">
                          {formatearPrecio(prod.precioActual)}
                        </span>
                      </div>

                      <small className="d-block text-muted">
                        Stock: {prod.stock} un.
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {productosEnOferta.length === 0 && !errorCarga && (
              <div className="col-12 text-center py-5">
                <p className="text-muted">Por el momento no hay productos con descuento activo.</p>
                <Link to="/productos" className="btn btn-outline-success">
                  Ver todos los productos
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}