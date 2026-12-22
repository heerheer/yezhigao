import { useCallback, useEffect, useState } from 'react';
import { XmasEventApp } from './xmas/XmasEventApp';

function isXmasRoute(): boolean {
  try {
    const path = window.location.pathname.replace(/\/+$/, '');
    if (path === '/xmas') return true;
    const hash = window.location.hash.replace(/\/+$/, '');
    if (hash === '#/xmas') return true;
    const params = new URLSearchParams(window.location.search);
    if (params.get('page') === 'xmas') return true;
  } catch {
    // ignore
  }
  return false;
}

export default function App() {
  const [active, setActive] = useState<boolean>(() => isXmasRoute());

  const enterXmas = useCallback((pushHistory: boolean) => {
    if (pushHistory) {
      try {
        window.history.pushState({ xmas2026: true }, '', '/xmas');
      } catch {
        // ignore
      }
    }
    setActive(true);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const exitXmas = useCallback(() => {
    try {
      window.history.pushState({}, '', '/');
    } catch {
      // ignore
    }
    setActive(false);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }, []);

  useEffect(() => {
    if (active) {
      document.body.classList.add('is-xmas-route');
      document.title = '2026 椰诞树活动 · YEZHIGAO RECORDS® 椰汁糕唱片';
    } else {
      document.body.classList.remove('is-xmas-route');
      if (window.location.pathname.replace(/\/+$/, '') !== '/2026') {
        document.title = 'YEZHIGAO RECORDS® · 椰汁糕唱片有限公司';
      }
    }
  }, [active]);

  useEffect(() => {
    const onRouteChange = () => {
      setActive(isXmasRoute());
    };
    const onCustomOpen = () => {
      enterXmas(true);
    };
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const trigger = target?.closest('[data-xmas-link]');
      if (trigger) {
        e.preventDefault();
        enterXmas(true);
      }
    };

    window.addEventListener('popstate', onRouteChange);
    window.addEventListener('hashchange', onRouteChange);
    window.addEventListener('yzg:open-xmas', onCustomOpen);
    document.addEventListener('click', onDocClick);

    return () => {
      window.removeEventListener('popstate', onRouteChange);
      window.removeEventListener('hashchange', onRouteChange);
      window.removeEventListener('yzg:open-xmas', onCustomOpen);
      document.removeEventListener('click', onDocClick);
    };
  }, [enterXmas]);

  if (!active) return null;

  return <XmasEventApp onExit={exitXmas} />;
}
