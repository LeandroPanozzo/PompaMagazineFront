import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './crear-issue.css';

const EditarIssue = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [loadingContent, setLoadingContent] = useState(true);
  const [estados, setEstados] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [imageFiles, setImageFiles] = useState({});
  const [backstageFiles, setBackstageFiles] = useState({});
  const [contenidoData, setContenidoData] = useState(null);
  // Espacios de referencia
  const [espaciosReferencia, setEspaciosReferencia] = useState([]);

  const [formData, setFormData] = useState({
    categoria: 'issues',
    titulo: '',
    numero_issue: '',
    nombre_modelo: '',
    subtitulo_issue: '',
    frase_final_issue: '',
    video_youtube_issue: '',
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
    
    // Guardar todos los datos del contenido para mostrar imágenes existentes
    setContenidoData(contenido);
    
    // CORRECCIÓN: Asegurar tipos correctos al cargar los datos
    setFormData({
      categoria: contenido.categoria || 'issues',
      titulo: contenido.titulo || '',
      numero_issue: contenido.numero_issue || '', // Mantener como string vacío si es null
      nombre_modelo: contenido.nombre_modelo || '',
      subtitulo_issue: contenido.subtitulo_issue || '',
      frase_final_issue: contenido.frase_final_issue || '',
      video_youtube_issue: contenido.video_youtube_issue || '',
      fecha_publicacion: contenido.fecha_publicacion || '', // Asegurar formato de fecha
      estado: contenido.estado ? contenido.estado.toString() : '', // Convertir a string
      autor: contenido.autor ? contenido.autor.toString() : '' // Convertir a string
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

  const handleImageChange = (imageNumber, file, isBackstage = false) => {
    if (isBackstage) {
      setBackstageFiles(prev => ({
        ...prev,
        [`backstage_${imageNumber}_local`]: file
      }));
    } else {
      setImageFiles(prev => ({
        ...prev,
        [`imagen_${imageNumber}_local`]: file
      }));
    }
  };

  // Funciones para manejar espacios de referencia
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

  const updateEspacioReferencia = (index, field, value) => {
    setEspaciosReferencia(prev => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        [field]: value
      };
      return updated;
    });
  };

  const removeEspacioReferencia = (index) => {
    setEspaciosReferencia(prev => {
      const updated = prev.filter((_, i) => i !== index);
      // Reordenar los números de orden
      return updated.map((espacio, i) => ({
        ...espacio,
        orden: i + 1
      }));
    });
  };

  const validateForm = () => {
  if (!formData.titulo.trim()) {
    alert('El título es obligatorio');
    return false;
  }
  if (!formData.nombre_modelo.trim()) {
    alert('El nombre del modelo es obligatorio');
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
  
  // NUEVA VALIDACIÓN: Verificar formato de fecha
  if (!formData.fecha_publicacion) {
    alert('La fecha de publicación es obligatoria');
    return false;
  }
  
  // Validar que la fecha esté en formato correcto
  const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!fechaRegex.test(formData.fecha_publicacion)) {
    alert('La fecha debe estar en formato YYYY-MM-DD');
    return false;
  }

  // Validar espacios de referencia
  for (let i = 0; i < espaciosReferencia.length; i++) {
    const espacio = espaciosReferencia[i];
    if (!espacio.texto_mostrar.trim()) {
      alert(`El texto a mostrar es obligatorio en el espacio de referencia ${i + 1}`);
      return false;
    }
    if (!espacio.url.trim()) {
      alert(`La URL es obligatoria en el espacio de referencia ${i + 1}`);
      return false;
    }
    // Validar formato de URL básico
    try {
      new URL(espacio.url);
    } catch {
      alert(`La URL en el espacio de referencia ${i + 1} no tiene un formato válido`);
      return false;
    }
  }

  return true;
};

  // En tu handleSubmit, reemplaza la parte del request con esto:

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) {
    return;
  }

  setLoading(true);

  try {
    const submitData = new FormData();
    
    // DEBUG: Log de datos antes de enviar
    console.log('FormData antes del envío:', {
      formData,
      espaciosReferencia,
      imageFiles: Object.keys(imageFiles),
      backstageFiles: Object.keys(backstageFiles)
    });
    
    // CORRECCIÓN: Agregar campos con validación de tipos correcta
    Object.keys(formData).forEach(key => {
      const value = formData[key];
      if (value !== '' && value !== null && value !== undefined) {
        // Manejo especial para campos numéricos
        if (key === 'numero_issue') {
          if (value && value !== '') {
            // Convertir a número o enviar como null si está vacío
            const numValue = parseInt(value);
            if (!isNaN(numValue)) {
              submitData.append(key, numValue.toString());
            }
          }
          // Si está vacío, no agregarlo (se asignará automáticamente)
        } else if (key === 'autor' || key === 'estado') {
          // Asegurar que autor y estado sean números
          const numValue = parseInt(value);
          if (!isNaN(numValue)) {
            submitData.append(key, numValue.toString());
          } else {
            console.error(`Valor inválido para ${key}:`, value);
            throw new Error(`${key} debe ser un número válido`);
          }
        } else {
          // Para otros campos, convertir a string
          submitData.append(key, String(value));
        }
        console.log(`Added ${key}:`, value, typeof value);
      }
    });

    // CORRECCIÓN: Validar que los campos requeridos estén presentes
    const requiredFields = ['categoria', 'titulo', 'autor', 'estado', 'fecha_publicacion', 'nombre_modelo'];
    for (const field of requiredFields) {
      if (!submitData.has(field)) {
        throw new Error(`Campo requerido faltante: ${field}`);
      }
    }

    // Agregar espacios de referencia como JSON
    if (espaciosReferencia.length > 0) {
      // CORRECCIÓN: Validar estructura de espacios de referencia
      const validatedEspacios = espaciosReferencia.map((espacio, index) => {
        return {
          texto_descriptivo: espacio.texto_descriptivo || '',
          texto_mostrar: espacio.texto_mostrar || '',
          url: espacio.url || '',
          orden: espacio.orden || (index + 1)
        };
      });
      
      const espaciosJson = JSON.stringify(validatedEspacios);
      submitData.append('espacios_referencia', espaciosJson);
      console.log('Espacios de referencia JSON:', espaciosJson);
    } else {
      // Enviar array vacío para limpiar espacios existentes
      submitData.append('espacios_referencia', JSON.stringify([]));
    }

    // Agregar imágenes normales
    Object.keys(imageFiles).forEach(key => {
      if (imageFiles[key]) {
        submitData.append(key, imageFiles[key]);
        console.log(`Added image file ${key}:`, imageFiles[key].name);
      }
    });

    // Agregar imágenes de backstage
    Object.keys(backstageFiles).forEach(key => {
      if (backstageFiles[key]) {
        submitData.append(key, backstageFiles[key]);
        console.log(`Added backstage file ${key}:`, backstageFiles[key].name);
      }
    });

    // DEBUG: Mostrar todo lo que se va a enviar
    console.log('FormData entries:');
    for (let pair of submitData.entries()) {
      console.log(pair[0] + ':', pair[1]);
    }

    console.log('Sending PUT request to:', `/api/v1/contenido/${id}/`);
    
    // CORRECCIÓN CRÍTICA: No establecer Content-Type para FormData
    // Axios lo hace automáticamente y agrega el boundary correcto
    const response = await api.put(`/api/v1/contenido/${id}/`, submitData);

    console.log('Update successful:', response.data);
    alert('Issue actualizado exitosamente');
    navigate(`/issue/${response.data.id}`);
  } catch (error) {
    console.error('Error updating issue:', error);
    console.error('Error response:', error.response);
    
    let errorMessage = 'Error desconocido';
    if (error.response?.data) {
      console.error('Error data:', error.response.data);
      
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (error.response.data.detail) {
        errorMessage = error.response.data.detail;
      } else if (error.response.data.error) {
        errorMessage = error.response.data.error;
      } else {
        // Mostrar errores de validación específicos
        const errors = [];
        for (const [field, fieldErrors] of Object.entries(error.response.data)) {
          if (Array.isArray(fieldErrors)) {
            errors.push(`${field}: ${fieldErrors.join(', ')}`);
          } else if (typeof fieldErrors === 'object') {
            // Manejar errores anidados
            for (const [subField, subErrors] of Object.entries(fieldErrors)) {
              if (Array.isArray(subErrors)) {
                errors.push(`${field}.${subField}: ${subErrors.join(', ')}`);
              } else {
                errors.push(`${field}.${subField}: ${subErrors}`);
              }
            }
          } else {
            errors.push(`${field}: ${fieldErrors}`);
          }
        }
        errorMessage = errors.join('\n');
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    alert('Error al actualizar el issue:\n' + errorMessage);
  } finally {
    setLoading(false);
  }
};

  const renderImageUpload = (imageNumber, isBackstage = false) => {
    const fieldName = isBackstage ? `backstage_${imageNumber}` : `imagen_${imageNumber}`;
    const displayName = isBackstage ? `Backstage ${imageNumber}` : `Imagen ${imageNumber}`;
    
    // Obtener la URL de la imagen existente
    const existingImageUrl = contenidoData?.[fieldName];
    
    return (
      <div key={fieldName} className="image-upload-field">
        <label>{displayName}:</label>
        
        {existingImageUrl && (
          <div className="existing-image-preview">
            <img 
              src={existingImageUrl} 
              alt={displayName}
              style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', marginBottom: '10px' }}
            />
            <p style={{ margin: 0, fontSize: '12px', color: '#666', fontStyle: 'italic' }}>Imagen actual</p>
          </div>
        )}
        
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(imageNumber, e.target.files[0], isBackstage)}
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

  // Componente para renderizar espacios de referencia
  const renderEspaciosReferencia = () => (
    <div className="form-section">
      <div className="section-header">
        <h3>Espacios de Referencia</h3>
        <button 
          type="button" 
          onClick={addEspacioReferencia}
          className="add-btn"
        >
          + Agregar Referencia
        </button>
      </div>
      
      {espaciosReferencia.map((espacio, index) => (
        <div key={index} className="espacio-referencia-item">
          <div className="form-row">
            <div className="form-group">
              <label>Texto Descriptivo</label>
              <input
                type="text"
                value={espacio.texto_descriptivo || ''}
                onChange={(e) => updateEspacioReferencia(index, 'texto_descriptivo', e.target.value)}
                placeholder="ej: Photographer, Fashion Stylist"
                maxLength="200"
              />
              <small className="field-help">
                Descripción opcional del rol o tipo de referencia
              </small>
            </div>
            
            <div className="form-group">
              <label>Texto a Mostrar *</label>
              <input
                type="text"
                value={espacio.texto_mostrar || ''}
                onChange={(e) => updateEspacioReferencia(index, 'texto_mostrar', e.target.value)}
                placeholder="ej: FFLORENC"
                maxLength="200"
                required
              />
              <small className="field-help">
                Texto que aparecerá como enlace
              </small>
            </div>
          </div>
          
          <div className="form-row">
            <div className="form-group">
              <label>URL *</label>
              <input
                type="url"
                value={espacio.url || ''}
                onChange={(e) => updateEspacioReferencia(index, 'url', e.target.value)}
                placeholder="https://www.instagram.com/usuario"
                required
              />
              <small className="field-help">
                URL completa hacia la que debe dirigir el enlace
              </small>
            </div>
            
            <div className="form-group">
              <button 
                type="button"
                onClick={() => removeEspacioReferencia(index)}
                className="remove-btn"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      ))}
      
      {espaciosReferencia.length === 0 && (
        <div className="empty-state">
          <p>
            No hay espacios de referencia agregados. 
            Haz clic en "Agregar Referencia" para añadir créditos, links a fotógrafos, estilistas, etc.
          </p>
        </div>
      )}
    </div>
  );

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
        <p>Solo los trabajadores pueden editar issues.</p>
        <button onClick={() => navigate('/')}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="crear-issue-container">
      <div className="crear-issue-header">
        <h1>Editar Issue</h1>
        <button className="back-btn" onClick={() => navigate(-1)}>
          ← Volver
        </button>
      </div>

      <form onSubmit={handleSubmit} className="crear-issue-form">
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
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Número de Issue</label>
              <input
                type="number"
                name="numero_issue"
                value={formData.numero_issue}
                onChange={handleInputChange}
                placeholder="Se asignará automáticamente si se deja vacío"
              />
            </div>

            <div className="form-group">
              <label>Nombre del Modelo *</label>
              <input
                type="text"
                name="nombre_modelo"
                value={formData.nombre_modelo}
                onChange={handleInputChange}
                required
                maxLength="200"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Subtítulo del Issue</label>
            <textarea
              name="subtitulo_issue"
              value={formData.subtitulo_issue}
              onChange={handleInputChange}
              rows="3"
            />
          </div>

          <div className="form-group">
            <label>Frase Final</label>
            <textarea
              name="frase_final_issue"
              value={formData.frase_final_issue}
              onChange={handleInputChange}
              rows="2"
            />
          </div>

          <div className="form-group">
            <label>Video de YouTube (URL)</label>
            <input
              type="url"
              name="video_youtube_issue"
              value={formData.video_youtube_issue}
              onChange={handleInputChange}
              placeholder="https://www.youtube.com/watch?v=..."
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

        {renderEspaciosReferencia()}

        <div className="form-section">
          <h3>Imágenes Principales</h3>
          <p className="section-description">
            Sube nuevas imágenes para reemplazar las existentes. Si no subes una imagen nueva, se mantendrá la actual.
          </p>
          <div className="images-grid">
            {Array.from({length: 30}, (_, i) => i + 1).map(num => renderImageUpload(num))}
          </div>
        </div>

        <div className="form-section">
          <h3>Imágenes de Backstage</h3>
          <div className="images-grid">
            {Array.from({length: 30}, (_, i) => i + 1).map(num => renderImageUpload(num, true))}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="cancel-btn">
            Cancelar
          </button>
          <button type="submit" disabled={loading} className="submit-btn">
            {loading ? 'Actualizando...' : 'Actualizar Issue'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditarIssue;