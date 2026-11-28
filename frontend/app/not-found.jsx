import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass mx-auto my-16 max-w-lg p-10 text-center">
      <span className="mx-auto mb-5 grid h-20 w-20 animate-float place-items-center rounded-3xl bg-white/10 text-3xl text-lime-200"><i className="fa-solid fa-wheat-awn-circle-exclamation" /></span>
      <h1 className="font-display text-5xl font-extrabold gradient-text">404</h1>
      <p className="mt-3 text-emerald-100/80">This field is empty – the page you wanted doesn&apos;t exist.</p>
      <Link href="/" className="btn mt-6"><i className="fa-solid fa-house" />Back to home</Link>
    </div>
  );
}
