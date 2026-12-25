import React, { Suspense, lazy, useEffect, useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import StudentLogin from '../components/student/StudentLogin';
import NewPassword from '../components/student/NewPassword';
import StudentDashboard from '../components/student/StudentDashboard';
import { supabase, openedWithPasswordLink } from '../lib/supabase';
import { waLink } from '../data/site';
import '../styles/components.css';
import '../styles/student-area.css';

const TeacherDashboard = lazy(() => import('../components/teacher/TeacherDashboard'));

// A mesma conta e o mesmo login servem para /aluno e /professor
const StudentArea = ({ teacher = false }) => {
  const title = teacher ? 'Painel do professor' : 'Área do Aluno';
  const [session, setSession] = useState(undefined); // undefined = verificando
  const [needsPassword, setNeedsPassword] = useState(openedWithPasswordLink);

  useEffect(() => { document.title = `${title} | DevCollege Academy`; }, [title]);

  useEffect(() => {
    if (!supabase) return undefined;
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setNeedsPassword(true);
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  let content;
  if (!supabase) {
    content = <p>A Área do Aluno está em preparação. <a className="sp-link" href={waLink('Olá! Sou aluno da DevCollege e preciso de ajuda.')} target="_blank" rel="noopener noreferrer">Falar com a escola</a></p>;
  } else if (session === undefined) {
    content = <p role="status">Carregando…</p>;
  } else if (!session) {
    content = <StudentLogin />;
  } else if (needsPassword || session.user.user_metadata?.senha_provisoria) {
    content = <NewPassword onDone={() => setNeedsPassword(false)} />;
  } else if (teacher) {
    content = <Suspense fallback={<p role="status">Carregando…</p>}><TeacherDashboard key={session.user.id} userId={session.user.id} /></Suspense>;
  } else {
    content = <StudentDashboard key={session.user.id} userId={session.user.id} />;
  }

  return (
    <div className="student-area">
      <Header />
      <main className="student-dashboard container">
        <h1>{title}</h1>
        {content}
      </main>
      <Footer />
    </div>
  );
};

export default StudentArea;
