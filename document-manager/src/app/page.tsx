import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black text-white overflow-hidden relative">

      {/* Animated Gradient Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 via-purple-900/30 to-slate-900/40 blur-3xl opacity-60"></div>

      {/* Navbar */}
      <header className="relative z-10 flex justify-between items-center px-10 py-6">
        <h1 className="text-2xl font-bold tracking-wide text-indigo-400">
          DocManager
        </h1>

        <div className="flex gap-5">
          <Link
            href="/login"
            className="px-5 py-2 rounded-lg text-sm font-medium hover:text-indigo-400 transition"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="px-6 py-2 bg-indigo-600 rounded-xl hover:bg-indigo-700 transition shadow-lg"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 flex flex-col items-center justify-center text-center px-6 h-[75vh]">

        <h2 className="text-5xl md:text-6xl font-extrabold leading-tight mb-6">
          Organize Your
          <br />
          <span className="bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
            Documents Smarter
          </span>
        </h2>

        <p className="text-slate-400 max-w-xl text-lg mb-10">
          A seamless way to manage, review and track documents
          across your organization — all in one powerful dashboard.
        </p>

        <div className="flex gap-6">
          <Link
            href="/login"
            className="px-8 py-3 bg-indigo-600 rounded-2xl text-lg font-semibold hover:bg-indigo-700 transition shadow-xl"
          >
            Login
          </Link>

          <Link
            href="/register"
            className="px-8 py-3 border border-indigo-500 rounded-2xl text-lg font-semibold hover:bg-indigo-600 hover:text-white transition"
          >
            Create Account
          </Link>
        </div>
      </section>

      {/* Floating Decorative Elements */}
      <div className="absolute top-20 left-20 w-40 h-40 bg-indigo-500/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-20 w-52 h-52 bg-purple-500/20 rounded-full blur-3xl"></div>

    </div>
  );
}
