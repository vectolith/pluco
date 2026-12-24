export function PageHero({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string;
  title: string;
  body: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div className="grid-noise absolute inset-0 opacity-40" />
      <div className="wrap relative py-14 sm:py-20">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-5 max-w-[880px] text-[36px] leading-[1.05] sm:text-[52px]">{title}</h1>
        <p className="mt-5 max-w-[620px] text-[15px] leading-7 text-body">{body}</p>
      </div>
    </section>
  );
}
