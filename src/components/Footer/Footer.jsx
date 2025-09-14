import React, { useState } from "react";
import api from "../../pages/context/axiosConfig"; // Import your axios instance
import "./Footer.css";

function Footer() {
  const [newsletterData, setNewsletterData] = useState({
    nombre: '',
    email: '',
    suscrito_editorials: true,
    suscrito_issues: true,
    suscrito_madeinarg: true,
    suscrito_news: true,
    suscrito_club_pompa: true
  });

  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [showPreferences, setShowPreferences] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setNewsletterData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async () => {
    if (!newsletterData.nombre.trim()) {
      setMessage({ text: 'Por favor ingresa tu nombre', type: 'error' });
      return;
    }

    if (!newsletterData.email.trim()) {
      setMessage({ text: 'Por favor ingresa tu email', type: 'error' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterData.email)) {
      setMessage({ text: 'Por favor ingresa un email válido', type: 'error' });
      return;
    }

    setIsLoading(true);
    setMessage({ text: '', type: '' });

    try {
      // Use the same API pattern as AdminContent
      const response = await api.post('/api/v1/newsletter/suscribirse/', newsletterData);

      setMessage({ 
        text: response.data.message || '¡Te has suscrito exitosamente!', 
        type: 'success' 
      });
      
      setNewsletterData({
        nombre: '',
        email: '',
        suscrito_editorials: true,
        suscrito_issues: true,
        suscrito_madeinarg: true,
        suscrito_news: true,
        suscrito_club_pompa: true
      });
      setShowPreferences(false);

    } catch (error) {
      console.error('Error:', error);
      
      if (error.response) {
        // Server responded with error status
        setMessage({ 
          text: error.response.data?.error || 'Error al suscribirse. Inténtalo nuevamente.', 
          type: 'error' 
        });
      } else if (error.request) {
        // Request was made but no response received
        setMessage({ 
          text: 'Error de conexión. Verifica tu conexión a internet.', 
          type: 'error' 
        });
      } else {
        // Something else happened
        setMessage({ 
          text: 'Error inesperado. Inténtalo nuevamente.', 
          type: 'error' 
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          {/* Sobre el Diario */}
          <div className="footer-section">
            <h3>Sobre Diario El Gobierno</h3>
            <p>
              Diario El Gobierno es un medio de comunicación digital que posee
              como principal objetivo proporcionar información a la esfera
              pública sobre la coyuntura nacional e internacional.
            </p>
          </div>

          {/* NUEVA SECCIÓN: Newsletter */}
          <div className="footer-section newsletter-section">
            <h3>Suscríbete al Newsletter</h3>
            <p className="newsletter-description">
              Recibe notificaciones sobre nuevo contenido: Issues, Made in Argentina, News, Club Pompa y más.
            </p>

            <div className="newsletter-form">
              <div className="form-group">
                <input
                  type="text"
                  name="nombre"
                  placeholder="Tu nombre"
                  value={newsletterData.nombre}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <input
                  type="email"
                  name="email"
                  placeholder="tu@email.com"
                  value={newsletterData.email}
                  onChange={handleInputChange}
                  disabled={isLoading}
                  className="form-input"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowPreferences(!showPreferences)}
                className="preferences-toggle"
                disabled={isLoading}
              >
                {showPreferences ? 'Ocultar' : 'Personalizar'} categorías
              </button>

              {showPreferences && (
                <div className="preferences-section">
                  <p className="preferences-title">
                    Selecciona las categorías de tu interés:
                  </p>
                  
                  {[
                    { key: 'suscrito_editorials', label: 'Editorials' },
                    { key: 'suscrito_issues', label: 'Issues' },
                    { key: 'suscrito_madeinarg', label: 'Made in Argentina' },
                    { key: 'suscrito_news', label: 'News' },
                    { key: 'suscrito_club_pompa', label: 'Club Pompa' }
                  ].map(categoria => (
                    <label key={categoria.key} className="checkbox-label">
                      <input
                        type="checkbox"
                        name={categoria.key}
                        checked={newsletterData[categoria.key]}
                        onChange={handleInputChange}
                        disabled={isLoading}
                      />
                      <span>{categoria.label}</span>
                    </label>
                  ))}
                </div>
              )}

              <button 
                onClick={handleSubmit}
                disabled={isLoading}
                className={`subscribe-button ${isLoading ? 'loading' : ''}`}
              >
                {isLoading ? 'Suscribiendo...' : 'Suscribirme'}
              </button>
            </div>

            {message.text && (
              <div className={`message ${message.type}`}>
                {message.text}
              </div>
            )}
          </div>

          {/* Equipo Editorial */}
          <div className="footer-section">
            <h3>Equipo Editorial</h3>
            <ul>
              <li>Director periodístico: Francisco Sanz Specogna</li>
              <li>Coordinador de edición: Santiago Ragaglia</li>
              <li>Coordinadores de redacción: Pablo Fiotto Berardi e Ivan Nelegatti</li>
              <li>Editor de la revista "Sociedad": Gabriel Bernal Gallegos</li>
              <li>Subeditor de la revista "Sociedad": Juan Cárdenas</li>
            </ul>
          </div>

          {/* Redes Sociales */}
          <div className="footer-section">
            <h3>Redes Sociales</h3>
            <div className="social-icons">
              <a
                href="https://www.linkedin.com/company/diario-el-gobierno-ar/posts/?feedView=all"
                target="_blank"
                rel="noopener noreferrer"
                className="social-button"
                aria-label="LinkedIn"
              >
                <i className="ri-linkedin-fill"></i>
              </a>
              <a
                href="https://www.instagram.com/diarioelgobierno.ar/"
                target="_blank"
                rel="noopener noreferrer"
                className="social-button"
                aria-label="Instagram"
              >
                <i className="ri-instagram-line"></i>
              </a>
              <a
                href="https://x.com/elgobierno_ar?t=_1gDxj8kEbKcuTXMOarWgA&s=08"
                target="_blank"
                rel="noopener noreferrer"
                className="social-button"
                aria-label="Twitter"
              >
                <i className="ri-twitter-x-line"></i>
              </a>
            </div>
          </div>
        
          {/* Contacto */}
          <div className="footer-section">
            <h3>Contacto</h3>
            <ul>
              <li>
                <a href="mailto:diarioelgobiernoargentina@gmail.com" style={{color: '#333'}}>
                  diarioelgobiernoargentina@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Información Adicional */}
        <div className="footer-info">
          <p>Director: Juan Pablo Bernal Gallegos |</p>
          <p>ISSN (ElGobierno)</p>
          <p>Propietario: S. A. ElGobierno</p>
          <p>Copyright 2024 S.A. ElGobierno | Todos los derechos reservados.</p>
          <p>Queda prohibida la reproducción total o parcial del presente diario.</p>
          <p>Página creada por el equipo de programación de El Gobierno Argentina: Leandro Panozzo, Nicolás Alvarado, Juan Estanislao Cobas</p>
        </div>
      </div>

      {/* Fixed the jsx attribute warning - removed jsx={true} */}
      <style>{`
        .newsletter-section {
          border: 1px solid #e0e0e0;
          border-radius: 8px;
          padding: 20px;
          background-color: #f9f9f9;
          max-width: 300px;
        }

        .newsletter-description {
          margin-bottom: 15px;
          font-size: 14px;
          color: #666;
          line-height: 1.4;
        }

        .newsletter-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-input {
          padding: 10px 12px;
          border: 1px solid #ddd;
          border-radius: 4px;
          font-size: 14px;
          font-family: inherit;
          transition: border-color 0.3s ease;
        }

        .form-input:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.1);
        }

        .form-input:disabled {
          background-color: #f5f5f5;
          cursor: not-allowed;
          opacity: 0.7;
        }

        .preferences-toggle {
          background: none;
          border: none;
          color: #007bff;
          cursor: pointer;
          font-size: 12px;
          text-decoration: underline;
          padding: 5px 0;
          text-align: left;
          font-family: inherit;
        }

        .preferences-toggle:hover:not(:disabled) {
          color: #0056b3;
        }

        .preferences-toggle:disabled {
          color: #999;
          cursor: not-allowed;
        }

        .preferences-section {
          background-color: #fff;
          padding: 15px;
          border-radius: 4px;
          border: 1px solid #e0e0e0;
        }

        .preferences-title {
          font-size: 12px;
          color: #666;
          margin-bottom: 10px;
          margin-top: 0;
        }

        .checkbox-label {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          color: #555;
          margin-bottom: 8px;
          cursor: pointer;
        }

        .checkbox-label input[type="checkbox"] {
          margin: 0;
          cursor: pointer;
        }

        .checkbox-label input[type="checkbox"]:disabled {
          cursor: not-allowed;
        }

        .checkbox-label span {
          user-select: none;
        }

        .subscribe-button {
          padding: 12px 20px;
          background: linear-gradient(135deg, #007bff 0%, #0056b3 100%);
          color: white;
          border: none;
          border-radius: 4px;
          font-size: 14px;
          font-weight: bold;
          cursor: pointer;
          font-family: inherit;
          transition: all 0.3s ease;
        }

        .subscribe-button:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
        }

        .subscribe-button:disabled {
          background: #6c757d;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
          opacity: 0.7;
        }

        .subscribe-button.loading {
          position: relative;
          overflow: hidden;
        }

        .subscribe-button.loading::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          animation: loading 1.5s infinite;
        }

        @keyframes loading {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        .message {
          padding: 10px 12px;
          border-radius: 4px;
          font-size: 13px;
          margin-top: 10px;
          line-height: 1.3;
        }

        .message.success {
          background-color: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }

        .message.error {
          background-color: #f8d7da;
          color: #721c24;
          border: 1px solid #f1b0b7;
        }

        @media (max-width: 768px) {
          .newsletter-section {
            max-width: none;
            order: -1;
            margin-bottom: 20px;
          }

          .footer-content {
            display: flex;
            flex-direction: column;
          }
        }
      `}</style>
    </footer>
  );
}

export default Footer;