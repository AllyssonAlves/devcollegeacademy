import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { COURSES } from '../data/courses';
import { CONTACT } from '../data/site';

// Aumente este número ao mudar cursos, planos ou contatos no código:
// assim quem já visitou o site deixa de ver os dados antigos salvos no navegador.
const DATA_VERSION = 2;

// Estado inicial com dados de exemplo
const initialState = {
  dataVersion: DATA_VERSION,
  courses: COURSES,
  plans: [
    {
      id: 1,
      name: 'Básico',
      price: 'R$ 149',
      period: 'mensal',
      features: [
        '1 curso por vez',
        'Acesso à plataforma online',
        'Suporte por email',
        'Certificado de conclusão'
      ],
      popular: false
    },
    {
      id: 2,
      name: 'Premium',
      price: 'R$ 249',
      period: 'mensal',
      features: [
        'Até 3 cursos simultâneos',
        'Acesso à plataforma online',
        'Suporte prioritário',
        'Certificado de conclusão',
        'Aulas gravadas e ao vivo'
      ],
      popular: true
    }
  ],
  students: [
    {
      id: 1,
      name: 'João Silva',
      email: 'joao@email.com',
      age: '10',
      course: 'Programação para Iniciantes',
      plan: 'Premium',
      planPrice: 249,
      status: 'active',
      progress: 75,
      enrollmentDate: '2024-01-15',
      projects: [],
      achievements: [
        {
          id: 1,
          name: 'Primeiro Projeto',
          description: 'Você cadastrou seu primeiro projeto!',
          icon: '🏅',
          unlocked: true,
          date: '2025-10-11'
        },
        {
          id: 2,
          name: 'Perfil Completo',
          description: 'Seu perfil está completo!',
          icon: '📝',
          unlocked: false
        },
        {
          id: 3,
          name: '100% Progresso',
          description: 'Você concluiu um curso!',
          icon: '🎓',
          unlocked: false
        }
      ]
        ,
        // Track which lesson index the student has last completed (0-based). Next lesson = index + 1
        currentLessonIndex: 8
    }
  ],
  // Inclua aqui somente depoimentos reais e autorizados pela família.
  // Formato: { id, name, age, course, text }. Com a lista vazia, a seção não aparece.
  testimonials: [],
  siteConfig: {
    title: 'DevCollege Academy',
    description: 'Cursos de tecnologia para crianças',
    mascot: 'robot',
    contact: {
      email: CONTACT.email,
      phone: CONTACT.phone,
      address: CONTACT.address
    }
  },
  metrics: {
    totalStudents: 1,
    activeSubscriptions: 1,
    monthlyRevenue: 249,
    completionRate: 0
  }
};

// Actions
const ACTION_TYPES = {
  UNLOCK_ACHIEVEMENT: 'UNLOCK_ACHIEVEMENT',
  ADD_PROJECT: 'ADD_PROJECT',
  UPDATE_PROJECT: 'UPDATE_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  LOAD_DATA: 'LOAD_DATA',
  ADD_COURSE: 'ADD_COURSE',
  UPDATE_COURSE: 'UPDATE_COURSE',
  DELETE_COURSE: 'DELETE_COURSE',
  ADD_PLAN: 'ADD_PLAN',
  UPDATE_PLAN: 'UPDATE_PLAN',
  DELETE_PLAN: 'DELETE_PLAN',
  ADD_STUDENT: 'ADD_STUDENT',
  ADVANCE_LESSON: 'ADVANCE_LESSON',
  UPDATE_STUDENT: 'UPDATE_STUDENT',
  DELETE_STUDENT: 'DELETE_STUDENT',
  ADD_TESTIMONIAL: 'ADD_TESTIMONIAL',
  UPDATE_TESTIMONIAL: 'UPDATE_TESTIMONIAL',
  DELETE_TESTIMONIAL: 'DELETE_TESTIMONIAL',
  UPDATE_SITE_CONFIG: 'UPDATE_SITE_CONFIG',
  UPDATE_METRICS: 'UPDATE_METRICS'
};

