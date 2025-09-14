import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext'; // Usar el contexto
import api from '../context/axiosConfig';
import './crear-issue.css';

const CrearIssue = () => {
  const navigate = useNavigate();
  const { user, loading: userLoading } = useUser(); // Usar el contexto del usuario
  const [loading, setLoading] = useState(false);
  const [estados, setEstados] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [imageFiles, setImageFiles] = useState({});
  const [backstageFiles, setBackstageFiles] = useState({});
  // URLs de previsualización
  const [imagePreviewUrls, setImagePreviewUrls] = useState({});
  const [backstagePreviewUrls, setBackstagePreviewUrls] = useState({});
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
    fecha_publicacion: new Date().toISOString().split('T')[0],
    estado: '',
    autor: ''
  });

  useEffect(() => {
    if (!userLoading && user) {
      loadInitialData();
    }
  }, [user, userLoading]);

  // Cleanup function para liberar URLs de objeto cuando el componente se desmonte
  useEffect(() => {
    return () => {
      // Limpiar todas las URLs de previsualización
      Object.values(imagePreviewUrls).forEach(url => {
        if (url) URL.revokeObjectURL(url);
      });
      Object.values(backstagePreviewUrls).forEach(url => {
        if (url) URL.revokeObjectURL(url);
      });
    };
  }, []);

  const loadInitialData = async () => {
    try {
      // Corregir las URLs de los endpoints
      const [estadosRes, trabajadoresRes] = await Promise.all([
        api.get('/api/v1/estados-publicacion/'), // Corregido: agregar /api/v1/
        api.get('/api/v1/trabajadores-list/') // Corregido: agregar /api/v1/
      ]);
      
      setEstados(estadosRes.data);
      setTrabajadores(trabajadoresRes.data);
      
      // Establecer el autor como el usuario actual si es trabajador
      if (user && (user.isWorker || user.trabajador)) {
        setFormData(prev => ({
          ...prev,
          autor: user.id
        }));
      }
      
      // Establecer estado por defecto (borrador)
      const estadoBorrador = estadosRes.data.find(
        estado => estado.nombre_estado === 'borrador'
      );
      if (estadoBorrador) {
        setFormData(prev => ({
          ...prev,
          estado: estadoBorrador.id
        }));
      }
    } catch (error) {
      console.error('Error loading initial data:', error);
      alert('Error al cargar los datos iniciales');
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
    const fieldKey = `${isBackstage ? 'backstage' : 'imagen'}_${imageNumber}_local`;
    
    if (isBackstage) {
      // Limpiar la URL anterior si existe
      const oldUrl = backstagePreviewUrls[fieldKey];
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
      }
      
      setBackstageFiles(prev => ({
        ...prev,
        [fieldKey]: file
      }));
      
      // Crear URL de previsualización si hay archivo
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setBackstagePreviewUrls(prev => ({
          ...prev,
          [fieldKey]: previewUrl
        }));
      } else {
        setBackstagePreviewUrls(prev => {
          const newPreviews = { ...prev };
          delete newPreviews[fieldKey];
          return newPreviews;
        });
      }
    } else {
      // Limpiar la URL anterior si existe
      const oldUrl = imagePreviewUrls[fieldKey];
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
      }
      
      setImageFiles(prev => ({
        ...prev,
        [fieldKey]: file
      }));
      
      // Crear URL de previsualización si hay archivo
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        setImagePreviewUrls(prev => ({
          ...prev,
          [fieldKey]: previewUrl
        }));
      } else {
        setImagePreviewUrls(prev => {
          const newPreviews = { ...prev };
          delete newPreviews[fieldKey];
          return newPreviews;
        });
      }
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Crear FormData para enviar archivos
      const submitData = new FormData();
      
      // Agregar todos los campos del formulario
      Object.keys(formData).forEach(key => {
        if (formData[key] !== '') {
          submitData.append(key, formData[key]);
        }
      });

      // Agregar espacios de referencia como JSON
      if (espaciosReferencia.length > 0) {
        submitData.append('espacios_referencia', JSON.stringify(espaciosReferencia));
      }

      // Agregar imágenes normales
      Object.keys(imageFiles).forEach(key => {
        if (imageFiles[key]) {
          submitData.append(key, imageFiles[key]);
        }
      });

      // Agregar imágenes de backstage
      Object.keys(backstageFiles).forEach(key => {
        if (backstageFiles[key]) {
          submitData.append(key, backstageFiles[key]);
        }
      });

      console.log('Enviando datos:', Object.fromEntries(submitData)); // Debug

      // Corregir la URL del endpoint para crear contenido
      const response = await api.post('/api/v1/contenido/', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Issue creado exitosamente');
      navigate(`/issues/${response.data.id}`);
    } catch (error) {
      console.error('Error creating issue:', error);
      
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
      
      alert('Error al crear el issue: ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const renderImageUpload = (imageNumber, isBackstage = false) => {
    const fieldName = isBackstage ? `backstage_${imageNumber}` : `imagen_${imageNumber}`;
    const fieldKey = `${fieldName}_local`;
    const displayName = isBackstage ? `Backstage ${imageNumber}` : `Imagen ${imageNumber}`;
    
    // Obtener la URL de previsualización
    const previewUrl = isBackstage ? 
      backstagePreviewUrls[fieldKey] : 
      imagePreviewUrls[fieldKey];
    
    return (
      <div key={fieldName} className="image-upload-field">
        <label>{displayName}:</label>
        
        {previewUrl && (
          <div className="existing-image-preview">
            <img 
              src={previewUrl} 
              alt={displayName}
              style={{ maxWidth: '200px', maxHeight: '150px', objectFit: 'cover', marginBottom: '10px' }}
            />
            <p style={{ margin: 0, fontSize: '12px', color: '#666', fontStyle: 'italic' }}>Vista previa</p>
          </div>
        )}
        
        <input
          type="file"
          accept="image/*"
          onChange={(e) => handleImageChange(imageNumber, e.target.files[0], isBackstage)}
        />
        <small className="field-help">
          Sube una imagen (opcional)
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
                value={espacio.texto_descriptivo}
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
                value={espacio.texto_mostrar}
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
                value={espacio.url}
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

  // Mostrar carga mientras se verifica el usuario
  if (userLoading) {
    return (
      <div className="loading">
        <p>Cargando...</p>
      </div>
    );
  }

  // Verificar autorización
  if (!user || (!user.trabajador && !user.isWorker)) {
    return (
      <div className="unauthorized">
        <h2>Acceso no autorizado</h2>
        <p>Solo los trabajadores pueden crear issues.</p>
        <button onClick={() => navigate('/')}>Volver al inicio</button>
      </div>
    );
  }

  return (
    <div className="crear-issue-container">
      <div className="crear-issue-header">
        <h1>Crear Nuevo Issue</h1>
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
            {loading ? 'Creando...' : 'Crear Issue'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CrearIssue;