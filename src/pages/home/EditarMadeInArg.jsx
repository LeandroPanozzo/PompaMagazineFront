import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './CrearMadeInArg.css';

const EditarMadeInArg = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const location = useLocation();
  const { user, loading: userLoading } = useUser();
  const [loading, setLoading] = useState(false);
  const [loadingContent, setLoadingContent] = useState(true);
  
  // Determine tipo from the current location path
  const tipo = location.pathname.includes('/editar-tienda/') ? 'tienda' : 'artista';
  
  // Estados para Tienda
  const [tiendaData, setTiendaData] = useState({
    titulo: '',
    subtitulo: '',
    descripcion: '',
    link_instagram: '',
    link_sitio_web: '',
    imagen_portada_local: null,
    activa: true
  });

  // Estados para Artista
  const [artistaData, setArtistaData] = useState({
    titulo: '',
    subtitulo: '',
    descripcion: '',
    video_youtube: '',
    link_instagram: '',
    link_sitio_web: '',
    link_spotify: '',
    link_otros: '',
    activo: true
  });

  // Estados para imágenes del artista (hasta 20)
  const [imagenesArtista, setImagenesArtista] = useState({});

  // Estados para productos de la tienda
  const [productos, setProductos] = useState([]);
  const [mostrarProductos, setMostrarProductos] = useState(false);
  const [productosEliminados, setProductosEliminados] = useState([]);
  const [contenidoData, setContenidoData] = useState(null);

  // Verificar permisos
  useEffect(() => {
    if (!userLoading && (!user || (!user.trabajador && !user.isWorker))) {
      navigate('/');
      return;
    }
  }, [user, userLoading, navigate]);

  // Cargar contenido
  useEffect(() => {
    if (!userLoading && user && id && tipo) {
      loadContent();
    }
  }, [user, userLoading, id, tipo]);

  const loadContent = async () => {
    try {
      setLoadingContent(true);
      let response;

      if (tipo === 'tienda') {
        response = await api.get(`/api/v1/tiendas/${id}/`);
        const tienda = response.data;
        
        setContenidoData(tienda);
        setTiendaData({
          titulo: tienda.titulo || '',
          subtitulo: tienda.subtitulo || '',
          descripcion: tienda.descripcion || '',
          link_instagram: tienda.link_instagram || '',
          link_sitio_web: tienda.link_sitio_web || '',
          imagen_portada_local: null,
          activa: tienda.activa !== undefined ? tienda.activa : true
        });

        // Cargar productos si los hay
        if (tienda.productos && tienda.productos.length > 0) {
          setProductos(tienda.productos.map(producto => ({
            ...producto,
            imagen_local: null, // Para nuevas imágenes
            isExisting: true // Marcar como existente
          })));
          setMostrarProductos(true);
        }

      } else if (tipo === 'artista') {
        response = await api.get(`/api/v1/artistas/${id}/`);
        const artista = response.data;
        
        setContenidoData(artista);
        setArtistaData({
          titulo: artista.titulo || '',
          subtitulo: artista.subtitulo || '',
          descripcion: artista.descripcion || '',
          video_youtube: artista.video_youtube || '',
          link_instagram: artista.link_instagram || '',
          link_sitio_web: artista.link_sitio_web || '',
          link_spotify: artista.link_spotify || '',
          link_otros: artista.link_otros || '',
          activo: artista.activo !== undefined ? artista.activo : true
        });

        // Limpiar imágenes del artista (para nuevas imágenes)
        setImagenesArtista({});
      }
    } catch (error) {
      console.error('Error loading content:', error);
      alert(`Error al cargar ${tipo}: ${error.response?.data?.detail || error.message}`);
      navigate('/adminContent');
    } finally {
      setLoadingContent(false);
    }
  };

  // Manejadores para Tienda
  const handleTiendaChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    
    if (type === 'file') {
      setTiendaData(prev => ({
        ...prev,
        [name]: files[0]
      }));
    } else if (type === 'checkbox') {
      setTiendaData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setTiendaData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Manejadores para Artista
  const handleArtistaChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setArtistaData(prev => ({
        ...prev,
        [name]: checked
      }));
    } else {
      setArtistaData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  // Manejador para imágenes del artista
  const handleImagenArtistaChange = (numeroImagen, file) => {
    setImagenesArtista(prev => ({
      ...prev,
      [`imagen_${numeroImagen}_local`]: file
    }));
  };

  // Agregar producto a la tienda
  const agregarProducto = () => {
    const nuevoProducto = {
      id: `new_${Date.now()}`, // ID temporal para productos nuevos
      nombre: '',
      descripcion: '',
      categoria: 'indumentaria',
      link_producto: '',
      precio: '',
      moneda: 'ARS',
      imagen_local: null,
      orden: productos.length + 1,
      activo: true,
      isExisting: false // Nuevo producto
    };
    setProductos([...productos, nuevoProducto]);
  };

  // Actualizar producto
  const actualizarProducto = (id, campo, valor) => {
    setProductos(productos.map(producto => 
      producto.id === id ? { ...producto, [campo]: valor } : producto
    ));
  };

  // Eliminar producto
  const eliminarProducto = (id) => {
    const producto = productos.find(p => p.id === id);
    
    if (producto.isExisting) {
      // Si es un producto existente, añadirlo a la lista de eliminados
      setProductosEliminados(prev => [...prev, id]);
    }
    
    // Quitar de la lista de productos
    setProductos(productos.filter(producto => producto.id !== id));
  };

  // Actualizar tienda
  const actualizarTienda = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Crear FormData para la tienda
      const formData = new FormData();
      
      Object.keys(tiendaData).forEach(key => {
        const value = tiendaData[key];
        if (value !== null && value !== undefined && value !== '') {
          formData.append(key, typeof value === 'boolean' ? value.toString() : value);
        }
      });

      // Actualizar la tienda
      const tiendaResponse = await api.put(`/api/v1/tiendas/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Eliminar productos marcados para eliminación
      for (const productoId of productosEliminados) {
        try {
          await api.delete(`/api/v1/productos/${productoId}/`);
        } catch (error) {
          console.warn(`Error eliminando producto ${productoId}:`, error);
        }
      }

      // Actualizar/crear productos
      for (const producto of productos) {
        const productoFormData = new FormData();
        productoFormData.append('tienda', id);
        productoFormData.append('nombre', producto.nombre);
        productoFormData.append('categoria', producto.categoria);
        productoFormData.append('link_producto', producto.link_producto);
        
        if (producto.descripcion) productoFormData.append('descripcion', producto.descripcion);
        if (producto.precio) productoFormData.append('precio', producto.precio);
        if (producto.moneda) productoFormData.append('moneda', producto.moneda);
        if (producto.imagen_local) productoFormData.append('imagen_local', producto.imagen_local);
        
        productoFormData.append('orden', producto.orden);
        productoFormData.append('activo', producto.activo);

        if (producto.isExisting) {
          // Actualizar producto existente
          await api.put(`/api/v1/productos/${producto.id}/`, productoFormData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
        } else {
          // Crear nuevo producto
          await api.post('/api/v1/productos/', productoFormData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
          });
        }
      }

      alert('Tienda actualizada exitosamente!');
      navigate('/adminContent');

    } catch (error) {
      console.error('Error al actualizar tienda:', error);
      
      if (error.response?.data) {
        const errors = Object.entries(error.response.data)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        alert(`Errores de validación:\n${errors}`);
      } else {
        alert('Error al actualizar la tienda. Por favor, verifica los datos.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Actualizar artista
  const actualizarArtista = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      
      // Añadir datos básicos del artista
      Object.keys(artistaData).forEach(key => {
        if (artistaData[key] !== null && artistaData[key] !== '') {
          formData.append(key, artistaData[key]);
        }
      });

      // Añadir imágenes nuevas
      Object.keys(imagenesArtista).forEach(key => {
        if (imagenesArtista[key]) {
          formData.append(key, imagenesArtista[key]);
        }
      });

      await api.put(`/api/v1/artistas/${id}/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      alert('Artista actualizado exitosamente!');
      navigate('/adminContent');

    } catch (error) {
      console.error('Error al actualizar artista:', error);
      
      if (error.response?.data) {
        const errors = Object.entries(error.response.data)
          .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        alert(`Errores de validación:\n${errors}`);
      } else {
        alert('Error al actualizar el artista. Por favor, verifica los datos.');
      }
    } finally {
      setLoading(false);
    }
  };

  const renderImagenExistente = (numeroImagen, urlImagen) => {
    if (!urlImagen) return null;
    
    return (
      <div className="existing-image-preview">
        <img 
          src={urlImagen} 
          alt={`Imagen ${numeroImagen}`}
          style={{ 
            maxWidth: '150px', 
            maxHeight: '150px', 
            objectFit: 'cover', 
            marginBottom: '10px',
            borderRadius: '4px'
          }}
        />
        <p style={{ 
          margin: 0, 
          fontSize: '12px', 
          color: '#666', 
          fontStyle: 'italic' 
        }}>
          Imagen actual
        </p>
      </div>
    );
  };

  if (userLoading || loadingContent) {
    return <div className="loading-container">Cargando...</div>;
  }

  if (!user || (!user.trabajador && !user.isWorker)) {
    return <div className="error-container">No tienes permisos para acceder a esta página</div>;
  }

  return (
    <div className="crear-madeinarg-container">
      <div className="crear-madeinarg-header">
        <h1>Editar {tipo === 'tienda' ? 'Tienda' : 'Artista'}</h1>
        <button 
          className="btn-back" 
          onClick={() => navigate('/adminContent')}
        >
          Volver a Administración
        </button>
      </div>

      {/* Formulario para Tienda */}
      {tipo === 'tienda' && (
        <form onSubmit={actualizarTienda} className="tienda-form">
          <div className="form-section">
            <h2>Información de la Tienda</h2>
            
            <div className="form-group">
              <label htmlFor="titulo">Nombre de la Tienda *</label>
              <input
                type="text"
                id="titulo"
                name="titulo"
                value={tiendaData.titulo}
                onChange={handleTiendaChange}
                required
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label htmlFor="subtitulo">Subtítulo *</label>
              <input
                type="text"
                id="subtitulo"
                name="subtitulo"
                value={tiendaData.subtitulo}
                onChange={handleTiendaChange}
                required
                maxLength={300}
                placeholder="Descripción corta de la tienda"
              />
            </div>

            <div className="form-group">
              <label htmlFor="descripcion">Descripción Detallada</label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={tiendaData.descripcion}
                onChange={handleTiendaChange}
                rows={4}
                placeholder="Descripción completa de la tienda"
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="link_instagram">Instagram</label>
                <input
                  type="url"
                  id="link_instagram"
                  name="link_instagram"
                  value={tiendaData.link_instagram}
                  onChange={handleTiendaChange}
                  placeholder="https://instagram.com/tienda"
                />
              </div>

              <div className="form-group">
                <label htmlFor="link_sitio_web">Sitio Web</label>
                <input
                  type="url"
                  id="link_sitio_web"
                  name="link_sitio_web"
                  value={tiendaData.link_sitio_web}
                  onChange={handleTiendaChange}
                  placeholder="https://tienda.com"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="imagen_portada_local">Imagen de Portada</label>
              {contenidoData?.imagen_portada && renderImagenExistente('portada', contenidoData.imagen_portada)}
              <input
                type="file"
                id="imagen_portada_local"
                name="imagen_portada_local"
                onChange={handleTiendaChange}
                accept="image/*"
              />
              <small className="field-help">
                {contenidoData?.imagen_portada 
                  ? 'Sube una nueva imagen para reemplazar la actual (opcional)'
                  : 'Sube una imagen de portada (opcional)'
                }
              </small>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="activa"
                  checked={tiendaData.activa}
                  onChange={handleTiendaChange}
                />
                Tienda activa
              </label>
            </div>
          </div>

          {/* Sección de productos */}
          <div className="form-section">
            <div className="productos-header">
              <h2>Productos ({productos.length})</h2>
              <button
                type="button"
                onClick={() => setMostrarProductos(!mostrarProductos)}
                className="toggle-productos-btn"
              >
                {mostrarProductos ? 'Ocultar Productos' : 'Mostrar Productos'}
              </button>
            </div>

            {mostrarProductos && (
              <div className="productos-container">
                {productos.map((producto, index) => (
                  <div key={producto.id} className="producto-item">
                    <div className="producto-header">
                      <h3>
                        Producto {index + 1}
                        {producto.isExisting && <span className="existing-badge"> (Existente)</span>}
                        {!producto.isExisting && <span className="new-badge"> (Nuevo)</span>}
                      </h3>
                      <button
                        type="button"
                        onClick={() => eliminarProducto(producto.id)}
                        className="btn-eliminar-producto"
                      >
                        ×
                      </button>
                    </div>

                    {/* Imagen existente del producto */}
                    {producto.imagen && renderImagenExistente(`producto-${producto.id}`, producto.imagen)}

                    <div className="form-row">
                      <div className="form-group">
                        <label>Nombre *</label>
                        <input
                          type="text"
                          value={producto.nombre}
                          onChange={(e) => actualizarProducto(producto.id, 'nombre', e.target.value)}
                          required
                          maxLength={200}
                        />
                      </div>

                      <div className="form-group">
                        <label>Categoría *</label>
                        <select
                          value={producto.categoria}
                          onChange={(e) => actualizarProducto(producto.id, 'categoria', e.target.value)}
                          required
                        >
                          <option value="calzado">Calzado</option>
                          <option value="indumentaria">Indumentaria</option>
                          <option value="accesorios">Accesorios</option>
                        </select>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Descripción</label>
                      <textarea
                        value={producto.descripcion || ''}
                        onChange={(e) => actualizarProducto(producto.id, 'descripcion', e.target.value)}
                        rows={2}
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label>Link del Producto *</label>
                        <input
                          type="url"
                          value={producto.link_producto}
                          onChange={(e) => actualizarProducto(producto.id, 'link_producto', e.target.value)}
                          required
                          placeholder="https://tienda.com/producto"
                        />
                      </div>

                      <div className="form-group">
                        <label>Precio</label>
                        <div className="precio-container">
                          <select
                            value={producto.moneda || 'ARS'}
                            onChange={(e) => actualizarProducto(producto.id, 'moneda', e.target.value)}
                          >
                            <option value="ARS">ARS</option>
                            <option value="USD">USD</option>
                          </select>
                          <input
                            type="number"
                            step="0.01"
                            value={producto.precio || ''}
                            onChange={(e) => actualizarProducto(producto.id, 'precio', e.target.value)}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="form-group">
                      <label>Imagen del Producto</label>
                      <input
                        type="file"
                        onChange={(e) => actualizarProducto(producto.id, 'imagen_local', e.target.files[0])}
                        accept="image/*"
                      />
                      <small className="field-help">
                        {producto.imagen 
                          ? 'Sube una nueva imagen para reemplazar la actual (opcional)'
                          : 'Sube una imagen del producto (opcional)'
                        }
                      </small>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={agregarProducto}
                  className="btn-agregar-producto"
                >
                  + Agregar Producto
                </button>
              </div>
            )}
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={loading}
              className="btn-submit"
            >
              {loading ? 'Actualizando Tienda...' : 'Actualizar Tienda'}
            </button>
          </div>
        </form>
      )}

      {/* Formulario para Artista */}
      {tipo === 'artista' && (
        <form onSubmit={actualizarArtista} className="artista-form">
          <div className="form-section">
            <h2>Información del Artista</h2>
            
            <div className="form-group">
              <label htmlFor="titulo_artista">Nombre del Artista/Proyecto *</label>
              <input
                type="text"
                id="titulo_artista"
                name="titulo"
                value={artistaData.titulo}
                onChange={handleArtistaChange}
                required
                maxLength={200}
              />
            </div>

            <div className="form-group">
              <label htmlFor="subtitulo_artista">Subtítulo *</label>
              <input
                type="text"
                id="subtitulo_artista"
                name="subtitulo"
                value={artistaData.subtitulo}
                onChange={handleArtistaChange}
                required
                maxLength={300}
                placeholder="Descripción corta del artista"
              />
            </div>

            <div className="form-group">
              <label htmlFor="descripcion_artista">Descripción *</label>
              <textarea
                id="descripcion_artista"
                name="descripcion"
                value={artistaData.descripcion}
                onChange={handleArtistaChange}
                required
                rows={5}
                placeholder="Descripción detallada del artista"
              />
            </div>

            <div className="form-group">
              <label htmlFor="video_youtube">Video de YouTube</label>
              <input
                type="url"
                id="video_youtube"
                name="video_youtube"
                value={artistaData.video_youtube}
                onChange={handleArtistaChange}
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>
          </div>

          <div className="form-section">
            <h2>Links del Artista</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="link_instagram_artista">Instagram</label>
                <input
                  type="url"
                  id="link_instagram_artista"
                  name="link_instagram"
                  value={artistaData.link_instagram}
                  onChange={handleArtistaChange}
                  placeholder="https://instagram.com/artista"
                />
              </div>

              <div className="form-group">
                <label htmlFor="link_sitio_web_artista">Sitio Web</label>
                <input
                  type="url"
                  id="link_sitio_web_artista"
                  name="link_sitio_web"
                  value={artistaData.link_sitio_web}
                  onChange={handleArtistaChange}
                  placeholder="https://artista.com"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="link_spotify">Spotify</label>
                <input
                  type="url"
                  id="link_spotify"
                  name="link_spotify"
                  value={artistaData.link_spotify}
                  onChange={handleArtistaChange}
                  placeholder="https://spotify.com/artist/..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="link_otros">Otro Link</label>
                <input
                  type="url"
                  id="link_otros"
                  name="link_otros"
                  value={artistaData.link_otros}
                  onChange={handleArtistaChange}
                  placeholder="https://..."
                />
              </div>
            </div>

            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  name="activo"
                  checked={artistaData.activo}
                  onChange={handleArtistaChange}
                />
                Artista activo
              </label>
            </div>
          </div>

          {/* Galería de imágenes */}
          <div className="form-section">
            <h2>Galería de Imágenes (hasta 20 imágenes)</h2>
            <p className="section-description">
              Sube nuevas imágenes para reemplazar las existentes. Si no subes una imagen nueva, se mantendrá la actual.
            </p>
            <div className="imagenes-grid">
              {Array.from({ length: 20 }, (_, index) => {
                const numeroImagen = index + 1;
                const imagenExistente = contenidoData?.[`imagen_${numeroImagen}`];
                
                return (
                  <div key={index} className="imagen-slot">
                    <label htmlFor={`imagen_${numeroImagen}`}>
                      Imagen {numeroImagen}
                    </label>
                    
                    {imagenExistente && renderImagenExistente(numeroImagen, imagenExistente)}
                    
                    <input
                      type="file"
                      id={`imagen_${numeroImagen}`}
                      accept="image/*"
                      onChange={(e) => handleImagenArtistaChange(numeroImagen, e.target.files[0])}
                    />
                    
                    {imagenesArtista[`imagen_${numeroImagen}_local`] && (
                      <div className="imagen-preview">
                        ✓ Nueva imagen seleccionada
                      </div>
                    )}
                    
                    <small className="field-help">
                      {imagenExistente 
                        ? 'Nueva imagen para reemplazar (opcional)'
                        : 'Subir imagen (opcional)'
                      }
                    </small>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              disabled={loading}
              className="btn-submit"
            >
              {loading ? 'Actualizando Artista...' : 'Actualizar Artista'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default EditarMadeInArg;