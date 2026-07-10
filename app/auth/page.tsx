"use client";
import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSignUp() {
    setLoading(true);
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Email dan password harus diisi");
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    
    if (error) {
      if (error.message.includes("already registered")) {
        setError("Email sudah terdaftar. Silakan login.");
      } else if (error.message.includes("Invalid email")) {
        setError("Format email tidak valid");
      } else {
        setError("Gagal mendaftar: " + error.message);
      }
    } else {
      setSuccess("Berhasil! Cek email kamu untuk konfirmasi.");
      setEmail("");
      setPassword("");
    }
  }

  async function handleSignIn() {
    setLoading(true);
    setError("");
    setSuccess("");

    if (!email || !password) {
      setError("Email dan password harus diisi");
      setLoading(false);
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    
    if (error) {
      if (error.message.includes("Invalid login credentials") || error.message.includes("Invalid")) {
        setError("Email atau password salah");
      } else if (error.message.includes("Email not confirmed")) {
        setError("Email belum dikonfirmasi. Cek inbox kamu.");
      } else {
        setError("Gagal login: " + error.message);
      }
    } else {
      window.location.href = "/";
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 dark:from-gray-900 dark:via-purple-900 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-yellow-400 border-4 border-gray-900 mb-6 pixel-shadow-lg">
            <svg className="w-10 h-10 text-gray-900" fill="currentColor" viewBox="0 0 24 24">
              <path d="M9 2L7 4H3v4l2 2-2 2v4h4l2 2 2-2h4v-4l2-2-2-2V6h-4L9 2z"/>
              <rect x="10" y="10" width="4" height="4"/>
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3 uppercase" style={{ textShadow: '3px 3px 0 rgba(0,0,0,0.1)' }}>
            Task Master
          </h1>
          <p className="text-gray-700 dark:text-gray-300 font-medium">
            Kelola tugasmu dengan mudah
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white dark:bg-gray-800 border-4 border-gray-900 dark:border-gray-700 pixel-shadow-lg">
          {/* Toggle Login/Register */}
          <div className="flex border-b-4 border-gray-900 dark:border-gray-700">
            <button
              onClick={() => {
                setIsLogin(true);
                setError("");
                setSuccess("");
              }}
              className={`flex-1 py-4 font-bold uppercase transition-all ${
                isLogin
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                  : "bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
              } ${!isLogin ? "border-r-4 border-gray-900 dark:border-gray-700" : ""}`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setError("");
                setSuccess("");
              }}
              className={`flex-1 py-4 font-bold uppercase transition-all ${
                !isLogin
                  ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
                  : "bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800"
              }`}
            >
              Register
            </button>
          </div>

          <div className="p-8">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/30 border-3 border-red-500 pixel-shadow">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-red-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-red-700 dark:text-red-300">{error}</p>
                  </div>
                  <button onClick={() => setError("")} className="text-red-500 hover:text-red-700 font-bold">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="mb-6 p-4 bg-green-100 dark:bg-green-900/30 border-3 border-green-500 pixel-shadow">
                <div className="flex items-start gap-3">
                  <svg className="w-6 h-6 text-green-500 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-green-700 dark:text-green-300">{success}</p>
                  </div>
                  <button onClick={() => setSuccess("")} className="text-green-500 hover:text-green-700 font-bold">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Form */}
            <div className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                  <svg className="inline-block w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                  </svg>
                  Email
                </label>
                <input
                  type="email"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border-4 border-gray-900 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 font-medium focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2 uppercase tracking-wide">
                  <svg className="inline-block w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z"/>
                  </svg>
                  Password
                </label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && (isLogin ? handleSignIn() : handleSignUp())}
                  className="w-full px-4 py-3 border-4 border-gray-900 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 font-medium focus:outline-none focus:border-indigo-500"
                />
                {!isLogin && (
                  <p className="mt-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase">
                    Minimal 6 karakter
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                onClick={isLogin ? handleSignIn : handleSignUp}
                disabled={loading}
                className="w-full py-4 bg-gradient-to-r from-indigo-500 to-purple-600 border-4 border-gray-900 dark:border-gray-700 text-white font-bold uppercase hover:from-indigo-600 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed pixel-btn"
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-3">
                    <div className="w-6 h-6 border-3 border-white border-t-transparent animate-spin" style={{ animationDuration: '0.8s', animationTimingFunction: 'steps(8)' }}></div>
                    <span>Loading...</span>
                  </div>
                ) : (
                  <span>{isLogin ? "Masuk" : "Daftar"}</span>
                )}
              </button>
            </div>

            {/* Info Text */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                {isLogin ? (
                  <>
                    Belum punya akun?{" "}
                    <button
                      onClick={() => {
                        setIsLogin(false);
                        setError("");
                        setSuccess("");
                      }}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Daftar sekarang
                    </button>
                  </>
                ) : (
                  <>
                    Sudah punya akun?{" "}
                    <button
                      onClick={() => {
                        setIsLogin(true);
                        setError("");
                        setSuccess("");
                      }}
                      className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                    >
                      Login di sini
                    </button>
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
            Dibuat dengan
            <svg className="inline-block w-4 h-4 mx-1 text-red-500" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
            </svg>
            menggunakan Next.js & Supabase
          </p>
        </div>
      </div>
    </div>
  );
}
