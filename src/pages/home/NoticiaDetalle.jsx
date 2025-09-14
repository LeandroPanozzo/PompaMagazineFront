import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './NoticiaDetalle.css';

const NoticiaDetalle = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const [noticia, setNoticia] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadNoticia();
  }, [id]);

  const loadNoticia = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/contenido/${id}/`);
      setNoticia(response.data);
    } catch (error) {
      console.error('Error loading news:', error);
      if (error.response?.status === 404) {
        setError('Noticia no encontrada');
      } else {
        setError('Error al cargar la noticia');
      }
    } finally {
      setLoading(false);
    }
  };

  const canEdit = () => {
    return user && (user.trabajador || user.isWorker) && 
           (user.id === noticia?.autor || user.trabajador);
  };

  // Función para dividir subtítulos en párrafos separados
  const renderSubtitulos = (subtitulos) => {
    if (!subtitulos) return null;
    const subtitulosArray = subtitulos.split('\n').filter(sub => sub.trim());
    
    return subtitulosArray.map((subtitulo, index) => (
      <p key={index} className="noticia-subtitle-line">
        {subtitulo.trim()}
      </p>
    ));
  };

  // Función para renderizar el contenido en formato de columnas
  const renderContenido = (contenido) => {
    if (!contenido) return null;
    
    const paragraphs = contenido.split('\n').filter(p => p.trim());
    
    return (
      <div className="noticia-content-text">
        {paragraphs.map((paragraph, index) => (
          <p key={index} className="noticia-paragraph">
            {paragraph}
          </p>
        ))}
      </div>
    );
  };

  // Función para renderizar la galería de imágenes
  const renderGaleriaImagenes = () => {
    const images = noticia.imagenes_urls || [];
    if (images.length === 0) return null;

    return (
      <div className="galeria-imagenes">
        <div className="galeria-grid">
          {images.map((imageUrl, index) => (
            <div key={index} className="galeria-item">
              <img
                src={imageUrl}
                alt={`Imagen ${index + 1} de ${noticia.titulo}`}
                onClick={() => window.open(imageUrl, '_blank')}
              />
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="noticia-detalle-container">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Cargando noticia...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="noticia-detalle-container">
        <div className="error-message">
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/seccion/news')}>
            Volver a News
          </button>
        </div>
      </div>
    );
  }

  if (!noticia || noticia.categoria !== 'news') {
    return (
      <div className="noticia-detalle-container">
        <div className="error-message">
          <h2>Noticia no encontrada</h2>
          <p>La noticia que buscas no existe o no está disponible.</p>
          <button onClick={() => navigate('/seccion/news')}>
            Volver a News
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="noticia-detalle-container">
      {/* Navegación */}
      <div className="noticia-breadcrumb">
        <Link to="/seccion/news">News</Link> 
        <span className="separator">›</span> 
        <span>{noticia.titulo}</span>
      </div>

      {/* Acciones de edición para trabajadores */}
      {canEdit() && (
        <div className="noticia-actions">
          <Link to={`/editar-news/${noticia.id}`} className="edit-btn">
            Editar Noticia
          </Link>
        </div>
      )}

      <article className="noticia-content">
        {/* Imagen principal */}
        {noticia.imagen_1 && (
          <div className="noticia-main-image">
            <img src={noticia.imagen_1} alt={noticia.titulo} />
          </div>
        )}

        {/* Header con título y subtítulos */}
        <header className="noticia-header">
          <h1 className="noticia-title">{noticia.titulo}</h1>
          
          {noticia.subtitulos_news && (
            <div className="noticia-subtitles">
              {renderSubtitulos(noticia.subtitulos_news)}
            </div>
          )}
        </header>

        {/* Contenido principal */}
        <div className="noticia-body">
          {noticia.contenido_news && renderContenido(noticia.contenido_news)}
          
          {/* Galería de imágenes */}
          {renderGaleriaImagenes()}
        </div>
      </article>

      {/* Botón volver */}
      <div className="noticia-footer">
        <button onClick={() => navigate('/seccion/news')} className="back-btn">
          ← Volver a News
        </button>
      </div>
    </div>
  );
};

export default NoticiaDetalle;