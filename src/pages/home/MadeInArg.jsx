import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../context/axiosConfig';
import './MadeInArg.css';

const MadeInArg = () => {
  const { subcategoria } = useParams(); // Removemos tiendaId ya que no navegamos
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(subcategoria || 'ver_todo');
  
  // Estados para diferentes tipos de contenido
  const [tiendas, setTiendas] = useState([]);
  const [artistas, setArtistas] = useState([]);
  const [productos, setProductos] = useState([]);
  
  // Estado para tiendas expandidas (acordeón)
  const [expandedTiendas, setExpandedTiendas] = useState(new Set());
  const [tiendaProductos, setTiendaProductos] = useState({});
  const [loadingProductos, setLoadingProductos] = useState(new Set());
  
  // Categorías disponibles
  const categorias = [
    { key: 'ver_todo', label: 'Ver Todo', tipo: 'all' },
    { key: 'calzado', label: 'Calzado', tipo: 'tiendas' },
    { key: 'indumentaria', label: 'Indumentaria', tipo: 'tiendas' },
    { key: 'accesorios', label: 'Accesorios', tipo: 'tiendas' },
    { key: 'otro', label: 'Otro (Artistas)', tipo: 'artistas' }
  ];

  useEffect(() => {
    if (subcategoria && subcategoria !== activeCategory) {
      setActiveCategory(subcategoria);
    }
    fetchContent();
  }, [subcategoria]);

  useEffect(() => {
    fetchContent();
    // Resetear tiendas expandidas al cambiar categoría
    setExpandedTiendas(new Set());
    setTiendaProductos({});
  }, [activeCategory]);

  const fetchContent = async () => {
    setLoading(true);
    setError(null);
    
    // Resetear todos los estados al cambiar de categoría
    setTiendas([]);
    setArtistas([]);
    setProductos([]);
    
    try {
      if (activeCategory === 'ver_todo') {
        // Cargar todo el contenido
        await Promise.all([
          fetchTiendas(),
          fetchArtistas(),
          fetchProductosDestacados()
        ]);
      } else if (activeCategory === 'otro') {
        // Solo artistas
        await fetchArtistas();
      } else {
        // Tiendas de categoría específica
        await fetchTiendasByCategory(activeCategory);
      }
    } catch (err) {
      setError('Error al cargar el contenido');
      console.error('Error fetching content:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchTiendas = async () => {
    const response = await api.get('/api/v1/tiendas/');
    setTiendas(response.data.results || response.data);
  };

  const fetchArtistas = async () => {
    const response = await api.get('/api/v1/artistas/');
    setArtistas(response.data.results || response.data);
  };

  const fetchProductosDestacados = async () => {
    try {
      const response = await api.get('/api/v1/productos/destacados/?limit=12');
      setProductos(response.data.results || response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        console.warn('Authentication required for productos destacados, skipping...');
        setProductos([]);
      } else {
        throw error;
      }
    }
  };

  const fetchTiendasByCategory = async (categoria) => {
    try {
      // Obtener tiendas que tienen productos de esta categoría
      const response = await api.get(`/api/v1/madeinarg/categoria/?categoria=${categoria}`);
      
      if (response.data.tipo === 'tiendas') {
        setTiendas(response.data.contenido || []);
        
        // IMPORTANTE: Obtener solo productos de esta categoría específica
        const productosResponse = await api.get(`/api/v1/productos/por-categoria/?categoria=${categoria}&limit=20`);
        
        // Solo tomar productos de la categoría específica
        if (productosResponse.data[categoria]) {
          setProductos(productosResponse.data[categoria].productos || []);
        } else {
          setProductos([]);
        }
      } else if (response.data.tipo === 'artistas') {
        setArtistas(response.data.contenido || []);
        setTiendas([]);
        setProductos([]);
      }
    } catch (error) {
      console.error('Error fetching content by category:', error);
      
      // Fallback mejorado: filtrar tanto tiendas como productos
      try {
        // Obtener tiendas que tienen productos de esa categoría
        const tiendasResponse = await api.get(`/api/v1/tiendas/?categoria=${categoria}`);
        setTiendas(tiendasResponse.data.results || tiendasResponse.data);
        
        // Obtener productos específicos de esa categoría
        const productosResponse = await api.get(`/api/v1/productos/?categoria=${categoria}&limit=20`);
        setProductos(productosResponse.data.results || productosResponse.data);
      } catch (fallbackError) {
        console.error('Fallback error:', fallbackError);
        setTiendas([]);
        setProductos([]);
      }
    }
  };

  const handleCategoryChange = (categoria) => {
    setActiveCategory(categoria);
    
    // Actualizar URL sin recargar la página
    const newPath = categoria === 'ver_todo' 
      ? '/seccion/madeinarg' 
      : `/seccion/madeinarg/${categoria}`;
    
    navigate(newPath);
  };

  // Función para manejar el toggle de productos de tienda
  const handleTiendaToggle = async (tienda) => {
    const tiendaId = tienda.id;
    const isExpanded = expandedTiendas.has(tiendaId);
    
    if (isExpanded) {
      // Colapsar tienda
      const newExpanded = new Set(expandedTiendas);
      newExpanded.delete(tiendaId);
      setExpandedTiendas(newExpanded);
    } else {
      // Expandir tienda
      const newExpanded = new Set(expandedTiendas);
      newExpanded.add(tiendaId);
      setExpandedTiendas(newExpanded);
      
      // Cargar productos si no están cargados
      if (!tiendaProductos[tiendaId]) {
        const newLoading = new Set(loadingProductos);
        newLoading.add(tiendaId);
        setLoadingProductos(newLoading);
        
        try {
          const response = await api.get(`/api/v1/productos/?tienda=${tiendaId}`);
          const productos = response.data.results || response.data;
          
          setTiendaProductos(prev => ({
            ...prev,
            [tiendaId]: productos
          }));
        } catch (error) {
          console.error('Error fetching tienda productos:', error);
          setTiendaProductos(prev => ({
            ...prev,
            [tiendaId]: []
          }));
        } finally {
          const newLoading = new Set(loadingProductos);
          newLoading.delete(tiendaId);
          setLoadingProductos(newLoading);
        }
      }
    }
  };

  const renderCategoryFilter = () => (
    <div className="category-filter">
      <div className="category-buttons">
        {categorias.map((cat) => (
          <button
            key={cat.key}
            className={`category-btn ${activeCategory === cat.key ? 'active' : ''}`}
            onClick={() => handleCategoryChange(cat.key)}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );

  const renderTiendaCard = (tienda) => {
    const isExpanded = expandedTiendas.has(tienda.id);
    const isLoadingProductos = loadingProductos.has(tienda.id);
    const productos = tiendaProductos[tienda.id] || [];

    return (
      <div key={tienda.id} className="tienda-card-container">
        <div 
          className={`tienda-card clickable ${isExpanded ? 'expanded' : ''}`}
          onClick={() => handleTiendaToggle(tienda)}
        >
          <div className="tienda-image">
            <img 
              src={tienda.imagen_portada || '/default-tienda.jpg'} 
              alt={tienda.titulo}
              onError={(e) => {
                e.target.src = '/default-tienda.jpg';
              }}
            />
          </div>
          <div className="tienda-content">
            <h3>{tienda.titulo}</h3>
            <p className="tienda-subtitle">{tienda.subtitulo}</p>
            <div className="tienda-stats">
              <span>{tienda.total_productos || tienda.productos_categoria || 0} productos</span>
            </div>
            <div className="tienda-links" onClick={(e) => e.stopPropagation()}>
              {tienda.link_instagram && (
                <a 
                  href={tienda.link_instagram} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="social-link instagram"
                >
                  <i className="ri-instagram-line"></i>
                </a>
              )}
              {tienda.link_sitio_web && (
                <a 
                  href={tienda.link_sitio_web} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="social-link web"
                >
                  <i className="ri-global-line"></i>
                </a>
              )}
            </div>
            <div className="expand-indicator">
              <i className={`ri-arrow-${isExpanded ? 'up' : 'down'}-s-line`}></i>
            </div>
          </div>
        </div>
        
        {/* Productos expandibles */}
        <div className={`tienda-productos-collapse ${isExpanded ? 'expanded' : ''}`}>
          <div className="tienda-productos-content">
            {isLoadingProductos ? (
              <div className="loading-productos">
                <div className="loading-spinner-small"></div>
                <span>Cargando productos...</span>
              </div>
            ) : productos.length > 0 ? (
              <div className="productos-grid-small">
                {productos.map(renderProductoCard)}
              </div>
            ) : (
              <div className="empty-productos">
                <i className="ri-shopping-bag-line"></i>
                <span>No hay productos disponibles</span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderArtistaCard = (artista) => (
    <div key={artista.id} className="artista-card">
      <div className="artista-image">
        {artista.imagen_principal ? (
          <img 
            src={artista.imagen_principal} 
            alt={artista.titulo}
            onError={(e) => {
              e.target.src = '/default-artista.jpg';
            }}
          />
        ) : (
          <div className="placeholder-image">
            <i className="ri-user-line"></i>
          </div>
        )}
      </div>
      <div className="artista-content">
        <h3>{artista.titulo}</h3>
        <p className="artista-subtitle">{artista.subtitulo}</p>
        {artista.total_imagenes > 0 && (
          <div className="artista-stats">
            <span>{artista.total_imagenes} imágenes</span>
          </div>
        )}
        <div className="artista-links">
          {artista.link_instagram && (
            <a 
              href={artista.link_instagram} 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link instagram"
            >
              <i className="ri-instagram-line"></i>
            </a>
          )}
          {artista.link_sitio_web && (
            <a 
              href={artista.link_sitio_web} 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link web"
            >
              <i className="ri-global-line"></i>
            </a>
          )}
          {artista.link_spotify && (
            <a 
              href={artista.link_spotify} 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link spotify"
            >
              <i className="ri-spotify-line"></i>
            </a>
          )}
          {artista.video_youtube && (
            <a 
              href={artista.video_youtube} 
              target="_blank" 
              rel="noopener noreferrer"
              className="social-link youtube"
            >
              <i className="ri-youtube-line"></i>
            </a>
          )}
        </div>
      </div>
    </div>
  );

  const renderProductoCard = (producto) => (
    <div key={producto.id} className="producto-card">
      <div className="producto-image">
        <img 
          src={producto.imagen || '/default-producto.jpg'} 
          alt={producto.nombre}
          onError={(e) => {
            e.target.src = '/default-producto.jpg';
          }}
        />
      </div>
      <div className="producto-content">
        <h4>{producto.nombre}</h4>
        <p className="producto-tienda">{producto.tienda_nombre}</p>
        {producto.precio_formatted && (
          <p className="producto-precio">{producto.precio_formatted}</p>
        )}
        {producto.link_producto && (
          <a 
            href={producto.link_producto} 
            target="_blank" 
            rel="noopener noreferrer"
            className="producto-link"
          >
            Ver producto
          </a>
        )}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="madeinarg-container">
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Cargando contenido...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="madeinarg-container">
        <div className="error-state">
          <p>{error}</p>
          <button onClick={fetchContent} className="retry-btn">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="madeinarg-container">
      <div className="madeinarg-header">
        <h1>Made in Argentina</h1>
        <p>Descubre las mejores tiendas y artistas argentinos</p>
      </div>

      {renderCategoryFilter()}

      <div className="madeinarg-content">
        {/* Mostrar tiendas con acordeón de productos */}
        {tiendas.length > 0 && (
          <section className="tiendas-section">
            <h2>
              {activeCategory === 'ver_todo' ? 'Tiendas' : 
               activeCategory === 'otro' ? '' : 
               categorias.find(c => c.key === activeCategory)?.label}
            </h2>
            <div className="tiendas-accordion">
              {tiendas.map(renderTiendaCard)}
            </div>
          </section>
        )}

        {/* Mostrar artistas */}
        {artistas.length > 0 && (
          <section className="artistas-section">
            <h2>Artistas</h2>
            <div className="cards-grid">
              {artistas.map(renderArtistaCard)}
            </div>
          </section>
        )}

        {/* Mostrar productos destacados cuando se ve todo */}
        {productos.length > 0 && activeCategory !== 'otro' && (
          <section className="productos-section">
            <h2>
              {activeCategory === 'ver_todo' ? 'Productos Destacados' : 'Productos'}
            </h2>
            <div className="productos-grid">
              {productos.map(renderProductoCard)}
            </div>
          </section>
        )}

        {/* Estado vacío */}
        {tiendas.length === 0 && artistas.length === 0 && productos.length === 0 && (
          <div className="empty-state">
            <i className="ri-store-line"></i>
            <h3>No hay contenido disponible</h3>
            <p>
              {activeCategory === 'ver_todo' 
                ? 'No se encontró contenido de Made in Argentina'
                : `No hay ${activeCategory === 'otro' ? 'artistas' : 'tiendas'} disponibles en esta categoría`
              }
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MadeInArg;