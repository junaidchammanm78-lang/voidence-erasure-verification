import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type AppRoute =
  | '/'
  | '/platform'
  | '/how-it-works'
  | '/login'
  | '/dashboard'
  | '/inventory'
  | '/deletion-requests'
  | '/residual-detection'
  | '/retrieval-audit'
  | '/resurrection'
  | '/evidence'
  | '/analytics'
  | '/settings'
  | '/new-verification'
  | '/verification-history'
  | '/reports'
  | '/notifications'
  | '/help';

export const PROTECTED_ROUTES: AppRoute[] = [
  '/dashboard',
  '/inventory',
  '/deletion-requests',
  '/residual-detection',
  '/retrieval-audit',
  '/resurrection',
  '/evidence',
  '/analytics',
  '/settings',
  '/new-verification',
  '/verification-history',
  '/reports',
  '/notifications',
  '/help',
];

const KNOWN_ROUTES: AppRoute[] = [
  '/',
  '/platform',
  '/how-it-works',
  '/login',
  ...PROTECTED_ROUTES,
];

function normalizePath(rawPath: string): AppRoute {
  const clean = rawPath.split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (KNOWN_ROUTES.includes(clean as AppRoute)) {
    return clean as AppRoute;
  }
  return '/';
}

interface RouterContextType {
  currentPath: AppRoute;
  redirectAfterLogin: AppRoute;
  setRedirectAfterLogin: (path: AppRoute) => void;
  navigate: (to: AppRoute | string, options?: { replace?: boolean }) => void;
  isProtectedRoute: (path?: AppRoute) => boolean;
}

const RouterContext = createContext<RouterContextType | undefined>(undefined);

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPath, setCurrentPath] = useState<AppRoute>(() =>
    normalizePath(window.location.pathname)
  );
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<AppRoute>('/dashboard');

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((to: AppRoute | string, options?: { replace?: boolean }) => {
    const [pathPart, hashPart] = to.split('#');
    const targetRoute = normalizePath(pathPart || '/');

    if (options?.replace) {
      window.history.replaceState({}, '', to);
    } else if (window.location.pathname + window.location.hash !== to) {
      window.history.pushState({}, '', to);
    }

    setCurrentPath(targetRoute);

    if (hashPart) {
      setTimeout(() => {
        const el = document.getElementById(hashPart);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const isProtectedRoute = useCallback(
    (path: AppRoute = currentPath) => PROTECTED_ROUTES.includes(path),
    [currentPath]
  );

  return (
    <RouterContext.Provider
      value={{
        currentPath,
        redirectAfterLogin,
        setRedirectAfterLogin,
        navigate,
        isProtectedRoute,
      }}
    >
      {children}
    </RouterContext.Provider>
  );
};

export const useRouter = () => {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return ctx;
};
