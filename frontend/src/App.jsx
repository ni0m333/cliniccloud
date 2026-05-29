import { useEffect, useState } from 'react';
import { LandingPage } from './components/LandingPage.jsx';
import { PatientPortal } from './components/PatientPortal.jsx';

const getInitialView = () => (window.location.hash === '#portal' ? 'portal' : 'landing');

export const App = () => {
  const [view, setView] = useState(getInitialView);

  useEffect(() => {
    const handleHashChange = () => setView(getInitialView());
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openPortal = () => {
    window.location.hash = 'portal';
    setView('portal');
  };

  const goHome = () => {
    window.history.pushState('', document.title, window.location.pathname + window.location.search);
    setView('landing');
  };

  if (view === 'portal') {
    return <PatientPortal onBackHome={goHome} />;
  }

  return <LandingPage onPortalOpen={openPortal} />;
};