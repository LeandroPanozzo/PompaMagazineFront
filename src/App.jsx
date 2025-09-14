import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header/Header';
import Footer from './components/Footer/Footer';

import Homepage from './pages/home/home';
import CrearEditorial from './pages/home/crear-editorial';
import DiarioHome from './pages/home/AdminPage';
import CrearIssue from './pages/home/CrearIssue';
import CrearMadeInArg from './pages/home/crear-madeinarg';
import CrearNews from './pages/home/CrearNews';
import CrearClubPompa from './pages/home/CrearClubPompa';
import AdminContent from './pages/home/AdminContent';
import EditarClubPompa from './pages/home/EditarClubPompa';
import EditarEditorial from './pages/home/EditarEditorial';
import EditarIssue from './pages/home/EditarIssue';
import EditarMadeInArg from './pages/home/EditarMadeInArg';
import EditarNews from './pages/home/EditarNews';
import Editorials from './pages/home/Editorials';
import News from './pages/home/News';
import NoticiaDetalle from './pages/home/NoticiaDetalle';
import ClubPompa from './pages/home/ClubPompa';
import Issues from './pages/home/Issues';
import MadeInArg from './pages/home/MadeInArg';

import Login from './pages/auth/login';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyToken from './pages/auth/VerifyToken';
import ResetPassword from './pages/auth/ResetPassword';
import {Register } from './pages/auth/register';

import { UserProvider } from './pages/context/UserContext';

import TrabajadorProfile from './components/Trabajador/TrabajadorProfile';
import UserProfile from './components/User/UserProfile';
import TerminosYCondiciones from './pages/legal/TerminosYCondiciones';
import ComoAnunciar from './pages/instrucciones/ComoAnunciar';
import ScrollToTop from './ScrollToTop';

import '@fontsource/roboto-slab';
import 'remixicon/fonts/remixicon.css'
import './index.css'

function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Header />
        <Routes>
          <Route path="/" element={<Navigate to="/home" />} />

          <Route path="/home" element={<DiarioHome />} />
          <Route path="/crear-issue" element={<CrearIssue />} />
          <Route path="/crear-editorial" element={<CrearEditorial />} />
          <Route path="/crear-madeinARG" element={<CrearMadeInArg />} />
          <Route path="/crear-news" element={<CrearNews />} />
          <Route path="/crear-pompa" element={<CrearClubPompa />} />
          <Route path="/adminContent" element={<AdminContent />} />
          <Route path="/home" element={<Homepage />} />
          {/* Rutas de edición */}
          <Route path="/editar-issue/:id" element={<EditarIssue />} />
          <Route path="/editar-news/:id" element={<EditarNews />} />
          <Route path="/editar-editorial/:id" element={<EditarEditorial />} />
          <Route path="/editar-madeinarg/:id" element={<EditarMadeInArg />} />
          <Route path="/editar-clubpompa/:id" element={<EditarClubPompa />} />
          <Route path="/editar-tienda/:id" element={<EditarMadeInArg />} />
          <Route path="/editar-artista/:id" element={<EditarMadeInArg />} />

          {/* Rutas de secciones */}
          <Route path="/seccion/editorials" element={<Editorials />} />
          <Route path="/seccion/news" element={<News />} />
          <Route path="/news/:id" element={<NoticiaDetalle />} />
          <Route path="/seccion/club-pompa" element={<ClubPompa />} />
          <Route path="/seccion/issues" element={<Issues />} />
          
          {/* ========== RUTAS DE MADEINARG - ORDEN IMPORTANTE ========== */}
          {/* Rutas más específicas primero */}
          <Route path="/seccion/madeinarg/tienda/:tiendaId" element={<MadeInArg />} />
          <Route path="/seccion/madeinarg/:subcategoria/tienda/:tiendaId" element={<MadeInArg />} />
          <Route path="/seccion/madeinarg/:subcategoria" element={<MadeInArg />} />
          <Route path="/seccion/madeinarg" element={<MadeInArg />} />

          {/* Rutas de autenticación */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-token" element={<VerifyToken />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/register" element={<Register />} />

          {/* Rutas de perfil */}
          <Route path="/usuario/profile" element={<UserProfile />} />
          <Route path="/trabajador/:trabajadorId" element={<TrabajadorProfile />} />
          
          {/* Rutas legales e instrucciones */}
          <Route path="/terminos-y-condiciones" element={<TerminosYCondiciones />} />
          <Route path="/anunciar" element={<ComoAnunciar />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </UserProvider>
  );
}

export default App;