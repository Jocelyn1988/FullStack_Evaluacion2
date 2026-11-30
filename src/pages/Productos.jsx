import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';
import '../css/productos.css';

export default function Productos() {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoriaURL = searchParams.get('cat') || 'Todas';

  const [listaProductos, setListaProductos] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState(categoriaURL);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  // Carga dinámica desde el backend Spring Boot
  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setCargando(true);
        const response = await api.get('/productos');
        setListaProductos(response.data);
        setErrorCarga('');
      } catch (error) {
        console.error('Error al cargar productos desde el backend:', error);
        setErrorCarga('No se pudieron cargar los productos. Verifica que el servidor backend esté activo.');
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, []);

  useEffect(() => {
    setCategoriaActiva(searchParams.get('cat') || 'Todas');
  }, [searchParams]);

  // Obtener categorías únicas según los productos del backend
  const categorias = ['Todas', ...new Set(listaProductos.map((p) => p.categoria || 'General'))];

  // Filtrar productos por categoría
  const productosFiltrados = categoriaActiva === 'Todas'
    ? listaProductos
    : listaProductos.filter((p) => p.categoria === categoriaActiva);

  const handleSeleccionarCategoria = (cat) => {
    setCategoriaActiva(cat);
    if (cat === 'Todas') {
      setSearchParams({});
    } else {
      setSearchParams({ cat });
    }
  };

  const formatearPrecio = (valor) => {
    return `$${Number(valor || 0).toLocaleString('es-CL')}`;
  };

  return (
    <>
      <Navbar />

      <main className="container my-5">
        <h2 className="text-center mb-4 fw-bold seccion-titulo-catalogo">CATÁLOGO DE PRODUCTOS</h2>

        {errorCarga && (
          <div className="alert alert-danger text-center" role="alert">
            {errorCarga}
          </div>
        )}

        {/* Botones de Categorías */}
        <div className="d-flex justify-content-center flex-wrap gap-2 mb-5">
          {categorias.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`btn px-3 py-2 fw-semibold rounded-pill shadow-sm ${
                categoriaActiva === cat
                  ? 'btn-success text-white'
                  : 'btn-outline-success bg-white text-success'
              }`}
              onClick={() => handleSeleccionarCategoria(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Contador */}
        <div className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-2">
          <h3 className="h5 text-secondary fw-semibold m-0">
            Mostrando: <span className="text-success fw-bold">{categoriaActiva}</span>
          </h3>
          <span className="badge bg-secondary">
            {productosFiltrados.length} producto(s)
          </span>
        </div>

        {/* Estado de carga o Grilla de productos */}
        {cargando ? (
          <div className="text-center py-5">
            <div className="spinner-border text-success" role="status">
              <span className="visually-hidden">Cargando...</span>
            </div>
            <p className="text-muted mt-2">Cargando catálogo desde el servidor...</p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
            {productosFiltrados.map((prod) => (
              <div className="col" key={prod.id}>
                <div className="card h-100 shadow-sm border tarjeta-producto-catalogo p-3 text-center d-flex flex-column justify-content-between">
                  <div>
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
                        {prod.categoria}
                      </span>
                      <h4 className="h6 m-0 mb-2">
                        <Link to={`/detalle_producto?id=${prod.id}`} className="text-decoration-none titulo-producto-link">
                          {prod.nombre}
                        </Link>
                      </h4>
                      <div className="precio-producto-texto mb-1 fw-bold text-success">
                        {formatearPrecio(prod.precio)}
                      </div>
                      <small className={`d-block mb-1 ${prod.stock > 0 ? 'text-muted' : 'text-danger fw-bold'}`}>
                        {prod.stock > 0 ? `Stock: ${prod.stock} un.` : 'Agotado'}
                      </small>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {productosFiltrados.length === 0 && !errorCarga && (
              <div className="col-12 text-center py-5">
                <p className="text-muted">No se encontraron productos en esta categoría.</p>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}