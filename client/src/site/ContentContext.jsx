import { createContext, useContext, useEffect, useState } from 'react';
import { fetchPublicContent, snapshotContent } from '../lib/content';

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', data: null, source: null });

  useEffect(() => {
    let alive = true;
    fetchPublicContent()
      .then((data) => alive && setState({ status: 'ready', data, source: 'live' }))
      .catch(() => alive && setState({ status: 'ready', data: snapshotContent, source: 'snapshot' }));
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
