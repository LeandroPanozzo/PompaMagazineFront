import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './crear-news.css';

const EditarNews = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [loadingContent, setLoadingContent] = useState(true);
  const [estados, setEstados] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [imageFiles, setImageFiles] = useState({});
  const [espaciosReferencia, setEspaciosReferencia] = useState([]);
  const [contenidoData, setContenidoData] = useState(null);

  
  const [formData, setFormData] = useState({
    categoria: 'news',
    titulo: '',
    fecha_publicacion: '',
    estado: '',
    autor: '',
    subtitulos_news: '',
    contenido_news: '',
    video_youtube_news: ''
  });

  useEffect(() => {
    if (!userLoading && user) {
      loadInitialData();
      loadContent();
    }
  }, [user, userLoading, id]);

  const loadInitialData = async () => {
    try {
      const [estadosRes, trabajadoresRes] = await Promise.all([
        api.get('/api/v1/estados-publicacion/'),
        api.get('/api/v1/trabajadores-list/')
      ]);
      
      setEstados(estadosRes.data);
      setTrabajadores(trabajadoresRes.data);
    } catch (error) {
      console.error('Error loading initial data:', error);
      alert('Error al cargar los datos iniciales');
    }
  };

  const loadContent = async () => {
    try {
      setLoadingContent(true);
      const response = await api.get(`/api/v1/contenido/${id}/`);
      const contenido = response.data;
      
      // Guardar todos los datos del contenido para mostrar imágenes existentes
      setContenidoData(contenido);
      
      setFormData({
        categoria: contenido.categoria,
        titulo: contenido.titulo || '',
        fecha_publicacion: contenido.fecha_publicacion || '',
        estado: contenido.estado || '',
        autor: contenido.autor || '',
        subtitulos_news: contenido.subtitulos_news || '',
        contenido_news: contenido.contenido_news || '',
        video_youtube_news: contenido.video_youtube_news || ''
      });

      // Cargar espacios de referencia existentes
      if (contenido.espacios_referencia && contenido.espacios_referencia.length > 0) {
        setEspaciosReferencia(contenido.espacios_referencia);
      }
    } catch (error) {
      console.error('Error loading content:', error);
      alert('Error al cargar el contenido');
      navigate('/admin-content');
    } finally {
      setLoadingContent(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = (imageNumber, file) => {
    setImageFiles(prev => ({
      ...prev,
      [`imagen_${imageNumber}_local`]: file
    }));
  };

  const handleEspacioReferenciaChange = (index, field, value) => {
    const updatedEspacios = [...espaciosReferencia];
    if (!updatedEspacios[index]) {
      updatedEspacios[index] = { 
        texto_descriptivo: '', 
        texto_mostrar: '', 
        url: '', 
        orden: index + 1 
      };
    }
    updatedEspacios[index][field] = value;
    setEspaciosReferencia(updatedEspacios);
  };

  const addEspacioReferencia = () => {
    setEspaciosReferencia(prev => [
      ...prev,
      { 
        texto_descriptivo: '', 
        texto_mostrar: '', 
        url: '', 
        orden: prev.length + 1 
      }
    ]);
  };

  const removeEspacioReferencia = (index) => {
    setEspaciosReferencia(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    if (!formData.titulo.trim()) {
      alert('El título es obligatorio');
      return false;
    }
    if (!formData.autor) {
      alert('Debe seleccionar un autor');
      return false;
    }
    if (!formData.estado) {
      alert('Debe seleccionar un estado');
      return false;
    }
    if (!formData.contenido_news.trim()) {
      alert('El contenido de la noticia es obligatorio');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      
      // Agregar todos los campos del formulario
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      // Agregar imágenes
      Object.keys(imageFiles).forEach(key => {
        if (imageFiles[key]) {
          submitData.append(key, imageFiles[key]);
        }
      });

      // Agregar espacios de referencia válidos (solo requiere texto_mostrar y url)
      const espaciosValidos = espaciosReferencia.filter(
        espacio => espacio.texto_mostrar.trim() && espacio.url.trim()
      );
      
      if (espaciosValidos.length > 0) {
        submitData.append('espacios_referencia', JSON.stringify(espaciosValidos));
      }

      // Debug: Log the URL being used
      console.log('Making PUT request to:', `/api/v1/contenido/${id}/`);
      
      // Check if we're using the correct endpoint
      const response = await api.put(`/api/v1/contenido/${id}/`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Noticia actualizada exitosamente');
      navigate(`/news/${response.data.id}`);
    } catch (error) {
      console.error('Error updating news:', error);
      
      let errorMessage = 'Error desconocido';
      if (error.response?.data) {
        // Log the full error response for debugging
        console.log('Full error response:', error.response);
        
        if (typeof error.response.data === 'string') {
          errorMessage = error.response.data;
        } else if (error.response.data.detail) {
          errorMessage = error.response.data.detail;
        } else if (error.response.data.error) {
          errorMessage = error.response.data.error;
        } else {
          // Handle validation errors
          const errors = [];
          for (const [field, messages] of Object.entries(error.response.data)) {
            if (Array.isArray(messages)) {
              errors.push(`${field}: ${messages.join(', ')}`);
            } else {
              errors.push(`${field}: ${messages}`);
            }
          }
          errorMessage = errors.join('\n');
        }
      }
      
      alert('Error al actualizar la noticia: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderImageUpload = (imageNumber) => {
    const fieldName = `imagen_${imageNumber}`;
    
    // Obtener la URL de la imagen existente
    const existingImageUrl = contenidoData?.[fieldName];
    
    return (
      <div key={fieldName} className="image-upload-field">
        <label>Imagen {imageNumber}:</label>
        
        {existingImageUrl && (
          <div className="existing-image-preview">
            <img 
              src={existingImageUrl} 
              alt={`Imagen ${imageNumber}`}
              style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', marginBottom: '10px' }}
            />
            <p style={{ margin: 0, fontSize: '12px', color: '#666', fontStyle: 'italic' }}>Imagen actual</p>
          </div>
        )}
        
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(imageNumber, e.target.files[0])}
        />
        <small className="field-help">
          {existingImageUrl 
            ? 'Sube una nueva imagen para reemplazar la existente (opcional)'
            : 'Sube una imagen (opcional)'
          }
        </small>
      </div>
    );
  };

  const renderEspacioReferencia = (index) => {
    const espacio = espaciosReferencia[index] || { 
      texto_descriptivo: '', 
      texto_mostrar: '', 
      url: '' 
    };
    
    return (
      <div key={index} className="espacio-referencia-item">
        <div className="espacio-referencia-header">
          <h4>Espacio de Referencia #{index + 1}</h4>
          <button
            type="button"
            onClick={() => removeEspacioReferencia(index)}
            className="remove-btn"
          >
            ✕
          </button>
        </div>
        
        {/* Campo para texto descriptivo */}
        <div className="form-group">
          <label>Texto descriptivo (opcional)</label>
          <input
            type="text"
            value={espacio.texto_descriptivo || ''}
            onChange={(e) => handleEspacioReferenciaChange(index, 'texto_descriptivo', e.target.value)}
            placeholder="Ej: Fuente, Más información, Ver también..."
            maxLength="200"
          />
          <small className="field-help">
            Texto que aparece antes del link (ej: "Fuente:")
          </small>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Texto a mostrar *</label>
            <input
              type="text"
              value={espacio.texto_mostrar}
              onChange={(e) => handleEspacioReferenciaChange(index, 'texto_mostrar', e.target.value)}
              placeholder="Ej: Ver artículo completo, Ministerio de Salud..."
              maxLength="200"
              required
            />
            <small className="field-help">
              Texto que aparecerá como enlace clickeable
            </small>
          </div>
          <div className="form-group">
            <label>URL *</label>
            <input
              type="url"
              value={espacio.url}
              onChange={(e) => handleEspacioReferenciaChange(index, 'url', e.target.value)}
              placeholder="https://ejemplo.com"
              required
            />
          </div>
        </div>
        
        {/* Vista previa de cómo se verá */}
        {espacio.texto_mostrar && espacio.url && (
          <div className="referencia-preview">
            <small>Vista previa:</small>
            <div className="preview-content">
              {espacio.texto_descriptivo && (
                <span className="preview-descriptivo">{espacio.texto_descriptivo}: </span>
              )}
              <span className="preview-link">{espacio.texto_mostrar}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (userLoading || loadingContent) {
    return (
      <div className="loading">
        <p>Cargando...</p>
      </div>
    );
  }

  if (!user || (!user.trabajador && !user.isWorker)) {
    return (
      <div className="unauthorized">
        <h2>Acceso no autorizado</h2>
        <p>Solo los trabajadores pueden editar noticias.</p>
        <button onClick={() => navigate('/')}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="crear-news-container">
      <div className="crear-news-header">
        <h1>Editar Noticia</h1>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Volver
        </button>
      </div>

      <form onSubmit={handleSubmit} className="crear-news-form">
        <div className="form-section">
          <h3>Información Básica</h3>
          
          <div className="form-group">
            <label>Título *</label>
            <input
              type="text"
              name="titulo"
              value={formData.titulo}
              onChange={handleInputChange}
              required
              maxLength="500"
              placeholder="Título de la noticia"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fecha de Publicación *</label>
              <input
                type="date"
                name="fecha_publicacion"
                value={formData.fecha_publicacion}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Estado *</label>
              <select
                name="estado"
                value={formData.estado}
                onChange={handleInputChange}
                required
              >
                <option value="">Seleccionar estado</option>
                {estados.map(estado => (
                  <option key={estado.id} value={estado.id}>
                    {estado.nombre_estado}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Autor *</label>
            <select
              name="autor"
              value={formData.autor}
              onChange={handleInputChange}
              required
            >
              <option value="">Seleccionar autor</option>
              {trabajadores.map(trabajador => (
                <option key={trabajador.id} value={trabajador.id}>
                  {trabajador.nombre} {trabajador.apellido}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-section">
          <h3>Contenido de la Noticia</h3>
          
          <div className="form-group">
            <label>Subtítulos</label>
            <textarea
              name="subtitulos_news"
              value={formData.subtitulos_news}
              onChange={handleInputChange}
              placeholder="Subtítulos de la noticia (opcional)"
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Contenido de la Noticia *</label>
            <textarea
              name="contenido_news"
              value={formData.contenido_news}
              onChange={handleInputChange}
              required
              placeholder="Contenido principal de la noticia"
              rows="10"
            />
            <small className="field-help">
              Este es el contenido principal de la noticia. Es un campo obligatorio.
            </small>
          </div>

          <div className="form-group">
            <label>Video de YouTube</label>
            <input
              type="url"
              name="video_youtube_news"
              value={formData.video_youtube_news}
              onChange={handleInputChange}
              placeholder="https://www.youtube.com/watch?v=..."
            />
            <small className="field-help">
              URL del video de YouTube relacionado con la noticia (opcional)
            </small>
          </div>
        </div>

        <div className="form-section">
          <h3>Imágenes</h3>
          <p className="section-description">
            Sube nuevas imágenes para reemplazar las existentes. Si no subes una imagen nueva, se mantendrá la actual.
          </p>
          <div className="images-grid">
            {Array.from({length: 30}, (_, i) => i + 1).map(num => renderImageUpload(num))}
          </div>
        </div>

        <div className="form-section">
          <h3>Espacios de Referencia</h3>
          <p className="section-description">
            Los espacios de referencia son enlaces que aparecerán en la noticia dirigiendo a 
            fuentes adicionales, sitios relacionados o más información. Puedes agregar un texto 
            descriptivo opcional (como "Fuente:") que aparecerá antes del enlace.
          </p>
          
          <div className="espacios-referencia-container">
            {espaciosReferencia.map((_, index) => renderEspacioReferencia(index))}
          </div>

          <button
            type="button"
            onClick={addEspacioReferencia}
            className="add-espacio-btn"
          >
            + Agregar Espacio de Referencia
          </button>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="cancel-btn">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Actualizando...' : 'Actualizar Noticia'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarNews;