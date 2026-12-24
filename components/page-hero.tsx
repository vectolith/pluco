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
    <section className="relative overflow-hidden border-b border-line text-center">
      <div className="grid-noise absolute inset-0 opacity-30" />
      <div className="wrap relative flex flex-col items-center py-12 sm:py-16">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="mt-4 max-w-[900px] text-balance text-[34px] leading-[1.05] sm:text-[48px]">{title}</h1>
        <p className="mt-4 max-w-[620px] text-[14px] leading-7 text-body">{body}</p>
      </div>
    </section>
  );
}
