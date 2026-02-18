import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-800 text-white px-4">
      <div className="text-center max-w-lg">
        <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
          <span className="text-blue-600 text-2xl font-bold">IVB</span>
        </div>
        <h1 className="text-4xl font-bold mb-3">IVB Simple Bank</h1>
        <p className="text-blue-100 text-lg mb-10">
          Send, receive, and manage your funds with ease. Fast, secure, and reliable.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/signup"
            className="bg-white text-blue-600 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="border border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    </main>
  );
}