// Reducer
const appReducer = (state, action) => {
  // Automatizar conquistas ao adicionar projeto
  if (action.type === ACTION_TYPES.ADD_PROJECT) {
    const student = state.students.find(s => s.id === action.payload.studentId);
    const alreadyUnlocked = student?.achievements?.find(a => a.id === 1 && a.unlocked);
    const hadNoProjects = (student?.projects?.length || 0) === 0;
    let newState = null;
    if (!alreadyUnlocked && hadNoProjects) {
      // Desbloqueia conquista 'Primeiro Projeto'
      newState = appReducer({
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? { ...s, projects: [...(s.projects || []), { ...action.payload.project, id: Date.now() }] }
            : s
        )
      }, {
        type: ACTION_TYPES.UNLOCK_ACHIEVEMENT,
        payload: { studentId: action.payload.studentId, achievementId: 1 }
      });
      return newState;
    }
  }
  switch (action.type) {
    // Automatizar conquista ao concluir curso
    case ACTION_TYPES.UPDATE_STUDENT: {
      const wasCompleted = state.students.find(s => s.id === action.payload.id)?.progress === 100;
      const isNowCompleted = action.payload.progress === 100;
      let newState = {
        ...state,
        students: state.students.map(student =>
          student.id === action.payload.id ? action.payload : student
        )
      };
      if (!wasCompleted && isNowCompleted) {
        newState = appReducer(newState, {
          type: ACTION_TYPES.UNLOCK_ACHIEVEMENT,
          payload: { studentId: action.payload.id, achievementId: 3 }
        });
      }
      return newState;
    }
    case ACTION_TYPES.UNLOCK_ACHIEVEMENT:
      // action.payload: { studentId, achievementId }
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? {
                ...s,
                achievements: (s.achievements || []).map(a =>
                  a.id === action.payload.achievementId ? { ...a, unlocked: true, date: new Date().toISOString().slice(0,10) } : a
                )
              }
            : s
        )
      };
    case ACTION_TYPES.ADVANCE_LESSON: {
      // action.payload: { studentId }
      const student = state.students.find(s => s.id === action.payload.studentId);
      if (!student) return state;
      const course = state.courses.find(c => c.title === student.course);
      const lessonsCount = (course?.lessons?.length) || 0;
      const nextIndex = (student.currentLessonIndex || 0) + 1;
      const cappedIndex = Math.min(nextIndex, lessonsCount);
      const newProgress = lessonsCount > 0 ? Math.round((cappedIndex / lessonsCount) * 100) : student.progress;

      let newState = {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? { ...s, currentLessonIndex: cappedIndex, progress: newProgress }
            : s
        )
      };

      // If student finished (100%), unlock completion achievement (id:3)
      if (newProgress === 100) {
        newState = appReducer(newState, {
          type: ACTION_TYPES.UNLOCK_ACHIEVEMENT,
          payload: { studentId: action.payload.studentId, achievementId: 3 }
        });
      }
      return newState;
    }
    case ACTION_TYPES.ADD_PROJECT:
      // action.payload: { studentId, project }
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? { ...s, projects: [...(s.projects || []), { ...action.payload.project, id: Date.now() }] }
            : s
        )
      };
    case ACTION_TYPES.UPDATE_PROJECT:
      // action.payload: { studentId, project }
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? {
                ...s,
                projects: (s.projects || []).map(p =>
                  p.id === action.payload.project.id ? { ...action.payload.project } : p
                )
              }
            : s
        )
      };
    case ACTION_TYPES.DELETE_PROJECT:
      // action.payload: { studentId, projectId }
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.studentId
            ? {
                ...s,
                projects: (s.projects || []).filter(p => p.id !== action.payload.projectId)
              }
            : s
        )
      };
    case ACTION_TYPES.LOAD_DATA:
      // Dados salvos por uma versão anterior do site: aproveita apenas os alunos
      if (action.payload.dataVersion !== DATA_VERSION) {
        return { ...state, students: action.payload.students || state.students };
      }
      return { ...state, ...action.payload };

    case ACTION_TYPES.ADD_COURSE:
      return {
        ...state,
        courses: [...state.courses, { ...action.payload, id: Date.now() }]
      };

    case ACTION_TYPES.UPDATE_COURSE:
      return {
        ...state,
        courses: state.courses.map(course =>
          course.id === action.payload.id ? action.payload : course
        )
      };

    case ACTION_TYPES.DELETE_COURSE:
      return {
        ...state,
        courses: state.courses.filter(course => course.id !== action.payload)
      };

    case ACTION_TYPES.ADD_PLAN:
      return {
        ...state,
        plans: [...state.plans, { ...action.payload, id: Date.now() }]
      };

    case ACTION_TYPES.UPDATE_PLAN:
      return {
        ...state,
        plans: state.plans.map(plan =>
          plan.id === action.payload.id ? action.payload : plan
        )
      };

    case ACTION_TYPES.DELETE_PLAN:
      return {
        ...state,
        plans: state.plans.filter(plan => plan.id !== action.payload)
      };

    case ACTION_TYPES.ADD_STUDENT:
      return {
        ...state,
        students: [...state.students, { ...action.payload, id: Date.now() }]
      };

    case ACTION_TYPES.UPDATE_STUDENT:
      return {
        ...state,
        students: state.students.map(student =>
          student.id === action.payload.id ? action.payload : student
        )
      };

    case ACTION_TYPES.DELETE_STUDENT:
      return {
        ...state,
        students: state.students.filter(student => student.id !== action.payload)
      };

    case ACTION_TYPES.ADD_TESTIMONIAL:
      return {
        ...state,
        testimonials: [...state.testimonials, { ...action.payload, id: Date.now() }]
      };

    case ACTION_TYPES.UPDATE_TESTIMONIAL:
      return {
        ...state,
        testimonials: state.testimonials.map(testimonial =>
          testimonial.id === action.payload.id ? action.payload : testimonial
        )
      };

    case ACTION_TYPES.DELETE_TESTIMONIAL:
      return {
        ...state,
        testimonials: state.testimonials.filter(testimonial => testimonial.id !== action.payload)
      };

    case ACTION_TYPES.UPDATE_SITE_CONFIG:
      // Merge profundo para o objeto de contato
      return {
        ...state,
        siteConfig: {
          ...state.siteConfig,
          ...action.payload,
          contact: {
            ...state.siteConfig.contact,
            ...(action.payload.contact || {})
          }
        }
      };

    case ACTION_TYPES.UPDATE_METRICS:
      return {
        ...state,
        metrics: { ...state.metrics, ...action.payload }
      };

    default:
      return state;
  }
};

