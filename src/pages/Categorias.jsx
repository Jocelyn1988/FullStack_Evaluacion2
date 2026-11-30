import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';

export default function Categorias() {
  const [todasLasCategorias, setTodasLasCategorias] = useState([]);
  const [listaProductos, setListaProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  const infoCategorias = {
    "Frutas Frescas": {
      icono: "🍎",
      descripcion: "Frutas seleccionadas de temporada, dulces y cosechadas en su punto óptimo.",
      colorBorde: "border-danger-subtle"
    },
    "Verduras Orgánicas": {
      icono: "🥬",
      descripcion: "Cultivadas de forma limpia y sustentable, libres de pesticidas sintéticos.",
      colorBorde: "border-success-subtle"
    },
    "Productos Orgánicos": {
      icono: "🍯",
      descripcion: "Alimentos naturales, granos integrales y miel pura de productores locales.",
      colorBorde: "border-warning-subtle"
    },
    "Productos Lácteos": {
      icono: "🥛",
      descripcion: "Lácteos frescos pasteurizados y elaborados tradicionalmente en el campo.",
      colorBorde: "border-primary-subtle"
    }
  };

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        const resProductos = await api.get('/productos');
        const prods = Array.isArray(resProductos.data) ? resProductos.data : [];
        setListaProductos(prods);

        // Obtener categorías únicas presentes en los productos del backend
        const categoriasProductos = [...new Set(prods.map((p) => p.categoria || 'General'))];

        // Intentar obtener también categorías desde el endpoint /categorias si está disponible
        let nombresBackend = [];
        try {
          const resCategorias = await api.get('/categorias');
          if (Array.isArray(resCategorias.data)) {
            nombresBackend = resCategorias.data
              .filter((c) => c.estado === 'Activa' || !c.estado)
              .map((c) => c.nombre || c);
          }
        } catch {
          // Si no existe endpoint /categorias, continúa solo con las de productos
        }

        const unificadas = [...new Set([...categoriasProductos, ...nombresBackend])];
        setTodasLasCategorias(unificadas);
        setErrorCarga('');
      } catch (error) {
        console.error('Error al cargar categorías desde el backend:', error);
        setErrorCarga('No se pudieron cargar las categorías. Verifica que el servidor backend esté activo.');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  return (
    <>
      <Navbar />

      <main className="container my-5 py-2">
        <div className="text-center mb-5">
          <h1 className="h2 fw-bold text-dark">CATEGORÍAS</h1>
          <p className="text-secondary small">
            Selecciona una sección para explorar los productos de nuestro catálogo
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
            <p className="text-muted mt-2">Cargando categorías desde el servidor...</p>
          </div>
        ) : (
          <div className="row g-4">
            {todasLasCategorias.map((cat) => {
              const info = infoCategorias[cat] || {
                icono: "📦",
                descripcion: "Productos disponibles en nuestra tienda.",
                colorBorde: "border-secondary-subtle"
              };

              const totalItems = listaProductos.filter(
                (p) => (p.categoria || 'General') === cat
              ).length;

              return (
                <div className="col-12 col-md-6 col-lg-3" key={cat}>
                  <div className={`card h-100 shadow-sm border ${info.colorBorde} p-4 text-center rounded-3 bg-white`}>
                    <div className="display-4 mb-3">{info.icono}</div>
                    <h2 className="h5 fw-bold text-dark mb-2">{cat}</h2>
                    <p className="text-muted small mb-4 flex-grow-1">
                      {info.descripcion}
                    </p>
                    <div className="mb-3">
                      <span className="badge bg-light text-dark border">
                        {totalItems} producto(s)
                      </span>
                    </div>
                    <Link
                      to={`/productos?cat=${encodeURIComponent(cat)}`}
                      className="btn btn-outline-success btn-sm w-100 fw-bold"
                    >
                      Ver {cat} →
                    </Link>
                  </div>
                </div>
              );
            })}

            {todasLasCategorias.length === 0 && !errorCarga && (
              <div className="col-12 text-center py-5">
                <p className="text-muted">No hay categorías disponibles en este momento.</p>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </>
  );
}