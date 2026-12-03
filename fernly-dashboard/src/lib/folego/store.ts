import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalize } from "./normalize";
import type { Coll, Data, Row } from "./types";

/* Duas formas de guardar os dados, com a mesma interface:
   - "shared": o banco do artefato no claude.ai (claude.use("db")). Todo mundo
     da equipe com acesso de Contribuidor ou Editor lê e escreve, ao vivo.
   - "local": localStorage, quando o banco não está disponível (rodando com
     npm run dev, ou sem login). Fica só neste navegador. */

type Unsub = () => void;
interface Snap {
  id: string;
  exists: boolean;
  data(): Record<string, unknown> | undefined;
}
interface QuerySnap {
  docs: Snap[];
  metadata: { fromCache: boolean };
}
interface DbError {
  code: string;
  message: string;
}
interface DocRef {
  set(data: Record<string, unknown>): Promise<void>;
  delete(): Promise<void>;
}
interface CollRef {
  doc(id: string): DocRef;
  onSnapshot(next: (s: QuerySnap) => void, error?: (e: DbError) => void): Unsub;
}
interface DB {
  collection(path: string): CollRef;
}
interface UserNs {
  id(): Promise<string | null>;
  can(name: string): Promise<boolean | null>;
  isOwner(): Promise<boolean>;
  me(): Promise<{ id: string | null; name: string }>;
}
declare global {
  interface Window {
    claude?: { use: (name: string) => Promise<unknown> };
  }
}

export const COLLS: Coll[] = ["members", "clients", "tasks", "events", "time", "activity", "config"];
export const EMPTY: Data = { members: [], clients: [], tasks: [], events: [], time: [], activity: [], config: [] };

interface Backend {
  mode: "shared" | "local";
  subscribe(coll: Coll, next: (rows: Record<string, unknown>[], cached: boolean) => void, fail: (e: DbError) => void): Unsub;
  put(coll: Coll, id: string, body: Record<string, unknown>): Promise<void>;
  remove(coll: Coll, id: string): Promise<void>;
}

/* ---------------------------------------------------------------- local */

const KEY = (c: Coll) => `folego:v1:${c}`;

function readLocal(c: Coll): Record<string, unknown>[] {
  try {
    const raw = localStorage.getItem(KEY(c));
    const v = raw ? JSON.parse(raw) : [];
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

function localBackend(): Backend {
  const subs = new Map<Coll, Set<(rows: Record<string, unknown>[], cached: boolean) => void>>();
  const emit = (c: Coll) => subs.get(c)?.forEach((f) => f(readLocal(c), false));
  const write = (c: Coll, rows: Record<string, unknown>[]) => {
    try {
      localStorage.setItem(KEY(c), JSON.stringify(rows));
    } catch {
      /* armazenamento cheio ou bloqueado: segue só na memória desta aba */
    }
    emit(c);
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (e) => {
      const c = COLLS.find((x) => KEY(x) === e.key);
      if (c) emit(c);
    });
  }
  return {
    mode: "local",
    subscribe(c, next) {
      if (!subs.has(c)) subs.set(c, new Set());
      subs.get(c)!.add(next);
      queueMicrotask(() => next(readLocal(c), false));
      return () => subs.get(c)?.delete(next);
    },
    async put(c, id, body) {
      const rows = readLocal(c).filter((r) => r.id !== id);
      write(c, [...rows, { ...body, id }]);
    },
    async remove(c, id) {
      write(c, readLocal(c).filter((r) => r.id !== id));
    },
  };
}

/* ---------------------------------------------------------------- shared */

function sharedBackend(db: DB): Backend {
  /* Uma escrita por documento de cada vez: encadeia as escritas pelo caminho. */
  const chains = new Map<string, Promise<void>>();
  const queue = (path: string, job: () => Promise<void>) => {
    const prev = chains.get(path) ?? Promise.resolve();
    const next = prev.catch(() => undefined).then(job);
    chains.set(path, next);
    next.finally(() => {
      if (chains.get(path) === next) chains.delete(path);
    });
    return next;
  };
  const retryOnce = async (job: () => Promise<void>) => {
    try {
      await job();
    } catch (e) {
      if ((e as DbError)?.code !== "unavailable") throw e;
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 600));
      await job();
    }
  };
  return {
    mode: "shared",
    subscribe(c, next, fail) {
      return db.collection(c).onSnapshot(
        (s) => next(s.docs.filter((d) => d.exists).map((d) => ({ ...(d.data() ?? {}), id: d.id })), s.metadata.fromCache),
        fail,
      );
    },
    put(c, id, body) {
      return queue(`${c}/${id}`, () => retryOnce(() => db.collection(c).doc(id).set(body)));
    },
    remove(c, id) {
      return queue(`${c}/${id}`, () => retryOnce(() => db.collection(c).doc(id).delete()));
    },
  };
}

/* ---------------------------------------------------------------- hook */

