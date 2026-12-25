import React, { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Privacy from './pages/Privacy';
import ScrollToTop from './components/ScrollToTop';
import './styles/index.css';

// Carregadas só quando alguém abre essas páginas, para o site abrir mais rápido
const Admin = lazy(() => import('./pages/Admin'));
const StudentArea = lazy(() => import('./pages/StudentArea'));

function App() {
  return (
    <AppProvider>
      <div className="App">
        <ScrollToTop />
        <Suspense fallback={<p className="container" role="status">Carregando…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          {(process.env.NODE_ENV === 'development' || process.env.REACT_APP_ENABLE_ADMIN === 'true') && (
            <Route path="/admin" element={<Admin />} />
          )}
          <Route path="/aluno" element={<StudentArea key="aluno" />} />
          <Route path="/professor" element={<StudentArea key="professor" teacher />} />
          <Route path="/cursos" element={<Courses />} />
          <Route path="/cursos/:slug" element={<CourseDetail />} />
          <Route path="/privacidade" element={<Privacy />} />
          <Route path="*" element={<Home />} />
        </Routes>
        </Suspense>
      </div>
    </AppProvider>
  );
}

export default App;