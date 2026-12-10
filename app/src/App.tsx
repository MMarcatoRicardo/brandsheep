import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './lib/store';
import Landing from './site/Landing';
import NotFound from './site/NotFound';
import Login from './site/Login';
import Onboarding from './site/Onboarding';
import Service from './site/Service';
import Brand from './app/Brand';
import Shell from './app/Shell';
import Home from './app/Home';
import Picker from './app/Picker';
import Gallery from './app/Gallery';
import Settings from './app/Settings';
import { Sheep } from './components/ui';

const Editor = lazy(() => import('./app/Editor'));

function Loading() {
  return <div className="loading"><Sheep className="loading-sheep" /><span>Carregando…</span></div>;
}

function Guard({ children }: { children: ReactNode }) {
  const { ready, session, org } = useStore();
  const loc = useLocation();
  if (!ready) return <Loading />;
  if (!session || !org) return <Navigate to="/entrar" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <ScrollTop />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/entrar" element={<Login />} />
          <Route path="/comecar" element={<Onboarding />} />
          <Route path="/servicos/:slug" element={<Service />} />
          <Route path="/app" element={<Guard><Shell /></Guard>}>
            <Route index element={<Home />} />
            <Route path="criar" element={<Picker />} />
            <Route path="artes" element={<Gallery />} />
            <Route path="ajustes" element={<Settings />} />
            <Route path="marca/:kitId" element={<Brand />} />
          </Route>
          <Route path="/app/arte/:id" element={<Guard><Suspense fallback={<Loading />}><Editor /></Suspense></Guard>} />
          <Route path="/app/nova/:type" element={<Guard><Suspense fallback={<Loading />}><Editor /></Suspense></Guard>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}
