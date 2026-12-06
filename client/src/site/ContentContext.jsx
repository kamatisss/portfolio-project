import { createContext, useContext, useEffect, useState } from 'react';
import { fetchPublicContent, snapshotContent } from '../lib/content';

const ContentContext = createContext(null);

// One shared request, started as soon as this module loads (in parallel with React's
// first render) instead of after mount. Falls back to the bundled snapshot.
let contentPromise;
function loadContent() {
  contentPromise ??= fetchPublicContent()
    .then((data) => ({ data, source: 'live' }))
    .catch(() => ({ data: snapshotContent, source: 'snapshot' }));
  return contentPromise;
}
if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/admin')) loadContent();

export function ContentProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', data: null, source: null });

  useEffect(() => {
    let alive = true;
    loadContent().then(({ data, source }) => alive && setState({ status: 'ready', data, source }));
    return () => {
      alive = false;
    };
  }, []);

  return <ContentContext.Provider value={state}>{children}</ContentContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useContent() {
  return useContext(ContentContext);
}

/** Section visibility from the profile toggles; defaults to shown. */
// eslint-disable-next-line react-refresh/only-export-components
export function useSectionOn() {
  const { data } = useContent();
  const sections = data?.profile?.sections || {};
  return (key) => sections[key] !== false;
}
