import React, { useEffect, useState } from 'react';
import { HomePortal } from './components/HomePortal';
import { NervousUnit } from './components/NervousUnit';
import { EndocrineUnit } from './components/endocrine/EndocrineUnit';
import { soundEngine } from './utils/soundEngine';

type ActiveRoute = 'home' | 'nervous' | 'endocrine';

function parseHashRoute(): ActiveRoute {
  if (typeof window === 'undefined') return 'home';
  const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  if (hash === 'nervous' || hash === 'neuro' || hash === '4-1') return 'nervous';
  if (hash === 'endocrine' || hash === 'endo' || hash === '4-2') return 'endocrine';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<ActiveRoute>(parseHashRoute);

  useEffect(() => {
    const onHashChange = () => {
      soundEngine.stopSpeech();
      setRoute(parseHashRoute());
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (target: ActiveRoute) => {
    soundEngine.stopSpeech();
    const nextHash = target === 'home' ? '#/' : `#/${target}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  if (route === 'nervous') {
    return <NervousUnit onGoHome={() => navigate('home')} />;
  }

  if (route === 'endocrine') {
    return <EndocrineUnit onGoHome={() => navigate('home')} />;
  }

  return (
    <HomePortal
      onEnterNervous={() => navigate('nervous')}
      onEnterEndocrine={() => navigate('endocrine')}
    />
  );
}
