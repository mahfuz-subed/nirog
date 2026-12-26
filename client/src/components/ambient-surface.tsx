export function AmbientSurface() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-nirog-bg"
      aria-hidden="true"
    >
      <div className="absolute -left-32 -top-32 size-[38rem] rounded-full bg-nirog-primary/10 blur-[130px]" />
      <div className="absolute -bottom-40 -right-24 size-[36rem] rounded-full bg-nirog-lime/20 blur-[140px]" />
    </div>
  );
}
