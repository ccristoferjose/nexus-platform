/** Shown on pages whose content still awaits approval from NEXUS. */
export function DraftNotice({ children }: { children: string }) {
  return (
    <p role="note" className="rounded-md border border-muted bg-surface px-4 py-3 text-sm text-text">
      <strong className="font-semibold text-primary">Contenido en revisión. </strong>
      {children}
    </p>
  );
}