// Context
const AppContext = createContext();

// Provider
export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Carregar dados do localStorage na inicialização
  useEffect(() => {
    const savedData = localStorage.getItem('devcollege_data');
    const sanitizeLoadedData = (obj) => {
      if (!obj || typeof obj !== 'object') return obj;
      const cloned = { ...obj };
      if (Array.isArray(cloned.courses)) {
        cloned.courses = cloned.courses.map(c => {
          if (!c || typeof c !== 'object') return c;
          const copy = { ...c };
          if (typeof copy.image === 'string' && copy.image.trim()) {
            const img = copy.image.trim();
            // If it starts with PUBLIC_URL, strip that so we store relative '/assets/...' paths
            const publicUrl = process.env.PUBLIC_URL || '';
            if (publicUrl && img.startsWith(publicUrl)) {
              copy.image = img.slice(publicUrl.length) || img.replace(new RegExp(`^${publicUrl}`), '');
            } else if (img.startsWith(window?.location?.origin || '')) {
              // remove origin if present
              copy.image = img.slice((window.location.origin || '').length) || img.replace(new RegExp(`^${window.location.origin}`), '');
            } else {
              copy.image = img;
            }
            // ensure leading slash for relative paths
            if (copy.image && !copy.image.startsWith('/')) copy.image = '/' + copy.image;
          }
          return copy;
        });
      }
      return cloned;
    };

    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        // Validate parsed shape before loading to avoid overwriting state with malformed data
        const isValidSavedState = (obj) => {
          if (!obj || typeof obj !== 'object') return false;
          // basic expectations
          if (!Array.isArray(obj.courses)) return false;
          if (!Array.isArray(obj.plans)) return false;
          if (!Array.isArray(obj.students)) return false;
          return true;
        };

        if (isValidSavedState(parsedData)) {
          // sanitize images and load saved state from localStorage
          const sanitized = sanitizeLoadedData(parsedData);
          dispatch({ type: ACTION_TYPES.LOAD_DATA, payload: sanitized });
        } else {
          console.warn('[AppContext] saved localStorage devcollege_data has unexpected shape — ignoring to avoid data loss', parsedData);
        }
      } catch (error) {
        console.error('Erro ao carregar dados do localStorage:', error);
      }
    } else {
        console.log('[AppContext] Nenhum dado encontrado no localStorage, tentando migrar de chaves legadas.');
        // Attempt migration from legacy keys if present
        try {
          const legacyCourses = localStorage.getItem('devcollege_courses');
          const legacyPlans = localStorage.getItem('devcollege_plans');
          const legacyTestimonials = localStorage.getItem('devcollege_testimonials');
          let migrated = false;
          const payload = {};
          if (legacyCourses) {
            try { payload.courses = JSON.parse(legacyCourses); migrated = true; } catch (e) { /* ignore */ }
          }
          if (legacyPlans) {
            try { payload.plans = JSON.parse(legacyPlans); migrated = true; } catch (e) { /* ignore */ }
          }
          if (legacyTestimonials) {
            try { payload.testimonials = JSON.parse(legacyTestimonials); migrated = true; } catch (e) { /* ignore */ }
          }
          if (migrated) {
            console.log('[AppContext] Migrated legacy data into state:', {
              courses: (payload.courses || []).length,
              plans: (payload.plans || []).length,
              testimonials: (payload.testimonials || []).length
            });
            dispatch({ type: ACTION_TYPES.LOAD_DATA, payload: { ...payload } });
          }
        } catch (err) {
          // ignore migration errors
        }
    }
  }, []);

  // Recarregar dados do localStorage sempre que a aba for focada ou quando houver alteração em outra aba
  useEffect(() => {
    const handleSync = (e) => {
      try {
        if (e.type === 'focus') {
          const savedData = localStorage.getItem('devcollege_data');
          if (savedData) {
            const parsedData = JSON.parse(savedData);
            // reuse validation
            const isValidSavedState = (obj) => {
              if (!obj || typeof obj !== 'object') return false;
              if (!Array.isArray(obj.courses)) return false;
              if (!Array.isArray(obj.plans)) return false;
              if (!Array.isArray(obj.students)) return false;
              return true;
            };
            if (isValidSavedState(parsedData)) {
              dispatch({ type: ACTION_TYPES.LOAD_DATA, payload: parsedData });
            } else {
              console.warn('[AppContext] Ignoring invalid saved data on focus sync');
            }
          }
        } else if (e.key === 'devcollege_data' && e.storageArea === localStorage) {
          const savedData = localStorage.getItem('devcollege_data');
          if (savedData) {
            try {
              const parsedData = JSON.parse(savedData);
              const isValidSavedState = (obj) => {
                if (!obj || typeof obj !== 'object') return false;
                if (!Array.isArray(obj.courses)) return false;
                if (!Array.isArray(obj.plans)) return false;
                if (!Array.isArray(obj.students)) return false;
                return true;
              };
              if (isValidSavedState(parsedData)) {
                dispatch({ type: ACTION_TYPES.LOAD_DATA, payload: parsedData });
              } else {
                console.warn('[AppContext] Ignoring invalid saved data from storage event');
              }
            } catch (error) {
              console.error('Erro ao recarregar dados do localStorage:', error);
            }
          }
        }
      } catch (err) {
        console.error('Error in handleSync:', err);
      }
    };
    window.addEventListener('focus', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('focus', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Salvar dados no localStorage sempre que o state mudar
  useEffect(() => {
    try {
      localStorage.setItem('devcollege_data', JSON.stringify(state));
      try {
        // small debug info to help trace persistence issues
        console.debug('[AppContext] Saved devcollege_data — courses:', (state.courses || []).length, 'plans:', (state.plans || []).length, 'students:', (state.students || []).length);
      } catch (e) {}
    } catch (error) {
      console.error('Erro ao salvar dados no localStorage:', error);
    }
  }, [state]);

  // Atualizar métricas automaticamente
  useEffect(() => {
    const totalStudents = state.students.length;
    const activeSubscriptions = state.students.filter(s => s.status === 'active').length;
    const monthlyRevenue = state.students.reduce((total, student) => {
      return total + (student.planPrice || 0);
    }, 0);
    const completionRate = state.students.length > 0 
      ? Math.round((state.students.filter(s => s.progress === 100).length / state.students.length) * 100)
      : 0;

    dispatch({
      type: ACTION_TYPES.UPDATE_METRICS,
      payload: {
        totalStudents,
        activeSubscriptions,
        monthlyRevenue,
        completionRate
      }
    });
  }, [state.students]);

  const value = {
    ...state,
    dispatch,
    actions: ACTION_TYPES
  };

  // Dev helper: expose a helper to add a course from the browser console for quick testing
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
      window.__dev_addCourse = (course) => {
        try {
          dispatch({ type: ACTION_TYPES.ADD_COURSE, payload: course });
          console.debug('[AppContext] dev helper added course', course);
        } catch (e) {
          console.error('dev addCourse failed', e);
        }
      };
      return () => { try { delete window.__dev_addCourse; } catch (e) {} };
    }
  }, [dispatch]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};

// Hook personalizado
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado dentro de um AppProvider');
  }
  return context;
};