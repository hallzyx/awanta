/** Section heading: a label, a short title, and up to two lines of support. */
export function SectionHead({
  id,
  eyebrow,
  title,
  lead,
  tone = "on-nube",
  align = "start",
}: {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  tone?: "on-nube" | "on-azul" | "on-tinta";
  align?: "start" | "center";
}) {
  return (
    <div className={`m-head m-head--${align}`} data-reveal>
      <p className={`m-eyebrow m-eyebrow--${tone}`}>{eyebrow}</p>
      <h2 id={id} className="m-h2">
        {title}
      </h2>
      {lead && <p className={`m-lead m-lead--${tone}`}>{lead}</p>}
    </div>
  );
}
