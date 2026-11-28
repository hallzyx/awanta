// Divulgación progresiva: lo secundario queda detrás de un toque, no abierto.
// <details>/<summary> nativo: funciona con teclado (Enter/Espacio) y el lector de pantalla
// anuncia «contraído/expandido» sin JavaScript. El resumen mide ≥ 44 px de alto.

import { IconChevron } from "./icons";

export function Mas({
  resumen,
  children,
  className = "",
  resumenClassName = "",
}: {
  resumen: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  resumenClassName?: string;
}) {
  return (
    <details className={`mas ${className}`}>
      <summary className={resumenClassName}>
        {resumen}
        <IconChevron size={16} className="mas-chevron shrink-0" />
      </summary>
      {children}
    </details>
  );
}
