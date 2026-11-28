import Link from "next/link";

export default function Footer() {
  return (
    <footer className="wrap pb-8 pt-16">
      <div className="glass grid gap-8 p-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 font-display text-xl font-extrabold">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-lime-300 text-emerald-950"><i className="fa-solid fa-tractor" /></span>
            Agri<span className="gradient-text">Rent</span>
          </div>
          <p className="mt-4 max-w-sm text-sm text-emerald-100/70">
            Rent tractors, harvesters, rotavators and more from farmers near you. Clear daily prices, secure online payment and a booking calendar that prevents double bookings.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-lime-200">Explore</h4>
          <ul className="space-y-2 text-sm text-emerald-100/80">
            <li><Link className="hover:text-white" href="/equipment">All equipment</Link></li>
            <li><Link className="hover:text-white" href="/about">About &amp; FAQ</Link></li>
            <li><Link className="hover:text-white" href="/contact">Contact</Link></li>
            <li><Link className="hover:text-white" href="/register">Create account</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-lime-200">Account</h4>
          <ul className="space-y-2 text-sm text-emerald-100/80">
            <li><Link className="hover:text-white" href="/login">Sign in</Link></li>
            <li><Link className="hover:text-white" href="/bookings">My bookings</Link></li>
            <li><Link className="hover:text-white" href="/profile">Profile</Link></li>
            <li><Link className="hover:text-white" href="/notifications">Notifications</Link></li>
          </ul>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-emerald-100/50">
        © {new Date().getFullYear()} AgriRent · Photos by <a className="underline" href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a> · Icons by <a className="underline" href="https://fontawesome.com" target="_blank" rel="noreferrer">Font Awesome</a>
      </p>
    </footer>
  );
}
