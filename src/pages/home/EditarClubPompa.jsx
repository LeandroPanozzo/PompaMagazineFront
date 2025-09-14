import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './crear-editorial.css'; // Reutilizamos los mismos estilos

const EditarClubPompa = () => {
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
    categoria: 'club_pompa',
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
      
      console.log('=== DEBUG LOAD CONTENT ===');
      console.log('Contenido completo:', contenido);
      console.log('Espacios referencia raw:', contenido.espacios_referencia);
      console.log('Espacios referencia display:', contenido.espacios_referencia_display);
      
      // Guardar todos los datos del contenido para mostrar imágenes existentes
      setContenidoData(contenido);
      
      setFormData({
        categoria: contenido.categoria,
        titulo: contenido.titulo || '',
        fecha_publicacion: contenido.fecha_publicacion || '',
        estado: contenido.estado || '',
        autor: contenido.autor || ''
      });

      // FIXED: Cargar espacios de referencia con múltiples fuentes de datos
      let espaciosExistentes = [];
      
      // Intentar cargar desde diferentes propiedades que pueden contener los espacios
      if (contenido.espacios_referencia_display && Array.isArray(contenido.espacios_referencia_display)) {
        espaciosExistentes = contenido.espacios_referencia_display;
        console.log('Cargando desde espacios_referencia_display:', espaciosExistentes);
      } else if (contenido.espacios_referencia && Array.isArray(contenido.espacios_referencia)) {
        espaciosExistentes = contenido.espacios_referencia;
        console.log('Cargando desde espacios_referencia:', espaciosExistentes);
      } else {
        console.log('No se encontraron espacios de referencia en la respuesta');
      }
      
      if (espaciosExistentes.length > 0) {
        // Transformar los datos si es necesario para que tengan la estructura correcta
        const espaciosFormateados = espaciosExistentes.map((espacio, index) => ({
          texto_descriptivo: espacio.texto_descriptivo || '',
          texto_mostrar: espacio.texto_mostrar || '',
          url: espacio.url || '',
          orden: espacio.orden || index + 1
        }));
        
        setEspaciosReferencia(espaciosFormateados);
        console.log('Espacios referencia cargados:', espaciosFormateados);
      } else {
        console.log('No hay espacios de referencia para cargar');
        setEspaciosReferencia([]);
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

      // Agregar espacios de referencia válidos
      const espaciosValidos = espaciosReferencia.filter(
        espacio => espacio.texto_mostrar.trim() && espacio.url.trim()
      );
      
      console.log('=== DEBUG SUBMIT ===');
      console.log('Espacios válidos a enviar:', espaciosValidos);
      
      if (espaciosValidos.length > 0) {
        submitData.append('espacios_referencia', JSON.stringify(espaciosValidos));
      }

      const response = await api.put(`/api/v1/contenido/${id}/`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      console.log('Respuesta del servidor:', response.data);
      alert('Club Pompa actualizado exitosamente');
      navigate(`/club-pompa/${response.data.id}`);
    } catch (error) {
      console.error('Error updating club pompa:', error);
      
      let errorMessage = 'Error desconocido';
      if (error.response?.data) {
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
      
      alert('Error al actualizar el club pompa: ' + errorMessage);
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
        <div className="image-header">
          <label>Imagen {imageNumber}:</label>
        </div>
        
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
    
    console.log(`Renderizando espacio ${index}:`, espacio);
    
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
        
        <div className="form-group">
          <label>Texto descriptivo (opcional)</label>
          <input
            type="text"
            value={espacio.texto_descriptivo || ''}
            onChange={(e) => handleEspacioReferenciaChange(index, 'texto_descriptivo', e.target.value)}
            placeholder="Ej: Photographer, Fashion Stylist, Designer"
            maxLength="200"
          />
          <small className="field-description">
            Descripción opcional del rol o tipo de enlace
          </small>
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label>Texto a mostrar *</label>
            <input
              type="text"
              value={espacio.texto_mostrar || ''}
              onChange={(e) => handleEspacioReferenciaChange(index, 'texto_mostrar', e.target.value)}
              placeholder="Ej: FFLORENC, @clubpompa"
              maxLength="200"
              required
            />
            <small className="field-description">
              Texto que aparecerá como enlace clickeable
            </small>
          </div>
          <div className="form-group">
            <label>URL *</label>
            <input
              type="url"
              value={espacio.url || ''}
              onChange={(e) => handleEspacioReferenciaChange(index, 'url', e.target.value)}
              placeholder="https://instagram.com/clubpompa"
              required
            />
            <small className="field-description">
              Enlace de destino (debe incluir https://)
            </small>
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
        <p>Solo los trabajadores pueden editar contenido de Club Pompa.</p>
        <button onClick={() => navigate('/')}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="crear-editorial-container">
      <div className="crear-editorial-header">
        <h1>Editar Club Pompa</h1>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Volver
        </button>
      </div>

      {/* DEBUG: Mostrar información de espacios cargados */}
      <div style={{ background: '#f0f0f0', padding: '10px', margin: '10px 0', fontSize: '12px' }}>
        <strong>DEBUG:</strong> Espacios de referencia cargados: {espaciosReferencia.length}
        {espaciosReferencia.map((esp, idx) => (
          <div key={idx}>
            - Espacio {idx + 1}: "{esp.texto_mostrar}" → {esp.url}
          </div>
        ))}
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
              placeholder="Título del contenido de Club Pompa"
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
            Los espacios de referencia son enlaces que aparecerán en el contenido dirigiendo a redes sociales, 
            tiendas u otros sitios relacionados con Club Pompa. Puedes incluir una descripción opcional 
            para cada enlace (ej: "Photographer", "Fashion Stylist").
          </p>
          
          <div className="espacios-referencia-container">
            {espaciosReferencia.length > 0 ? (
              espaciosReferencia.map((_, index) => renderEspacioReferencia(index))
            ) : (
              <p style={{ color: '#666', fontStyle: 'italic' }}>
                No hay espacios de referencia. Haz clic en "Agregar" para crear uno.
              </p>
            )}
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
            {loading ? 'Actualizando...' : 'Actualizar Club Pompa'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarClubPompa;