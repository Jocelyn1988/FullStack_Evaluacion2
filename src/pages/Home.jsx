import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/axiosConfig';
import '../css/home.css';

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState('');

  useEffect(() => {
    const cargarProductos = async () => {
      try {
        setCargando(true);
        const response = await api.get('/productos');
        setProductos(Array.isArray(response.data) ? response.data : []);
        setErrorCarga('');
      } catch (error) {
        console.error('Error al cargar productos en Home:', error);
        setErrorCarga('No se pudieron cargar los productos destacados desde el servidor.');
      } finally {
        setCargando(false);
      }
    };

    cargarProductos();
  }, []);

  const formatearPrecio = (valor) => {
    return `$${Number(valor || 0).toLocaleString('es-CL')} CLP`;
  };

  return (
    <>
      <Navbar />

      <main className="container my-4">
        {/* Hero Banner */}
        <section className="card border-0 shadow-sm p-4 p-md-5 mb-5 bg-white rounded-3">
          <div className="row align-items-center g-4">
            <div className="col-12 col-md-6">
              <h1 className="display-6 fw-bold mb-3 titulo-hero">TIENDA ONLINE</h1>
              <p className="lead fs-6 text-muted mb-4">
                Nuestra tienda ofrece los mejores productos orgánicos y frescos directamente para tu hogar. ¡Descubre nuestras ofertas especiales descargando nuestro catálogo o visitando la tienda ahora mismo!
              </p>
              <Link to="/productos" className="btn btn-success px-4 py-2 fw-semibold">
                📥 Ver productos
              </Link>
            </div>
            <div className="col-12 col-md-6 text-center">
              <img src="/imagenes/logo.jpg" alt="Logo Huerto Hogar" className="img-fluid rounded-3 hero-img" />
            </div>
          </div>
        </section>

        {/* Sección Institucional */}
        <section className="card border-0 shadow-sm p-4 mb-5 bg-white rounded-3">
          <div className="mb-4">
            <h2 className="h4 titulo-seccion">Enunciado</h2>
            <p className="text-muted m-0">
              HuertoHogar es una tienda online dedicada a llevar la frescura y calidad de los productos del campo directamente a la puerta de nuestros clientes en Chile. Con más de 6 años de experiencia, operamos en más de 9 puntos a lo largo del país, incluyendo ciudades clave como Santiago, Puerto Montt, Villarrica, Nacimiento, Viña del Mar, Valparaíso y Concepción. Nuestra misión es conectar a las familias chilenas con el campo, promoviendo un estilo de vida saludable y sostenible.
            </p>
          </div>

          <div className="mb-4">
            <h2 className="h4 titulo-seccion">Misión</h2>
            <p className="text-muted m-0">
              Nuestra misión es proporcionar productos frescos y de calidad directamente desde el campo hasta la puerta de nuestros clientes, garantizando la frescura y el sabor en cada entrega. Nos comprometemos a fomentar una conexión más cercana entre los consumidores y los agricultores locales, apoyando prácticas agrícolas sostenibles y promoviendo una alimentación saludable en todos los hogares chilenos.
            </p>
          </div>

          <div>
            <h2 className="h4 titulo-seccion">Visión</h2>
            <p className="text-muted m-0">
              Nuestra visión es ser la tienda online líder en la distribución de productos frescos y naturales en Chile, reconocida por nuestra calidad excepcional, servicio al cliente y compromiso con la sostenibilidad. Aspiramos a expandir nuestra presencia a nivel nacional e internacional, estableciendo un nuevo estándar en la distribución de productos agrícolas directos del productor al consumidor.
            </p>
          </div>
        </section>

        {/* Grilla de Productos desde Backend */}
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
            <p className="text-muted mt-2">Cargando productos desde el servidor...</p>
          </div>
        ) : (
          <section className="row g-4 mb-5">
            {productos.map((prod) => (
              <div key={prod.id} className="col-12 col-md-6 col-lg-4">
                <article className="card h-100 shadow-sm border-0 tarjeta-producto">
                  <Link to={`/detalle_producto?id=${prod.id}`}>
                    <img 
                      src={prod.imagen} 
                      alt={prod.nombre} 
                      className="card-img-top img-producto-card"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/300'; }}
                    />
                  </Link>
                  <div className="card-body d-flex flex-column">
                    <Link to={`/detalle_producto?id=${prod.id}`} className="text-decoration-none">
                      <h5 className="card-title text-center titulo-producto">{prod.nombre}</h5>
                    </Link>
                    <p className="card-text small text-muted flex-grow-1">{prod.descripcion}</p>
                    <div className="mt-3 text-end">
                      <span className="fw-bold text-success fs-5">{formatearPrecio(prod.precio)}</span>
                    </div>
                  </div>
                </article>
              </div>
            ))}
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}