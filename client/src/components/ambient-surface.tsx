export function AmbientSurface() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-nirog-dark"
      aria-hidden="true"
    >
      <div className="absolute -left-32 -top-32 size-[36rem] rounded-full bg-nirog-primary/25 blur-[120px]" />
      <div className="absolute -bottom-40 -right-24 size-[34rem] rounded-full bg-nirog-lime/15 blur-[130px]" />
    </div>
  );
}
