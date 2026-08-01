export function PaperBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[var(--bg)]" />
      <div className="absolute inset-0 opacity-[0.4] [background-image:linear-gradient(rgba(10,10,10,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(10,10,10,0.035)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_72%)]" />
      <div className="absolute -left-32 top-0 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.08),transparent_68%)] blur-3xl" />
      <div className="absolute -right-24 top-[40%] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.05),transparent_70%)] blur-3xl" />
      <div className="noise-overlay absolute inset-0" />
    </div>
  );
}
