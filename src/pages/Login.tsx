import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password: password,
        });

      if (error) {
        alert("Email və ya şifrə yanlışdır!");
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", data.user.id)
          .maybeSingle();

      if (profileError) {
        alert("Profil məlumatları alınarkən xəta baş verdi.");
        await supabase.auth.signOut();
        return;
      }

      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          id: data.user.id,
          name:
            profile?.full_name ||
            data.user.user_metadata?.full_name ||
            "",
          email: data.user.email,
          role: profile?.role || "user",
        })
      );

      alert("Giriş uğurla tamamlandı!");

      navigate("/");
    } catch {
      alert("Xəta baş verdi. Yenidən cəhd edin.");
    }
  }

  // Şifrə bərpa linkinin göndərilməsi
  async function handleForgotPassword() {
    const userEmail = email.trim().toLowerCase();

    if (!userEmail) {
      alert("Zəhmət olmasa əvvəlcə email ünvanınızı daxil edin.");
      return;
    }

    try {
      const { error } =
        await supabase.auth.resetPasswordForEmail(
          userEmail,
          {
            redirectTo: `${window.location.origin}/reset-password`,
          }
        );

      if (error) {
        alert("Email göndərilərkən xəta baş verdi: " + error.message);
        return;
      }

      alert(
        "Şifrə bərpa linki email ünvanınıza göndərildi. Emailinizi yoxlayın."
      );
    } catch {
      alert("Xəta baş verdi. Yenidən cəhd edin.");
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl sm:p-8">

        <Link to="/" className="text-2xl font-bold text-[#4B3028] sm:text-3xl">
          BookStore
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-[#4B3028] sm:mt-8 sm:text-3xl">
          Xoş gəlmisən!
        </h1>

        <p className="mt-2 text-sm text-gray-500 sm:text-base">
          Hesabına daxil olmaq üçün məlumatlarını yaz.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5 sm:mt-8">

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 sm:text-base">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              required
              className="w-full min-w-0 rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 sm:text-base">
              Şifrə
            </label>

            <div className="flex min-w-0 rounded-lg border border-gray-300 focus-within:border-[#98765B]">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrənizi daxil edin"
                required
                className="w-full min-w-0 rounded-lg px-4 py-3 text-sm outline-none sm:text-base"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="shrink-0 px-3 text-xs text-[#98765B] sm:px-4 sm:text-sm"
              >
                {showPassword ? "Gizlət" : "Göstər"}
              </button>
            </div>

            <div className="mt-2 text-right">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm font-semibold text-[#98765B] hover:underline"
              >
                Şifrəni unutmusunuz?
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#4B3028] py-3 text-sm font-semibold text-white transition hover:bg-[#2b1c17] sm:text-base"
          >
            Daxil ol
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-gray-600 sm:text-base">
          Hesabın yoxdur?{" "}
          <Link
            to="/register"
            className="font-bold text-[#98765B] hover:underline"
          >
            Qeydiyyatdan keç
          </Link>
        </p>

        <Link
          to="/"
          className="mt-6 block text-center text-sm text-gray-500 hover:text-[#4B3028]"
        >
          ← Ana səhifəyə qayıt
        </Link>

      </div>
    </div>
  );
}

export default Login;