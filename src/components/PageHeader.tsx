export function PageHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className="gutter grid items-end gap-x-14 gap-y-6 pt-14 pb-12 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:pt-24 md:pb-16">
      <h1 className="font-display text-h1">{title}</h1>
      <p className="max-w-[38rem] text-lead">{children}</p>
    </header>
  );
}
