import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import api from '../context/axiosConfig';
import './AdminContent.css';

const AdminContent = () => {
  const navigate = useNavigate();
  const { user, loading } = useUser();
  
  // Estados principales
  const [contenido, setContenido] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [artistas, setArtistas] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('issues');
  const [estadoFiltro, setEstadoFiltro] = useState('todos');
  const [loadingContent, setLoadingContent] = useState(false);
  const [estados, setEstados] = useState([]);

  // Nuevos estados para MadeInArg
  const [subcategoriaFiltro, setSubcategoriaFiltro] = useState('todos');
  const [tipoMadeInArg, setTipoMadeInArg] = useState('tiendas'); // 'tiendas' o 'artistas'

  // Configuración de categorías
  const categorias = [
    { id: 'issues', nombre: 'Issues', displayName: 'Issues' },
    { id: 'news', nombre: 'News', displayName: 'Noticias' },
    { id: 'editorials', nombre: 'Editorials', displayName: 'Editoriales' },
    { id: 'madeinarg', nombre: 'MadeInArg', displayName: 'Made in Arg' },
    { id: 'club_pompa', nombre: 'Club Pompa', displayName: 'Club Pompa' }
  ];

  // Subcategorías de MadeInArg
  const subcategoriasMadeInArg = [
    { value: 'todos', label: 'Todos' },
    { value: 'calzado', label: 'Calzado' },
    { value: 'indumentaria', label: 'Indumentaria' },
    { value: 'accesorios', label: 'Accesorios' },
    { value: 'otro', label: 'Otro (Artistas)' }
  ];

  // Verificar permisos al cargar
  useEffect(() => {
    if (!loading && (!user || (!user.trabajador && !user.isWorker))) {
      navigate('/');
      return;
    }
  }, [user, loading, navigate]);

  // Cargar estados disponibles
  const cargarEstados = async () => {
  try {
    // Change the endpoint to match your URL configuration
    const response = await api.get('/api/v1/estados-publicacion/');
    setEstados(response.data);
  } catch (error) {
    console.error('Error al cargar estados:', error);
    // Provide fallback estados in case the API call fails
    setEstados([
      { id: 1, nombre_estado: 'borrador' },
      { id: 2, nombre_estado: 'publicado' },
      { id: 3, nombre_estado: 'en_papelera' },
      { id: 4, nombre_estado: 'listo_para_editar' }
    ]);
  }
};

  // Cargar contenido cuando cambian los filtros
  useEffect(() => {
    if (categoriaActiva === 'madeinarg') {
      cargarMadeInArg();
    } else {
      cargarContenido();
    }
  }, [categoriaActiva, estadoFiltro, subcategoriaFiltro, tipoMadeInArg]);

  const cargarContenido = async () => {
    setLoadingContent(true);
    try {
      let url = `/contenido/?categoria=${categoriaActiva}`;
      
      if (estadoFiltro !== 'todos') {
        url += `&estado=${estadoFiltro}`;
      }

      const response = await api.get(url);
      setContenido(response.data);
    } catch (error) {
      console.error('Error al cargar contenido:', error);
      setContenido([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const cargarMadeInArg = async () => {
    setLoadingContent(true);
    try {
      if (tipoMadeInArg === 'tiendas') {
        await cargarTiendas();
      } else {
        await cargarArtistas();
      }
    } catch (error) {
      console.error('Error al cargar MadeInArg:', error);
      setTiendas([]);
      setArtistas([]);
    } finally {
      setLoadingContent(false);
    }
  };

  const cargarTiendas = async () => {
    try {
      let url = '/api/v1/tiendas/';
      const params = new URLSearchParams();
      
      if (estadoFiltro === 'activa') {
        params.append('activas', 'true');
      } else if (estadoFiltro === 'inactiva') {
        params.append('activas', 'false');
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await api.get(url);
      setTiendas(response.data.results || response.data);
    } catch (error) {
      console.error('Error al cargar tiendas:', error);
      setTiendas([]);
    }
  };

  const cargarArtistas = async () => {
    try {
      let url = '/api/v1/artistas/';
      const params = new URLSearchParams();
      
      if (estadoFiltro === 'activo') {
        params.append('activos', 'true');
      } else if (estadoFiltro === 'inactivo') {
        params.append('activos', 'false');
      }

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const response = await api.get(url);
      setArtistas(response.data.results || response.data);
    } catch (error) {
      console.error('Error al cargar artistas:', error);
      setArtistas([]);
    }
  };

  const cambiarEstado = async (contenidoId, nuevoEstadoId) => {
    try {
      await api.post(`/contenido/${contenidoId}/cambiar-estado/`, {
        estado_id: nuevoEstadoId
      });
      
      cargarContenido();
      alert('Estado cambiado exitosamente');
    } catch (error) {
      console.error('Error al cambiar estado:', error);
      alert('Error al cambiar estado');
    }
  };

  const cambiarEstadoTienda = async (tiendaId, activa) => {
    try {
      await api.post(`/api/v1/tiendas/${tiendaId}/cambiar-estado/`, {
        activa: activa
      });
      
      cargarTiendas();
      alert(`Tienda ${activa ? 'activada' : 'desactivada'} exitosamente`);
    } catch (error) {
      console.error('Error al cambiar estado de tienda:', error);
      alert('Error al cambiar estado de tienda');
    }
  };

  const cambiarEstadoArtista = async (artistaId, activo) => {
    try {
      await api.post(`/api/v1/artistas/${artistaId}/cambiar-estado/`, {
        activo: activo
      });
      
      cargarArtistas();
      alert(`Artista ${activo ? 'activado' : 'desactivado'} exitosamente`);
    } catch (error) {
      console.error('Error al cambiar estado de artista:', error);
      alert('Error al cambiar estado de artista');
    }
  };

  const eliminarContenido = async (contenidoId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este contenido?')) {
      return;
    }

    try {
      await api.delete(`/contenido/${contenidoId}/`);
      cargarContenido();
      alert('Contenido eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar contenido:', error);
      alert('Error al eliminar contenido');
    }
  };

  const eliminarTienda = async (tiendaId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta tienda?')) {
      return;
    }

    try {
      await api.delete(`/api/v1/tiendas/${tiendaId}/`);
      cargarTiendas();
      alert('Tienda eliminada exitosamente');
    } catch (error) {
      console.error('Error al eliminar tienda:', error);
      alert('Error al eliminar tienda');
    }
  };

  const eliminarArtista = async (artistaId) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar este artista?')) {
      return;
    }

    try {
      await api.delete(`/api/v1/artistas/${artistaId}/`);
      cargarArtistas();
      alert('Artista eliminado exitosamente');
    } catch (error) {
      console.error('Error al eliminar artista:', error);
      alert('Error al eliminar artista');
    }
  };

  const duplicarContenido = async (contenidoId) => {
    try {
      await api.post(`/contenido/${contenidoId}/duplicar/`);
      cargarContenido();
      alert('Contenido duplicado exitosamente');
    } catch (error) {
      console.error('Error al duplicar contenido:', error);
      alert('Error al duplicar contenido');
    }
  };

  const editarContenido = (contenidoId, categoria) => {
    const rutasEdicion = {
      'issues': `/editar-issue/${contenidoId}`,
      'news': `/editar-news/${contenidoId}`,
      'editorials': `/editar-editorial/${contenidoId}`,
      'madeinarg': `/editar-madeinarg/${contenidoId}`,
      'club_pompa': `/editar-clubpompa/${contenidoId}`
    };

    navigate(rutasEdicion[categoria] || `/editar-contenido/${contenidoId}`);
  };

// Update these functions in AdminContent.js

const editarTienda = (tiendaId) => {
  navigate(`/editar-tienda/${tiendaId}`); // Changed from /editar-madeinarg/tienda/
};

const editarArtista = (artistaId) => {
  navigate(`/editar-artista/${artistaId}`); // Changed from /editar-madeinarg/artista/
};


  const verContenido = (contenidoId, categoria) => {
    const rutasVer = {
      'issues': `/issue/${contenidoId}`,
      'news': `/news/${contenidoId}`,
      'editorials': `/editorial/${contenidoId}`,
      'madeinarg': `/madeinarg/${contenidoId}`,
      'club_pompa': `/clubpompa/${contenidoId}`
    };

    navigate(rutasVer[categoria] || `/contenido/${contenidoId}`);
  };

  const verTienda = (tiendaId) => {
    navigate(`/madeinarg/tienda/${tiendaId}`);
  };

  const verArtista = (artistaId) => {
    navigate(`/madeinarg/artista/${artistaId}`);
  };

  const formatearFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES');
  };

  const obtenerEstadoNombre = (estadoId) => {
    const estado = estados.find(e => e.id === estadoId);
    return estado ? estado.nombre_estado : 'Desconocido';
  };

  const obtenerColorEstado = (estadoNombre) => {
    const colores = {
      'publicado': '#28a745',
      'borrador': '#ffc107', 
      'en_papelera': '#dc3545',
      'listo_para_editar': '#17a2b8',
      'activa': '#28a745',
      'inactiva': '#dc3545',
      'activo': '#28a745',
      'inactivo': '#dc3545'
    };
    return colores[estadoNombre] || '#6c757d';
  };

  const renderMadeInArgFilters = () => {
    if (categoriaActiva !== 'madeinarg') return null;

    return (
      <div className="madeinarg-filters">
        {/* Selector de tipo */}
        <div className="tipo-selector">
          <button
            className={`tipo-btn ${tipoMadeInArg === 'tiendas' ? 'active' : ''}`}
            onClick={() => setTipoMadeInArg('tiendas')}
          >
            Tiendas
          </button>
          <button
            className={`tipo-btn ${tipoMadeInArg === 'artistas' ? 'active' : ''}`}
            onClick={() => setTipoMadeInArg('artistas')}
          >
            Artistas
          </button>
        </div>

        {/* Filtros de estado específicos para MadeInArg */}
        <div className="state-filters madeinarg-states">
          <button
            className={`state-btn ${estadoFiltro === 'todos' ? 'active' : ''}`}
            onClick={() => setEstadoFiltro('todos')}
          >
            Todos
          </button>
          {tipoMadeInArg === 'tiendas' ? (
            <>
              <button
                className={`state-btn ${estadoFiltro === 'activa' ? 'active' : ''}`}
                onClick={() => setEstadoFiltro('activa')}
                style={{ 
                  backgroundColor: estadoFiltro === 'activa' ? obtenerColorEstado('activa') : 'transparent',
                  color: estadoFiltro === 'activa' ? 'white' : obtenerColorEstado('activa')
                }}
              >
                ACTIVAS
              </button>
              <button
                className={`state-btn ${estadoFiltro === 'inactiva' ? 'active' : ''}`}
                onClick={() => setEstadoFiltro('inactiva')}
                style={{ 
                  backgroundColor: estadoFiltro === 'inactiva' ? obtenerColorEstado('inactiva') : 'transparent',
                  color: estadoFiltro === 'inactiva' ? 'white' : obtenerColorEstado('inactiva')
                }}
              >
                INACTIVAS
              </button>
            </>
          ) : (
            <>
              <button
                className={`state-btn ${estadoFiltro === 'activo' ? 'active' : ''}`}
                onClick={() => setEstadoFiltro('activo')}
                style={{ 
                  backgroundColor: estadoFiltro === 'activo' ? obtenerColorEstado('activo') : 'transparent',
                  color: estadoFiltro === 'activo' ? 'white' : obtenerColorEstado('activo')
                }}
              >
                ACTIVOS
              </button>
              <button
                className={`state-btn ${estadoFiltro === 'inactivo' ? 'active' : ''}`}
                onClick={() => setEstadoFiltro('inactivo')}
                style={{ 
                  backgroundColor: estadoFiltro === 'inactivo' ? obtenerColorEstado('inactivo') : 'transparent',
                  color: estadoFiltro === 'inactivo' ? 'white' : obtenerColorEstado('inactivo')
                }}
              >
                INACTIVOS
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  const renderTiendaItem = (tienda) => (
    <div key={tienda.id} className="content-item madeinarg-item">
      <div className="content-info">
        <div className="content-header">
          <h3 className="content-title">{tienda.titulo}</h3>
          <div 
            className="content-status"
            style={{ 
              backgroundColor: obtenerColorEstado(tienda.activa ? 'activa' : 'inactiva'),
              color: 'white'
            }}
          >
            {tienda.activa ? 'ACTIVA' : 'INACTIVA'}
          </div>
        </div>
        
        <div className="content-meta">
          <span className="content-id">ID: {tienda.id}</span>
          <span className="content-date">Creada: {formatearFecha(tienda.fecha_creacion)}</span>
          <span className="content-products">Productos: {tienda.total_productos || 0}</span>
          {tienda.creado_por_nombre && (
            <span className="content-author">Por: {tienda.creado_por_nombre}</span>
          )}
        </div>

        <div className="content-preview">
          <p className="subtitle-preview">{tienda.subtitulo}</p>
          {tienda.descripcion && (
            <p className="description-preview">
              {tienda.descripcion.substring(0, 100)}
              {tienda.descripcion.length > 100 && '...'}
            </p>
          )}
          {tienda.link_instagram && (
            <p><strong>Instagram:</strong> {tienda.link_instagram}</p>
          )}
        </div>
      </div>

      <div className="content-actions">
        <button 
          className="btn-view"
          onClick={() => verTienda(tienda.id)}
        >
          Ver
        </button>
        
        <button 
          className="btn-edit"
          onClick={() => editarTienda(tienda.id)}
        >
          Editar
        </button>

        <select 
          className="status-select"
          value={tienda.activa ? 'activa' : 'inactiva'}
          onChange={(e) => cambiarEstadoTienda(tienda.id, e.target.value === 'activa')}
        >
          <option value="activa">ACTIVA</option>
          <option value="inactiva">INACTIVA</option>
        </select>

        <button 
          className="btn-delete"
          onClick={() => eliminarTienda(tienda.id)}
          title="Eliminar tienda"
        >
          Eliminar
        </button>
      </div>
    </div>
  );

  const renderArtistaItem = (artista) => (
    <div key={artista.id} className="content-item madeinarg-item">
      <div className="content-info">
        <div className="content-header">
          <h3 className="content-title">{artista.titulo}</h3>
          <div 
            className="content-status"
            style={{ 
              backgroundColor: obtenerColorEstado(artista.activo ? 'activo' : 'inactivo'),
              color: 'white'
            }}
          >
            {artista.activo ? 'ACTIVO' : 'INACTIVO'}
          </div>
        </div>
        
        <div className="content-meta">
          <span className="content-id">ID: {artista.id}</span>
          <span className="content-date">Creado: {formatearFecha(artista.fecha_creacion)}</span>
          <span className="content-images">Imágenes: {artista.total_imagenes || 0}</span>
          {artista.video_youtube && (
            <span className="has-video">📹 Con video</span>
          )}
        </div>

        <div className="content-preview">
          <p className="subtitle-preview">{artista.subtitulo}</p>
          <p className="description-preview">
            {artista.descripcion?.substring(0, 150)}
            {artista.descripcion?.length > 150 && '...'}
          </p>
          {artista.link_instagram && (
            <p><strong>Instagram:</strong> {artista.link_instagram}</p>
          )}
        </div>
      </div>

      <div className="content-actions">
        <button 
          className="btn-view"
          onClick={() => verArtista(artista.id)}
        >
          Ver
        </button>
        
        <button 
          className="btn-edit"
          onClick={() => editarArtista(artista.id)}
        >
          Editar
        </button>

        <select 
          className="status-select"
          value={artista.activo ? 'activo' : 'inactivo'}
          onChange={(e) => cambiarEstadoArtista(artista.id, e.target.value === 'activo')}
        >
          <option value="activo">ACTIVO</option>
          <option value="inactivo">INACTIVO</option>
        </select>

        <button 
          className="btn-delete"
          onClick={() => eliminarArtista(artista.id)}
          title="Eliminar artista"
        >
          Eliminar
        </button>
      </div>
    </div>
  );

  const renderContent = () => {
    if (categoriaActiva === 'madeinarg') {
      const currentData = tipoMadeInArg === 'tiendas' ? tiendas : artistas;
      const renderFunction = tipoMadeInArg === 'tiendas' ? renderTiendaItem : renderArtistaItem;
      
      return currentData.map(renderFunction);
    }

    return contenido.map(item => (
      <div key={item.id} className="content-item">
        <div className="content-info">
          <div className="content-header">
            <h3 className="content-title">{item.titulo}</h3>
            <div 
              className="content-status"
              style={{ 
                backgroundColor: obtenerColorEstado(obtenerEstadoNombre(item.estado)),
                color: 'white'
              }}
            >
              {obtenerEstadoNombre(item.estado).replace('_', ' ').toUpperCase()}
            </div>
          </div>
          
          <div className="content-meta">
            <span className="content-id">ID: {item.id}</span>
            {item.numero_issue && <span className="issue-number">Issue #{item.numero_issue}</span>}
            {item.subcategoria_madeinarg && (
              <span className="subcategory">{item.subcategoria_madeinarg}</span>
            )}
            <span className="content-date">Publicado: {formatearFecha(item.fecha_publicacion)}</span>
            <span className="content-views">Visitas: {item.contador_visitas_total}</span>
          </div>

          <div className="content-preview">
            {item.categoria === 'issues' && item.nombre_modelo && (
              <p><strong>Modelo:</strong> {item.nombre_modelo}</p>
            )}
            {item.categoria === 'news' && item.contenido_news && (
              <p className="news-preview">
                {item.contenido_news.substring(0, 150)}
                {item.contenido_news.length > 150 && '...'}
              </p>
            )}
            {item.categoria === 'madeinarg' && item.tags_marcas && (
              <p><strong>Marcas:</strong> {item.tags_marcas}</p>
            )}
          </div>
        </div>

        <div className="content-actions">
          <button 
            className="btn-view"
            onClick={() => verContenido(item.id, item.categoria)}
          >
            Ver
          </button>
          
          <button 
            className="btn-edit"
            onClick={() => editarContenido(item.id, item.categoria)}
          >
            Editar
          </button>

          <select 
            className="status-select"
            value={item.estado}
            onChange={(e) => cambiarEstado(item.id, e.target.value)}
          >
            {estados.map(estado => (
              <option key={estado.id} value={estado.id}>
                {estado.nombre_estado.replace('_', ' ').toUpperCase()}
              </option>
            ))}
          </select>

          <button 
            className="btn-duplicate"
            onClick={() => duplicarContenido(item.id)}
            title="Duplicar contenido"
          >
            Duplicar
          </button>

          <button 
            className="btn-delete"
            onClick={() => eliminarContenido(item.id)}
            title="Eliminar contenido"
          >
            Eliminar
          </button>
        </div>
      </div>
    ));
  };

  const getResultCount = () => {
    if (categoriaActiva === 'madeinarg') {
      return tipoMadeInArg === 'tiendas' ? tiendas.length : artistas.length;
    }
    return contenido.length;
  };

  const getDisplayName = () => {
    if (categoriaActiva === 'madeinarg') {
      return tipoMadeInArg === 'tiendas' ? 'Tiendas' : 'Artistas';
    }
    return categorias.find(c => c.id === categoriaActiva)?.displayName || 'elementos';
  };

  if (loading) {
    return <div className="loading-container">Cargando...</div>;
  }

  if (!user || (!user.trabajador && !user.isWorker)) {
    return <div className="error-container">No tienes permisos para acceder a esta página</div>;
  }

  return (
    <div className="admin-content-container">
      <div className="admin-header">
        <h1>Administrar Contenido</h1>
        <button 
          className="btn-back" 
          onClick={() => navigate('/')}
        >
          Volver al Inicio
        </button>
      </div>

      {/* Filtros de categoría */}
      <div className="category-filters">
        {categorias.map(categoria => (
          <button
            key={categoria.id}
            className={`category-btn ${categoriaActiva === categoria.id ? 'active' : ''}`}
            onClick={() => setCategoriaActiva(categoria.id)}
          >
            {categoria.displayName}
          </button>
        ))}
      </div>

      {/* Filtros específicos para MadeInArg */}
      {renderMadeInArgFilters()}

      {/* Filtros de estado para contenido regular */}
      {categoriaActiva !== 'madeinarg' && (
        <div className="state-filters">
          <button
            className={`state-btn ${estadoFiltro === 'todos' ? 'active' : ''}`}
            onClick={() => setEstadoFiltro('todos')}
          >
            Todos
          </button>
          {estados.map(estado => (
            <button
              key={estado.id}
              className={`state-btn ${estadoFiltro === estado.nombre_estado ? 'active' : ''}`}
              onClick={() => setEstadoFiltro(estado.nombre_estado)}
              style={{ 
                backgroundColor: estadoFiltro === estado.nombre_estado ? 
                  obtenerColorEstado(estado.nombre_estado) : 'transparent',
                color: estadoFiltro === estado.nombre_estado ? 'white' : obtenerColorEstado(estado.nombre_estado)
              }}
            >
              {estado.nombre_estado.replace('_', ' ').toUpperCase()}
            </button>
          ))}
        </div>
      )}

      {/* Contador de resultados */}
      <div className="results-counter">
        <p>
          Mostrando {getResultCount()} {getDisplayName()}
          {estadoFiltro !== 'todos' && ` con estado: ${estadoFiltro}`}
        </p>
      </div>

      {/* Lista de contenido */}
      <div className="content-list">
        {loadingContent ? (
          <div className="loading-content">Cargando contenido...</div>
        ) : getResultCount() === 0 ? (
          <div className="no-content">
            No se encontró contenido para los filtros seleccionados
          </div>
        ) : (
          renderContent()
        )}
      </div>

      {/* Botón flotante para crear contenido nuevo */}
      <div className="floating-actions">
        <button 
          className="fab-create"
          onClick={() => {
            if (categoriaActiva === 'madeinarg') {
              navigate('/crear-madeinARG');
            } else {
              const rutasCrear = {
                'issues': '/crear-issue',
                'news': '/crear-news',  
                'editorials': '/crear-editorial',
                'club_pompa': '/crear-pompa'
              };
              navigate(rutasCrear[categoriaActiva]);
            }
          }}
        >
          + Crear {getDisplayName()}
        </button>
      </div>
    </div>
  );
};

export default AdminContent;