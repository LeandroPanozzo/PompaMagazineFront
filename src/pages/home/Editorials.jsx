import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../context/axiosConfig';
import './editorials.css';

const Editorials = () => {
  const [editorials, setEditorials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);
  const navigate = useNavigate();

  useEffect(() => {
    loadEditorials();
  }, []);

  const loadEditorials = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Llamada a la API para obtener editorials publicadas
      const response = await api.get('api/v1/contenido/editorials/', {
        params: {
          estado: 'publicado'
        }
      });
      
      // DEBUG: Verificar si llegan los espacios de referencia
      console.log('Respuesta completa:', response.data);
      if (response.data.length > 0) {
        console.log('Primer editorial:', response.data[0]);
        console.log('Espacios de referencia del primer editorial:', response.data[0].espacios_referencia);
      }
      
      setEditorials(response.data);
    } catch (error) {
      console.error('Error loading editorials:', error);
      setError('Error al cargar los editorials. Intenta nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  // Paginación
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentEditorials = editorials.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(editorials.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const getAllImages = (editorial) => {
    const images = [];
    for (let i = 1; i <= 30; i++) {
      const imageUrl = editorial[`imagen_${i}`];
      if (imageUrl) {
        images.push(imageUrl);
      }
    }
    return images;
  };

  const getImageDimensions = (url) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const aspectRatio = img.width / img.height;
        const isSquare = Math.abs(aspectRatio - 1) < 0.2; // Tolerance for square
        const isWide = aspectRatio > 1.3;
        const isTall = aspectRatio < 0.8;
        
        resolve({
          width: img.width,
          height: img.height,
          aspectRatio,
          isSquare,
          isWide,
          isTall
        });
      };
      img.onerror = () => resolve({ aspectRatio: 1, isSquare: true });
      img.src = url;
    });
  };

  const handleEditorialClick = (editorial) => {
    navigate(`/editorials/${editorial.id}`);
  };

  // Función para renderizar un espacio de referencia con texto descriptivo
  const renderEspacioReferencia = (referencia, index) => {
    return (
      <a 
        key={referencia.id || index}
        href={referencia.url} 
        target="_blank" 
        rel="noopener noreferrer"
        className="reference-link"
        onClick={(e) => e.stopPropagation()} // Evita que se active el click del card
      >
        {referencia.texto_descriptivo && (
          <span className="reference-descriptive-text">
            {referencia.texto_descriptivo}: 
          </span>
        )}
        <span className="reference-display-text">
          {referencia.texto_mostrar}
        </span>
      </a>
    );
  };

  if (loading) {
    return (
      <div className="editorials-container">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Cargando editorials...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="editorials-container">
        <div className="error-message">
          <h2>¡Ups! Algo salió mal</h2>
          <p>{error}</p>
          <button onClick={loadEditorials} className="retry-btn">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="editorials-container">
      <div className="editorials-header">
        <h1 className="page-title">EDITORIALS</h1>
      </div>

      {editorials.length === 0 ? (
        <div className="no-content">
          <h2>No hay editorials disponibles</h2>
          <p>Vuelve pronto para ver nuestro nuevo contenido editorial.</p>
        </div>
      ) : (
        <>
          <div className="editorials-magazine-grid">
            {currentEditorials.map((editorial, index) => {
              const images = getAllImages(editorial);
              const mainImage = images[0] || '/default-image.jpg';
              
              return (
                <article 
                  key={editorial.id} 
                  className={`editorial-magazine-card ${index % 6 === 0 ? 'featured' : ''} ${index % 4 === 0 && index % 6 !== 0 ? 'wide' : ''}`}
                  onClick={() => handleEditorialClick(editorial)}
                >
                  <div className="magazine-card-images">
                    <div className="main-image">
                      <img 
                        src={mainImage}
                        alt={editorial.titulo}
                        loading="lazy"
                        onError={(e) => {
                          e.target.src = '/default-image.jpg';
                        }}
                      />
                    </div>
                    
                    {images.length > 1 && (
                      <div className="secondary-images">
                        {images.slice(1, 5).map((image, imgIndex) => (
                          <div key={imgIndex} className="secondary-image">
                            <img 
                              src={image}
                              alt={`${editorial.titulo} - ${imgIndex + 2}`}
                              loading="lazy"
                              onError={(e) => {
                                e.target.src = '/default-image.jpg';
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="magazine-card-content">
                    <h2 className="magazine-card-title">
                      {editorial.titulo}
                    </h2>
                    
                    <div className="magazine-card-credits">
                      {editorial.fotografo && (
                        <div className="credit-line">
                          <span className="credit-role">Photographer:</span>
                          <span className="credit-name">{editorial.fotografo}</span>
                        </div>
                      )}
                      {editorial.estilista && (
                        <div className="credit-line">
                          <span className="credit-role">Fashion Stylist:</span>
                          <span className="credit-name">{editorial.estilista}</span>
                        </div>
                      )}
                      {editorial.maquillador && (
                        <div className="credit-line">
                          <span className="credit-role">Make up Artist:</span>
                          <span className="credit-name">{editorial.maquillador}</span>
                        </div>
                      )}
                      {editorial.modelo && (
                        <div className="credit-line">
                          <span className="credit-role">Model:</span>
                          <span className="credit-name">{editorial.modelo}</span>
                        </div>
                      )}
                      {editorial.asistente && (
                        <div className="credit-line">
                          <span className="credit-role">Assistant:</span>
                          <span className="credit-name">{editorial.asistente}</span>
                        </div>
                      )}
                    </div>

                    {/* ACTUALIZADO: Mostrar espacios de referencia con texto descriptivo */}
                    {editorial.espacios_referencia && editorial.espacios_referencia.length > 0 && (
                      <div className="magazine-card-references">
                        <h4 className="references-title">Referencias:</h4>
                        <div className="reference-links">
                          {editorial.espacios_referencia
                            .sort((a, b) => (a.orden || 0) - (b.orden || 0))
                            .map((referencia, refIndex) => renderEspacioReferencia(referencia, refIndex))
                          }
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className="pagination">
              <button 
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="pagination-btn prev"
              >
                ← Anterior
              </button>
              
              <div className="pagination-numbers">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
                  <button
                    key={number}
                    onClick={() => paginate(number)}
                    className={`pagination-number ${currentPage === number ? 'active' : ''}`}
                  >
                    {number}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="pagination-btn next"
              >
                Siguiente →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Editorials;