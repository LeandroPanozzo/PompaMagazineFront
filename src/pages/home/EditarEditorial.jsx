import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './crear-editorial.css';

const EditarEditorial = () => {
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
    categoria: 'editorials',
    titulo: '',
    fecha_publicacion: '',
    estado: '',
    autor: ''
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
      api.get('/api/v1/estados-publicacion/'),  // Added /api/v1/ prefix
      api.get('/api/v1/trabajadores-list/')     // Added /api/v1/ prefix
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
    const response = await api.get(`/api/v1/contenido/${id}/`);  // Added /api/v1/ prefix
    const contenido = response.data;
    
    // Rest of your loadContent logic remains the same...
    setContenidoData(contenido);
    
    setFormData({
      categoria: contenido.categoria,
      titulo: contenido.titulo || '',
      fecha_publicacion: contenido.fecha_publicacion || '',
      estado: contenido.estado || '',
      autor: contenido.autor || ''
    });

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
    
    // Add all form fields
    Object.keys(formData).forEach(key => {
      if (formData[key] !== '') {
        submitData.append(key, formData[key]);
      }
    });

    // Add images
    Object.keys(imageFiles).forEach(key => {
      if (imageFiles[key]) {
        submitData.append(key, imageFiles[key]);
      }
    });

    // Add valid reference spaces
    const espaciosValidos = espaciosReferencia.filter(
      espacio => espacio.texto_mostrar.trim() && espacio.url.trim()
    );
    
    if (espaciosValidos.length > 0) {
      submitData.append('espacios_referencia', JSON.stringify(espaciosValidos));
    }

    const response = await api.put(`/api/v1/contenido/${id}/`, submitData, {  // Added /api/v1/ prefix
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    alert('Editorial actualizado exitosamente');
    navigate(`/editorials/${response.data.id}`);
  } catch (error) {
    console.error('Error updating editorial:', error);
    
    let errorMessage = 'Error desconocido';
    if (error.response?.data) {
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (error.response.data.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response.data.error) {
        errorMessage = error.response.data.error;
      } else {
        errorMessage = JSON.stringify(error.response.data);
      }
    }
    
    alert('Error al actualizar el editorial: ' + errorMessage);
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
            placeholder="Ej: Photographer, Fashion Stylist, Hair Artist..."
            maxLength="200"
          />
          <small className="field-help">
            Texto que aparece antes del link (ej: "Photographer:")
          </small>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Texto a mostrar *</label>
            <input
              type="text"
              value={espacio.texto_mostrar}
              onChange={(e) => handleEspacioReferenciaChange(index, 'texto_mostrar', e.target.value)}
              placeholder="Ej: FFLORENC, Berta Oporto..."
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
        <p>Solo los trabajadores pueden editar editorials.</p>
        <button onClick={() => navigate('/')}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="crear-editorial-container">
      <div className="crear-editorial-header">
        <h1>Editar Editorial</h1>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Volver
        </button>
      </div>

      <form onSubmit={handleSubmit} className="crear-editorial-form">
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
              placeholder="Título del editorial"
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
            Los espacios de referencia son enlaces que aparecerán en el editorial dirigiendo a tiendas, 
            redes sociales u otros sitios relacionados. Puedes agregar un texto descriptivo opcional 
            (como "Photographer:") que aparecerá antes del enlace.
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
            {loading ? 'Actualizando...' : 'Actualizar Editorial'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarEditorial;