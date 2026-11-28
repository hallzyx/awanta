import type { Metadata } from "next";
import Link from "next/link";
import { TopBar } from "@/components/app/shell";

export const metadata: Metadata = { title: "Ayuda" };

const PASOS = [
  { t: "Guardas", d: "Pasas USDC de prueba de tu billetera a tu baúl. Tu baúl tiene reglas públicas que nadie puede saltarse, ni nosotros." },
  { t: "Lo chico sale al toque", d: "Hasta tu límite del día sale al instante, solo a tu propia billetera." },
  { t: "Lo grande espera", d: "Lo que pasa el límite espera unas horas (en Modo práctica el reloj va acelerado y pasa en 1 minuto). En ese rato, tú o tu persona de confianza lo frenan manteniendo la palma." },
];

const FAQ = [
  {
    q: "¿Qué pasa si me roban el celular o la llave?",
    a: "Lo que sale al toque (hasta tu límite del día) se puede perder: eso no espera. Lo demás espera, y en ese rato tú o tu persona de confianza lo frenan, o ponen todo a salvo en tu cuenta de rescate.",
  },
  {
    q: "¿Qué es «Poner a salvo»?",
    a: "Manda todo tu baúl a tu cuenta de rescate, al instante. Es el único destino posible, y cambiarlo espera. Los retiros pendientes quedan sin efecto.",
  },
  {
    q: "¿Qué puede hacer mi persona de confianza?",
    a: "Frenar retiros, cancelar cambios de reglas y poner todo a salvo. Nunca puede sacar plata ni cambiar tus reglas.",
  },
  {
    q: "¿Por qué aflojar mis reglas también espera?",
    a: "Para que nadie pueda subir tu límite a escondidas y llevarse todo el mismo día. Endurecerlas, en cambio, es al toque.",
  },
  {
    q: "¿Es plata real?",
    a: "No. Es un prototipo en devnet, la red de prueba de Solana, con USDC de prueba. El programa no tiene auditoría: no lo uses con plata real.",
  },
  {
    q: "¿Qué es la billetera de práctica?",
    a: "Una cuenta temporal guardada solo en este navegador, para probar sin instalar nada. Si borras los datos del navegador, se pierde (y con ella, el baúl de práctica).",
  },
  {
    q: "¿Qué es la cuerda con nudos?",
    a: "Un guiño al quipu, el primer registro de cuentas andino. En una espera, el nudo avanza con el tiempo; al frenar, se cierra en verde lima.",
  },
];

export default function AyudaPage() {
  return (
    <>
      <TopBar width="narrow" title="Ayuda" back="/app/cuenta" />
      <main id="contenido" className="ma-content ma-content--narrow" tabIndex={-1}>
        <div className="ma-stack ma-stack--lg">
          <section className="ma-card ma-card--azul ma-stack on-dark" aria-labelledby="como-t">
            <h2 id="como-t" className="ma-h2">
              Cómo funciona, en 30 segundos
            </h2>
            <ol className="ma-stack">
              {PASOS.map((p, i) => (
                <li key={p.t} className="ma-row" style={{ alignItems: "flex-start" }}>
                  <span className="ma-avatar ma-avatar--sm" style={{ background: "var(--m-lima)", color: "var(--m-tinta)" }} aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>
                    <b>{p.t}.</b> <span style={{ color: "var(--m-txt-on-azul)" }}>{p.d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
          <section className="ma-stack ma-stack--sm" aria-labelledby="faq-t">
            <h2 id="faq-t" className="ma-h2">
              Preguntas
            </h2>
            {FAQ.map((f) => (
              <details key={f.q} className="ma-details" name="ayuda">
                <summary>{f.q}</summary>
                <div>{f.a}</div>
              </details>
            ))}
          </section>
          <p className="ma-small ma-muted">
            Código abierto. ¿Algo no se entiende? <Link className="ma-link" href="/">Vuelve a la página principal</Link>.
          </p>
        </div>
      </main>
    </>
  );
}
