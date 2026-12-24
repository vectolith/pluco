export function ArtworkUnavailable({ label }: { label: string }) {
  return (
    <div
      role="img"
      aria-label={`Artwork preview unavailable for ${label}`}
      className="grid h-full w-full place-items-center bg-gradient-to-br from-surface-2 via-ink to-surface-2 px-4 text-center"
    >
      <div>
        <p className="text-[10px] uppercase tracking-[.24em] text-faint">Original media</p>
        <p className="mt-2 text-[12px] text-body">Artwork preview unavailable</p>
      </div>
    </div>
  );
}
