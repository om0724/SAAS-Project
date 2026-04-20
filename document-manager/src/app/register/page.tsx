"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("USER");

  const handleRegister = async () => {
    if (!name || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role }),
    });

    const data = await res.json();

    if (res.ok) {
      router.push("/login");
    } else {
      alert(data.error);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        {/* Left Form */}
        <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
          <div className="mx-auto w-full max-w-sm">
            <div className="mb-12">
              <div className="flex gap-6 text-sm font-medium border-b border-[#e5e8ff] pb-4">
                <Link href="/login" className="text-[#7c83a3] hover:text-[#111827] transition">Sign in</Link>
                <span className="text-[#111827] border-b-2 border-[#534AB7] pb-2 -mb-4">Register</span>
              </div>
            </div>

            <h2 className="text-3xl font-bold text-[#111827] mb-2">Create account</h2>
            <p className="text-sm text-[#56657a] mb-8">Register with the role that fits your workflow.</p>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#4f5f7f] mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm text-[#111827] placeholder-[#a8a8a8] outline-none transition focus:border-[#534AB7] focus:ring-2 focus:ring-[#E7E1FF]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#4f5f7f] mb-2">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm text-[#111827] placeholder-[#a8a8a8] outline-none transition focus:border-[#534AB7] focus:ring-2 focus:ring-[#E7E1FF]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#4f5f7f] mb-2">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm text-[#111827] placeholder-[#a8a8a8] outline-none transition focus:border-[#534AB7] focus:ring-2 focus:ring-[#E7E1FF]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#4f5f7f] mb-2">Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#534AB7] focus:ring-2 focus:ring-[#E7E1FF]"
                >
                  <option value="USER">User (View only)</option>
                </select>
              </div>

              <button
                onClick={handleRegister}
                className="w-full rounded-lg bg-[#534AB7] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4237a5]"
              >
                Register
              </button>

              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e5e8ff]"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="bg-white px-2 text-[#7c83a3]">or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button type="button" className="flex items-center justify-center gap-2 rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm font-medium text-[#111827] transition hover:bg-[#eef2ff]">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.49.5.092.682-.217.682-.482 0-.237-.008-.868-.013-1.703-2.782.603-3.369-1.343-3.369-1.343-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.544 2.914 1.19.092-.926.35-1.557.636-1.914-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.647 0 0 .84-.27 2.75 1.025A9.578 9.578 0 0110 4.836c.85.004 1.705.114 2.504.336 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z"/>
                  </svg>
                  GitHub
                </button>
                <button type="button" className="flex items-center justify-center gap-2 rounded-lg border border-[#e5e8ff] bg-[#f8faff] px-4 py-3 text-sm font-medium text-[#111827] transition hover:bg-[#eef2ff]">
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </button>
              </div>
            </div>

            <div className="mt-8 text-center text-sm text-[#56657a]">
              Already have an account?{' '}
              <Link href="/login" className="font-semibold text-[#534AB7] hover:text-[#4237a5]">
                Sign in
              </Link>
            </div>
          </div>
        </div>

        {/* Right Dark Background */}
        <div className="hidden lg:block bg-gradient-to-b from-[#1f1847] to-[#2a2462]"></div>
      </div>
    </div>
  );
}
