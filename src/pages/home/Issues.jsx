import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../context/axiosConfig';

const Issues = () => {
  const { numero } = useParams();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedIssue, setSelectedIssue] = useState(null);
  const [filtroNumero, setFiltroNumero] = useState('');
  const [ordenamiento, setOrdenamiento] = useState('desc');

  useEffect(() => {
    fetchIssues();
  }, [numero, ordenamiento]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      let endpoint = 'api/v1/contenido/issues/';
      
      const params = new URLSearchParams({
        estado: 'publicado',
        ordering: ordenamiento === 'desc' ? '-fecha_publicacion' : 'fecha_publicacion'
      });

      if (numero) {
        params.append('numero_issue', numero);
      }

      if (filtroNumero) {
        params.append('numero_issue', filtroNumero);
      }

      const response = await api.get(`${endpoint}?${params}`);
      setIssues(response.data);
      
      if (numero && response.data.length > 0) {
        setSelectedIssue(response.data[0]);
      }
    } catch (err) {
      setError('Error al cargar los issues');
      console.error('Error fetching issues:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueSelect = async (issueId) => {
    try {
      const response = await api.get(`api/v1/contenido/${issueId}/`);
      setSelectedIssue(response.data);
    } catch (err) {
      console.error('Error fetching issue details:', err);
    }
  };

  const handleFiltroSubmit = (e) => {
    e.preventDefault();
    fetchIssues();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-xl">Cargando issues...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-4 text-red-500">Error</h2>
          <p className="text-xl mb-6">{error}</p>
          <button 
            onClick={fetchIssues}
            className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      {!selectedIssue ? (
        <IssuesGrid 
          issues={issues}
          onIssueSelect={handleIssueSelect}
          filtroNumero={filtroNumero}
          setFiltroNumero={setFiltroNumero}
          ordenamiento={ordenamiento}
          setOrdenamiento={setOrdenamiento}
          onFilterSubmit={handleFiltroSubmit}
          fetchIssues={fetchIssues}
        />
      ) : (
        <IssueDetail 
          issue={selectedIssue} 
          onClose={() => setSelectedIssue(null)}
        />
      )}
    </div>
  );
};

