"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Close } from "./icons";

/**
 * Hoja inferior en el celular y diálogo centrado desde 640 px. Usa <dialog> nativo: foco atrapado,
 * Escape para cerrar y fondo inerte. En el celular se cierra también arrastrando la manija.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  dismissable = true,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  /** false mientras se envía algo: no se puede cerrar a medias. */
  dismissable?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const drag = useRef<{ y: number; dy: number } | null>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      d.style.transform = "";
    } else if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="ma-sheet"
      aria-labelledby={`${id}-t`}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissable) onClose();
      }}
      onClick={(e) => {
        // Clic en el fondo (fuera de la hoja) cierra.
        if (e.target === ref.current && dismissable) onClose();
      }}
    >
      <div
        className="ma-sheet__grab"
        aria-hidden="true"
        onPointerDown={(e) => {
          drag.current = { y: e.clientY, dy: 0 };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current || !ref.current) return;
          const dy = Math.max(0, e.clientY - drag.current.y);
          drag.current.dy = dy;
          ref.current.style.transform = `translateY(${dy}px)`;
        }}
        onPointerUp={() => {
          const dy = drag.current?.dy ?? 0;
          drag.current = null;
          if (!ref.current) return;
          ref.current.style.transform = "";
          if (dy > 90 && dismissable) onClose();
        }}
      />
      <div className="ma-sheet__head">
        <h2 id={`${id}-t`} className="ma-sheet__title ma-h2">
          {title}
        </h2>
        {dismissable && (
          <button type="button" className="ma-iconbtn" onClick={onClose} aria-label="Cerrar">
            <Close />
          </button>
        )}
      </div>
      <div className="ma-sheet__body">{open && children}</div>
    </dialog>
  );
}
