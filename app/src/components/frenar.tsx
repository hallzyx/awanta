"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { t } from "@/copy/es-PE";
import { formatUSDC } from "@/lib/format";
import { useVault } from "@/lib/store";
import type { PendingWithdrawal } from "@/lib/types";
import { Sheet, Spinner } from "./ui";

/**
 * Confirmación ligera de «No fui yo, frenar» (P4 e Inicio comparten la misma).
 * Al frenar, abre el recibo con sello (dentro de Movimientos). `replace`: volver no regresa
 * a un retiro que ya no espera.
 */
export function FrenarSheet({
  wd,
  open,
  onClose,
  onError,
}: {
  wd: PendingWithdrawal;
  open: boolean;
  onClose: () => void;
  onError?: () => void;
}) {
  const { client } = useVault();
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const frenar = async () => {
    setBusy(true);
    try {
      const r = await client.cancelWithdrawal(wd.id);
      router.replace(`/app/recibo/${r.id}?tras=frenar`);
    } catch {
      setBusy(false);
      onClose();
      onError?.();
    }
  };

  return (
    <Sheet open={open} onClose={() => !busy && onClose()} title={t.p4.confTitulo} dismissable={!busy}>
      <p className="text-md text-tinta-700">{t.p4.confCuerpo(formatUSDC(wd.monto))}</p>
      <div className="mt-5 grid gap-3">
        <button type="button" className="btn btn-stop" onClick={frenar} disabled={busy} aria-busy={busy}>
          {busy ? (
            <>
              <Spinner /> {t.p4.frenando}
            </>
          ) : (
            t.p4.confSi
          )}
        </button>
        {busy && <p className="text-center text-xs text-tinta-500">{t.global.confirmarApp}</p>}
        <button type="button" className="btn btn-secondary" onClick={onClose} disabled={busy}>
          {t.p4.confVolver}
        </button>
      </div>
    </Sheet>
  );
}