const IssuesGrid = ({ 
  issues, 
  onIssueSelect, 
  filtroNumero, 
  setFiltroNumero, 
  ordenamiento, 
  setOrdenamiento, 
  onFilterSubmit, 
  fetchIssues 
}) => {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-6xl font-black mb-4 text-white">ISSUES</h1>
        <p className="text-xl text-gray-300">
          Descubre nuestras ediciones especiales con las mejores modelos y sesiones fotográficas
        </p>
      </div>

      <div className="mb-8 flex flex-wrap gap-4 justify-center">
        <form onSubmit={onFilterSubmit} className="flex gap-4 items-end">
          <div>
            <label className="block text-sm font-medium mb-2">Buscar por número:</label>
            <input
              type="number"
              value={filtroNumero}
              onChange={(e) => setFiltroNumero(e.target.value)}
              placeholder="Ej: 77"
              min="1"
              className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-2">Ordenar por:</label>
            <select
              value={ordenamiento}
              onChange={(e) => setOrdenamiento(e.target.value)}
              className="px-4 py-2 bg-gray-800 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
            >
              <option value="desc">Más recientes primero</option>
              <option value="asc">Más antiguos primero</option>
            </select>
          </div>

          <button 
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
          >
            Buscar
          </button>
        </form>

        {filtroNumero && (
          <button 
            onClick={() => {
              setFiltroNumero('');
              fetchIssues();
            }}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
          >
            Limpiar filtros
          </button>
        )}
      </div>

      {issues.length === 0 ? (
        <div className="text-center py-16">
          <h3 className="text-3xl font-bold mb-4">No se encontraron issues</h3>
          <p className="text-gray-300">No hay issues publicados en este momento.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {issues.map((issue) => (
            <IssueCard
              key={issue.id}
              issue={issue}
              onSelect={() => onIssueSelect(issue.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const IssueCard = ({ issue, onSelect }) => {
  const portadaImage = issue.imagenes_urls?.[0] || '/default-issue-cover.jpg';
  
  return (
    <div className="group cursor-pointer" onClick={onSelect}>
      <div className="relative overflow-hidden rounded-lg bg-gray-900 aspect-[3/4]">
        <img
          src={portadaImage}
          alt={`Issue #${issue.numero_issue} - ${issue.nombre_modelo}`}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
          onError={(e) => {
            e.target.src = '/default-issue-cover.jpg';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent">
          <div className="absolute top-4 left-4">
            <span className="bg-lime-400 text-black px-3 py-1 rounded-full font-black text-lg">
              #{issue.numero_issue}
            </span>
          </div>
          <div className="absolute bottom-4 left-4 right-4">
            <h3 className="text-white font-black text-xl mb-1">{issue.titulo}</h3>
            {issue.nombre_modelo && (
              <p className="text-gray-300 font-medium">{issue.nombre_modelo}</p>
            )}
            <div className="flex justify-between items-center mt-2 text-sm text-gray-400">
              
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 right-4">
          <div className="bg-lime-400 text-black px-4 py-2 rounded-lg font-bold opacity-0 group-hover:opacity-100 transition-opacity">
            VIEW PROJECT
          </div>
        </div>
      </div>
    </div>
  );
};

const IssueDetail = ({ issue, onClose }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showBackstage, setShowBackstage] = useState(false);
  const [currentBackstageIndex, setCurrentBackstageIndex] = useState(0);

  const images = issue.imagenes_urls || [];
  const backstageImages = issue.backstage_urls || [];

  const nextImage = () => {
    if (showBackstage) {
      setCurrentBackstageIndex((prev) => 
        prev < backstageImages.length - 1 ? prev + 1 : 0
      );
    } else {
      setCurrentImageIndex((prev) => 
        prev < images.length - 1 ? prev + 1 : 0
      );
    }
  };

  const prevImage = () => {
    if (showBackstage) {
      setCurrentBackstageIndex((prev) => 
        prev > 0 ? prev - 1 : backstageImages.length - 1
      );
    } else {
      setCurrentImageIndex((prev) => 
        prev > 0 ? prev - 1 : images.length - 1
      );
    }
  };

  const currentImages = showBackstage ? backstageImages : images;
  const currentIndex = showBackstage ? currentBackstageIndex : currentImageIndex;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="flex justify-between items-start p-8 pb-4">
        <div>
          <h1 className="text-7xl font-black text-lime-400 mb-2">
            #{issue.numero_issue}
          </h1>
          <h2 className="text-4xl font-black text-white mb-4">
            {issue.nombre_modelo || issue.titulo}
          </h2>
        </div>
        <div className="bg-blue-600 text-white px-4 py-2 rounded font-bold">
          SUSCRIBITE<br/>para contenido exclusivo!
        </div>
      </div>

      {/* Main Gallery */}
      <div className="px-8 mb-8">
        <div className="bg-blue-600 p-8 rounded-lg">
          {images.length > 0 ? (
            <div className="grid grid-cols-5 gap-4 h-96">
              {images.slice(0, 5).map((img, index) => (
                <div 
                  key={index}
                  className={`relative overflow-hidden rounded cursor-pointer ${
                    index === 0 ? 'col-span-2 row-span-2' : ''
                  } ${index === currentImageIndex ? 'ring-4 ring-lime-400' : ''}`}
                  onClick={() => setCurrentImageIndex(index)}
                >
                  <img
                    src={img}
                    alt={`Imagen ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                  />
                </div>
              ))}
              <button 
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
              >
                ▶
              </button>
            </div>
          ) : (
            <div className="h-96 flex items-center justify-center text-gray-400">
              <p>No hay imágenes disponibles</p>
            </div>
          )}
        </div>
      </div>

      {/* Credits Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 px-8 mb-8">
        {/* Credits */}
        <div className="bg-lime-400 text-black p-6 rounded-lg">
          <h3 className="text-2xl font-black mb-4">CRÉDITOS</h3>
          <div className="space-y-2 text-sm">
            
            {issue.espacios_referencia?.map((ref, index) => (
              <div key={index}>
                <strong>{ref.texto_descriptivo}:</strong> {ref.texto_mostrar}
              </div>
            ))}
          </div>
        </div>

        {/* Making Of */}
        <div className="bg-black border border-gray-700 p-6 rounded-lg">
          <h3 className="text-4xl font-black text-white mb-4">MAKING OF</h3>
          <div className="mb-4">
            <p className="text-lg font-bold mb-2">making of</p>
            {issue.video_youtube_issue && (
              <div className="aspect-video bg-gray-800 rounded overflow-hidden">
                <iframe
                  src={issue.video_youtube_issue.replace('watch?v=', 'embed/')}
                  title={`Making of Issue #${issue.numero_issue}`}
                  className="w-full h-full"
                  frameBorder="0"
                  allowFullScreen
                />
              </div>
            )}
          </div>
        </div>

        {/* Subtitle and Quote */}
        <div className="space-y-6">
          {issue.subtitulo_issue && (
            <div>
              <h3 className="text-3xl font-black text-white mb-2">
                {issue.subtitulo_issue}
              </h3>
            </div>
          )}
          
          {issue.frase_final_issue && (
            <div className="bg-gray-900 p-6 rounded-lg">
              <p className="text-lg italic">
                "{issue.frase_final_issue}"
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Backstage Section */}
      {backstageImages.length > 0 && (
        <div className="px-8 mb-8">
          <div className="bg-lime-400 text-black p-2 rounded-t-lg inline-block">
            <h3 className="text-2xl font-black">BACKSTAGE</h3>
          </div>
          <div className="grid grid-cols-5 gap-4 h-64 bg-gray-900 p-4 rounded-b-lg rounded-tr-lg">
            {backstageImages.slice(0, 5).map((img, index) => (
              <div 
                key={index}
                className="relative overflow-hidden rounded cursor-pointer"
                onClick={() => setCurrentBackstageIndex(index)}
              >
                <img
                  src={img}
                  alt={`Backstage ${index + 1}`}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                />
              </div>
            ))}
            <button 
              onClick={() => {
                setCurrentBackstageIndex((prev) => 
                  prev < backstageImages.length - 1 ? prev + 1 : 0
                );
              }}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
            >
              ▶
            </button>
          </div>
        </div>
      )}

      {/* Close Button */}
      <div className="fixed top-8 right-8">
        <button 
          onClick={onClose}
          className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition-colors"
        >
          ✕
        </button>
      </div>
    </div>
  );
};

export default Issues;