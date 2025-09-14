import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../context/axiosConfig';
import './News.css';

const News = () => {
  const [noticias, setNoticias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Parámetros de filtrado y paginación
  const [filtros, setFiltros] = useState({
    search: searchParams.get('search') || '',
    autor: searchParams.get('autor') || '',
    orden: searchParams.get('orden') || '-fecha_publicacion',
    limite: 12
  });

  const [autores, setAutores] = useState([]);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadNoticias();
    loadAutores();
  }, [filtros]);

  const loadNoticias = async (page = 1, append = false) => {
    try {
      setLoading(true);
      
      const params = {
        categoria: 'news',
        estado: 'publicado',
        ordering: filtros.orden,
        limit: filtros.limite,
        offset: (page - 1) * filtros.limite
      };

      // Agregar filtros opcionales
      if (filtros.search) {
        params.search = filtros.search;
      }
      if (filtros.autor) {
        params.autor = filtros.autor;
      }

      const response = await api.get('/contenido/', { params });
      
      // Ensure response.data exists and has results
      const results = response.data?.results || response.data || [];
      
      if (append) {
        setNoticias(prev => {
          // Ensure prev is always an array
          const prevArray = Array.isArray(prev) ? prev : [];
          return [...prevArray, ...results];
        });
      } else {
        setNoticias(results);
      }
      
      setHasMore(response.data?.next !== null);
      setCurrentPage(page);
    } catch (error) {
      console.error('Error loading news:', error);
      setError('Error al cargar las noticias');
      // Ensure noticias remains an array even on error
      setNoticias([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAutores = async () => {
    try {
      const response = await api.get('/trabajadores-list/');
      setAutores(response.data || []);
    } catch (error) {
      console.error('Error loading authors:', error);
      setAutores([]);
    }
  };

  const handleFilterChange = (key, value) => {
    setFiltros(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
    
    // Actualizar URL
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const handleLoadMore = () => {
    loadNoticias(currentPage + 1, true);
  };

  const getImageUrl = (noticia) => {
    return noticia.imagen_1 || '/default-news-image.jpg';
  };

  // Función para obtener el primer subtítulo
  const getPrimerSubtitulo = (subtitulos) => {
    if (!subtitulos) return '';
    const subtitulosArray = subtitulos.split('\n').filter(sub => sub.trim());
    return subtitulosArray.length > 0 ? subtitulosArray[0] : '';
  };

  if (error) {
    return (
      <div className="news-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()}>
            Intentar nuevamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="news-container">
      <div className="news-header">
        <h1>News</h1>
        <p className="news-subtitle">
          Las últimas noticias y actualidades del mundo de la moda
        </p>
      </div>

      {/* Filtros */}
      <div className="news-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Buscar noticias..."
            value={filtros.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select
            value={filtros.autor}
            onChange={(e) => handleFilterChange('autor', e.target.value)}
            className="filter-select"
          >
            <option value="">Todos los autores</option>
            {Array.isArray(autores) && autores.map(autor => (
              <option key={autor.id} value={autor.id}>
                {autor.nombre} {autor.apellido}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <select
            value={filtros.orden}
            onChange={(e) => handleFilterChange('orden', e.target.value)}
            className="filter-select"
          >
            <option value="-fecha_publicacion">Más recientes</option>
            <option value="fecha_publicacion">Más antiguas</option>
            <option value="-contador_visitas_total">Más leídas</option>
            <option value="titulo">Alfabético A-Z</option>
            <option value="-titulo">Alfabético Z-A</option>
          </select>
        </div>
      </div>

      {/* Grid de noticias */}
      {loading && (!Array.isArray(noticias) || noticias.length === 0) ? (
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Cargando noticias...</p>
        </div>
      ) : (
        <>
          <div className="news-grid">
            {Array.isArray(noticias) && noticias.map((noticia) => (
              <article key={noticia.id} className="news-card">
                <Link to={`/news/${noticia.id}`} className="news-link">
                  <div className="news-card-image">
                    <img
                      src={getImageUrl(noticia)}
                      alt={noticia.titulo}
                      onError={(e) => {
                        e.target.src = '/default-news-image.jpg';
                      }}
                    />
                  </div>
                  
                  <div className="news-card-content">
                    <h3 className="news-card-title">{noticia.titulo}</h3>
                    
                    {noticia.subtitulos_news && (
                      <p className="news-card-subtitle">
                        {getPrimerSubtitulo(noticia.subtitulos_news)}
                      </p>
                    )}
                  </div>
                </Link>
              </article>
            ))}
          </div>

          {/* Botón cargar más */}
          {hasMore && Array.isArray(noticias) && noticias.length > 0 && (
            <div className="load-more-container">
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="load-more-btn"
              >
                {loading ? 'Cargando...' : 'Cargar más noticias'}
              </button>
            </div>
          )}

          {/* Mensaje cuando no hay más noticias */}
          {!hasMore && Array.isArray(noticias) && noticias.length > 0 && (
            <div className="no-more-content">
              <p>Has visto todas las noticias disponibles</p>
            </div>
          )}

          {/* Mensaje cuando no hay noticias */}
          {(!Array.isArray(noticias) || noticias.length === 0) && !loading && (
            <div className="no-content">
              <h3>No se encontraron noticias</h3>
              <p>
                {filtros.search || filtros.autor 
                  ? 'Intenta modificar los filtros de búsqueda'
                  : 'Aún no hay noticias publicadas'
                }
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default News;