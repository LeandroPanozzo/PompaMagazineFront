import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../context/axiosConfig';
import './ClubPompa.css';

const ClubPompa = () => {
  const [contenido, setContenido] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchContenidoClubPompa();
  }, []);

  const fetchContenidoClubPompa = async () => {
    try {
      setLoading(true);
      // Usar el endpoint específico de club-pompa
      const response = await api.get(`contenido/club_pompa/`);
      
      console.log('Response data:', response.data); // Debug
      
      if (response.data.results) {
        setContenido(response.data.results);
      } else {
        setContenido(response.data);
      }
    } catch (err) {
      console.error('Error fetching Club Pompa content:', err);
      
      // Fallback: usar el endpoint general con filtro por categoría
      try {
        const fallbackResponse = await api.get(`contenido/?categoria=club_pompa`);
        
        if (fallbackResponse.data.results) {
          setContenido(fallbackResponse.data.results);
        } else {
          setContenido(fallbackResponse.data);
        }
      } catch (fallbackErr) {
        console.error('Fallback error:', fallbackErr);
        setError('Error al cargar el contenido de Club Pompa');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderEspaciosReferencia = (item) => {
    // Obtener espacios de diferentes fuentes posibles
    let espacios = null;
    
    // Intentar obtener espacios de diferentes campos
    if (item.espacios_referencia_display && Array.isArray(item.espacios_referencia_display)) {
      espacios = item.espacios_referencia_display;
    } else if (item.espacios_referencia && Array.isArray(item.espacios_referencia)) {
      espacios = item.espacios_referencia;
    }
    
    // Debug: ver qué datos tenemos
    console.log('Item espacios_referencia_display:', item.espacios_referencia_display);
    console.log('Item espacios_referencia:', item.espacios_referencia);
    console.log('Espacios finales:', espacios);
    
    // Si no hay espacios o no es un array, no renderizar nada
    if (!espacios || !Array.isArray(espacios) || espacios.length === 0) {
      return null;
    }

    return (
      <div className="espacios-referencia">
        {espacios.map((espacio, index) => (
          <div key={espacio.id || index} className="referencia-item">
            {espacio.texto_descriptivo && (
              <span className="referencia-descripcion">{espacio.texto_descriptivo}: </span>
            )}
            <a 
              href={espacio.url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="referencia-link"
            >
              {espacio.texto_mostrar}
            </a>
          </div>
        ))}
      </div>
    );
  };

  // Filtrar contenido en el frontend como medida de seguridad adicional
  const contenidoFiltrado = contenido.filter(item => item.categoria === 'club_pompa');

  if (loading) {
    return (
      <div className="club-pompa-loading">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Cargando Club Pompa...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="club-pompa-error">
        <h2>Error</h2>
        <p>{error}</p>
        <button onClick={fetchContenidoClubPompa} className="retry-button">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="club-pompa-container">
      {/* Nombre */}
      <header className="club-pompa-header">
        <h1>Club Pompa</h1>
      </header>

      {/* Contenido con Títulos y Galerías */}
      <section className="club-pompa-content">
        {contenidoFiltrado.length === 0 ? (
          <div className="no-content">
            <p>No hay contenido de Club Pompa disponible.</p>
          </div>
        ) : (
          contenidoFiltrado.map((item) => (
            <div key={item.id} className="contenido-section">
              {/* Título del contenido */}
              <h2 className="contenido-titulo">{item.titulo}</h2>
              
              {/* Galería de fotos del contenido */}
              <div className="gallery-grid">
                {(item.imagenes_urls || []).map((imagen, index) => (
                  <div key={`${item.id}-${index}`} className="gallery-item">
                    <img 
                      src={imagen} 
                      alt={`${item.titulo} - ${index + 1}`}
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
              
              {/* Espacios de referencia debajo de las fotos */}
              {renderEspaciosReferencia(item)}
            </div>
          ))
        )}
      </section>
    </div>
  );
};

export default ClubPompa;