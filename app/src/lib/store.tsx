import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { del, get, set } from 'idb-keyval';
import { demoArts, demoOrg, uid } from './demo';
import type { Art, Member, Org } from './types';

/*
 * Camada de dados da Fase 1 (modo demonstração): tudo fica no IndexedDB do próprio aparelho.
 * Na Fase 2 esta mesma interface passa a falar com o Supabase.
 */
interface Session { userId: string; demo: boolean }

interface Store {
  ready: boolean;
  session: Session | null;
  org: Org | null;
  me: Member | null;
  arts: Art[];
  /** artes que o usuário atual pode ver (admin: todas; voluntário: só as dele) */
  visibleArts: Art[];
  enterDemo: () => Promise<void>;
  /** cria a igreja da própria pessoa (jornada guiada), salva só neste aparelho por enquanto */
  createOrg: (o: Org) => Promise<void>;
  logout: () => Promise<void>;
  switchUser: (id: string) => void;
  saveArt: (a: Art) => void;
  deleteArt: (id: string) => void;
  duplicateArt: (id: string) => Art | null;
  updateOrg: (fn: (o: Org) => Org) => void;
  resetDemo: () => Promise<void>;
}

const Ctx = createContext<Store | null>(null);
const K = { org: 'bs:org', arts: 'bs:arts', session: 'bs:session' };

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [org, setOrg] = useState<Org | null>(null);
  const [arts, setArts] = useState<Art[]>([]);

  useEffect(() => {
    Promise.all([get(K.session), get(K.org), get(K.arts)])
      .then(([s, o, a]) => { setSession(s || null); setOrg(o || null); setArts(a || []); })
      .catch(() => { /* navegação privada sem IndexedDB: segue só em memória */ })
      .finally(() => setReady(true));
  }, []);

  useEffect(() => { if (ready) set(K.session, session).catch(() => {}); }, [ready, session]);
  useEffect(() => { if (ready && org) set(K.org, org).catch(() => {}); }, [ready, org]);
  useEffect(() => { if (ready) set(K.arts, arts).catch(() => {}); }, [ready, arts]);

  const enterDemo = useCallback(async () => {
    let o = org;
    const sess = { userId: (o || demoOrg()).members[0].id, demo: true };
    if (!o) {
      o = demoOrg();
      const a = demoArts(o);
      // grava antes de seguir: assim recarregar a página logo depois já encontra a demonstração
      await Promise.all([set(K.org, o), set(K.arts, a), set(K.session, sess)]).catch(() => {});
      setOrg(o);
      setArts(a);
    } else {
      await set(K.session, sess).catch(() => {});
    }
    setSession(sess);
  }, [org]);

  const createOrg = useCallback(async (o: Org) => {
    const sess = { userId: o.members[0].id, demo: true };
    await Promise.all([set(K.org, o), set(K.arts, []), set(K.session, sess)]).catch(() => {});
    setOrg(o);
    setArts([]);
    setSession(sess);
  }, []);

  const logout = useCallback(async () => { setSession(null); }, []);
  const switchUser = useCallback((id: string) => setSession(s => (s ? { ...s, userId: id } : s)), []);

  const saveArt = useCallback((a: Art) => {
    setArts(list => {
      const i = list.findIndex(x => x.id === a.id);
      const next = { ...a, updatedAt: Date.now() };
      if (i === -1) return [next, ...list];
      const copy = list.slice();
      copy[i] = next;
      return copy;
    });
  }, []);

  const deleteArt = useCallback((id: string) => setArts(list => list.filter(a => a.id !== id)), []);

  const me = useMemo(() => (org && session ? org.members.find(m => m.id === session.userId) || null : null), [org, session]);

  const duplicateArt = useCallback((id: string) => {
    const src = arts.find(a => a.id === id);
    if (!src || !me) return null;
    const copy: Art = { ...structuredClone(src), id: uid(), authorId: me.id, createdAt: Date.now(), updatedAt: Date.now() };
    setArts(list => [copy, ...list]);
    return copy;
  }, [arts, me]);

  const updateOrg = useCallback((fn: (o: Org) => Org) => setOrg(o => (o ? fn(o) : o)), []);

  const resetDemo = useCallback(async () => {
    await Promise.all([del(K.org), del(K.arts)]).catch(() => {});
    const o = demoOrg();
    setOrg(o);
    setArts(demoArts(o));
    setSession({ userId: o.members[0].id, demo: true });
  }, []);

  const visibleArts = useMemo(() => {
    if (!me) return [];
    const list = me.role === 'admin' ? arts : arts.filter(a => a.authorId === me.id);
    return list.slice().sort((a, b) => b.updatedAt - a.updatedAt);
  }, [arts, me]);

  const value: Store = { ready, session, org, me, arts, visibleArts, enterDemo, createOrg, logout, switchUser, saveArt, deleteArt, duplicateArt, updateOrg, resetDemo };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fora do StoreProvider');
  return s;
}