export type SyncState = "connecting" | "ready" | "slow" | "offline";

export interface Viewer {
  userId: string | null;
  name: string;
  canWrite: boolean | null;
  isOwner: boolean;
}

const clean = (o: object) => JSON.parse(JSON.stringify(o)) as Record<string, unknown>;

export function useFolegoStore(onError: (msg: string) => void) {
  const [backend, setBackend] = useState<Backend | null>(null);
  const [data, setData] = useState<Data>(EMPTY);
  const [loaded, setLoaded] = useState<Set<Coll>>(() => new Set());
  const [sync, setSync] = useState<SyncState>("connecting");
  const [readOnly, setReadOnly] = useState(false);
  const [viewer, setViewer] = useState<Viewer>({ userId: null, name: "", canWrite: null, isOwner: false });
  const errRef = useRef(onError);
  errRef.current = onError;

  /* Descobre onde guardar. claude.use responde null em até 10 s quando não há banco. */
  useEffect(() => {
    let alive = true;
    const c = typeof window !== "undefined" ? window.claude : undefined;
    if (!c?.use) {
      setBackend(localBackend());
      return;
    }
    c.use("db")
      .then((db) => {
        if (alive) setBackend(db ? sharedBackend(db as DB) : localBackend());
      })
      .catch(() => alive && setBackend(localBackend()));
    c.use("user")
      .then(async (u) => {
        if (!u || !alive) return;
        const user = u as UserNs;
        const [me, canWrite, isOwner] = await Promise.all([user.me(), user.can("data.write"), user.isOwner()]);
        if (!alive) return;
        setViewer({ userId: me.id, name: me.name || "", canWrite, isOwner });
        if (canWrite === false) setReadOnly(true);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  /* Uma assinatura por coleção, aberta uma vez. */
  useEffect(() => {
    if (!backend) return;
    const offs = COLLS.map((coll) =>
      backend.subscribe(
        coll,
        (rows, cached) => {
          setData((d) => ({ ...d, [coll]: normalize(coll, rows) }));
          if (!cached) setLoaded((s) => (s.has(coll) ? s : new Set(s).add(coll)));
        },
        (e) => {
          setLoaded((s) => (s.has(coll) ? s : new Set(s).add(coll)));
          if (e.code === "revoked") setReadOnly(true);
          setSync("offline");
        },
      ),
    );
    const t = window.setTimeout(() => setSync((s) => (s === "connecting" ? "slow" : s)), 10000);
    return () => {
      window.clearTimeout(t);
      offs.forEach((f) => f());
    };
  }, [backend]);

  useEffect(() => {
    if (loaded.size === COLLS.length) setSync((s) => (s === "offline" ? s : "ready"));
  }, [loaded]);

  const fail = useCallback((e: unknown) => {
    const code = (e as DbError)?.code;
    if (code === "invalid_argument" || code === "revoked" || code === "not_granted") {
      setReadOnly(true);
      errRef.current("Você está só visualizando. Peça acesso de Contribuidor para editar.");
    } else if (code === "quota_exceeded") {
      errRef.current("O espaço de dados encheu. Apague registros antigos em Configurações › Dados.");
    } else {
      errRef.current("Não deu para salvar agora. Tente de novo em instantes.");
    }
  }, []);

  const put = useCallback(
    <C extends Coll>(coll: C, row: Row<C>) => {
      if (!backend) return;
      const { id, ...body } = row as unknown as { id: string } & Record<string, unknown>;
      /* Mostra a mudança na hora; o banco confirma em seguida. */
      setData((d) => ({ ...d, [coll]: [...(d[coll] as { id: string }[]).filter((r) => r.id !== id), row] }));
      backend.put(coll, id, clean(body)).catch(fail);
    },
    [backend, fail],
  );

  const remove = useCallback(
    (coll: Coll, id: string) => {
      if (!backend) return;
      setData((d) => ({ ...d, [coll]: (d[coll] as { id: string }[]).filter((r) => r.id !== id) }));
      backend.remove(coll, id).catch(fail);
    },
    [backend, fail],
  );

  return useMemo(
    () => ({
      data: data as Data,
      ready: loaded.size === COLLS.length,
      sync,
      mode: backend?.mode ?? null,
      readOnly,
      viewer,
      put,
      remove,
    }),
    [data, loaded, sync, backend, readOnly, viewer, put, remove],
  );
}

export type Store = ReturnType<typeof useFolegoStore>;

/* ---------------------------------------------------------------- preferências locais */

export function usePref<T>(key: string, initial: T) {
  const k = `folego:pref:${key}`;
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(k);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (next: T | ((p: T) => T)) => {
      setV((p) => {
        const val = typeof next === "function" ? (next as (p: T) => T)(p) : next;
        try {
          localStorage.setItem(k, JSON.stringify(val));
        } catch {
          /* sem armazenamento: vale só nesta visita */
        }
        return val;
      });
    },
    [k],
  );
  return [v, set] as const;
}
