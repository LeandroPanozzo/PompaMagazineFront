import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext'; // Importar el hook del contexto
import './home.css';
import api from '../context/axiosConfig';

const AdminPage = () => {
  const navigate = useNavigate();
  const { user, loading } = useUser(); // Usar el contexto en lugar del estado local
  
  const handleCreateIssue = () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear issues');
      return;
    }

    // Redirigir a la página de crear issue
    navigate('/crear-issue');
  };

  const handleCreateEditorial = () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear editorials');
      return;
    }

    // Redirigir a la página de crear editorial
    navigate('/crear-editorial');
  };

  const handleCreateMadeInArg = () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear contenido MadeInArg');
      return;
    }

    // Redirigir a la página de crear MadeInArg
    navigate('/crear-madeinARG');
  };

  const handleAdminContent= () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear contenido MadeInArg');
      return;
    }

    // Redirigir a la página de crear MadeInArg
    navigate('/adminContent');
  };

  const handleCreateNews = () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear noticias');
      return;
    }

    // Redirigir a la página de crear noticia
    navigate('/crear-news');
  };

  const handleCreateClubPompa = () => {
    // Verificar si el usuario está autenticado y es trabajador
    if (!user) {
      // Redirigir al login si no está autenticado
      navigate('/login');
      return;
    }

    // Verificar si es trabajador usando cualquiera de las propiedades disponibles
    const esTrabajador = user.trabajador || user.isWorker;
    
    if (!esTrabajador) {
      alert('Solo los trabajadores pueden crear contenido de Club Pompa');
      return;
    }

    // Redirigir a la página de crear Club Pompa
    navigate('/crear-pompa');
  };

  if (loading) {
    return <div>Cargando...</div>;
  }

  return (
    <div className="home-container">
      <div className="home-header">
        <h1>Bienvenido a Pompa</h1>
        
        {/* Botones para crear contenido - verificar ambas propiedades */}
        {user && (user.trabajador || user.isWorker) && (
          <div className="admin-actions">
            <button 
              className="create-news-btn"
              onClick={handleCreateNews}
            >
              Crear Noticia
            </button>
            <button 
              className="create-issue-btn"
              onClick={handleCreateIssue}
            >
              Crear Issue
            </button>
            <button 
              className="create-editorial-btn"
              onClick={handleCreateEditorial}
            >
              Crear Editorial
            </button>
            <button 
              className="create-madeinarg-btn"
              onClick={handleCreateMadeInArg}
            >
              Crear MadeInArg
            </button>
            <button 
              className="create-clubpompa-btn"
              onClick={handleCreateClubPompa}
            >
              Crear Club Pompa
            </button>
            <button 
              className="create-clubpompa-btn"
              onClick={handleAdminContent}
            >
              Administrar Contenido
            </button>
          </div>
        )}
      </div>

      {/* Resto del contenido de tu homepage */}
      <div className="home-content">
        {/* Tu contenido existente aquí */}
      </div>
    </div>
  );
};

export default AdminPage;