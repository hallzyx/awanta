"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { Check } from "./icons";

interface ToastInput {
  msg: string;
  action?: { label: string; onClick: () => void };
  ms?: number;
}
interface ToastItem extends ToastInput {
  id: number;
}

const Ctx = createContext<(t: ToastInput) => void>(() => {});

/** Avisos breves abajo (encima de la barra inferior). Con acción opcional, p. ej. «Deshacer». */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const seq = useRef(0);
  const show = useCallback((t: ToastInput) => {
    const id = ++seq.current;
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
    window.setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), t.ms ?? (t.action ? 6000 : 3500));
  }, []);
  const value = useMemo(() => show, [show]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div className="ma-toasts" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className="ma-toast on-dark">
            <Check />
            <span className="ma-toast__msg">{t.msg}</span>
            {t.action && (
              <button
                type="button"
                className="ma-btn ma-btn--ghost ma-btn--sm"
                onClick={() => {
                  t.action?.onClick();
                  setItems((xs) => xs.filter((x) => x.id !== t.id));
                }}
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useToast() {
  return useContext(Ctx);
}
