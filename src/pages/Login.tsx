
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
    <div
  className="relative flex min-h-screen flex-col bg-cover bg-center px-4 py-6 sm:px-6 sm:py-8"
  style={{
    backgroundImage:
      window.innerWidth < 768
        ? "url('https://i.pinimg.com/736x/ac/17/83/ac17839bfbd5f5cabbef78d4d4e399aa.jpg')"
        : "url('https://i.pinimg.com/736x/a1/f4/c7/a1f4c7aa744905e3f5a58d19a687ffb8.jpg')",
  }}
>
      {/* Arxa fon örtüyü */}
      <div className="absolute inset-0 bg-[#EAD9C4]/25" />

      {/* Üst menyu */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link
          to="/"
          className="flex items-center gap-2 text-[#4B3028]"
        >
          <span className="text-4xl">♧</span>
          <span className="font-serif text-2xl font-bold sm:text-3xl">
            BookStore
          </span>
        </Link>

        <div className="flex items-center gap-2 text-sm text-[#4B3028] sm:gap-4 sm:text-base">
          <span className="hidden sm:inline">
            Yeni oxucusunuz?
          </span>

          <Link
            to="/register"
            className="rounded-full border border-[#6B4937] px-4 py-2 font-semibold transition hover:bg-[#4B3028] hover:text-white sm:px-6"
          >
            Qeydiyyat →
          </Link>
        </div>
      </header>

      {/* Giriş forması */}
      <main className="relative z-10 flex flex-1 items-center justify-center py-8">
        <div className="w-full max-w-xl">

          {/* Başlıq */}
          <div className="mb-6 text-center">
            <div className="mb-3 font-serif text-5xl text-[#795D43]">
              ❦
            </div>

            <h1 className="font-serif text-3xl font-bold text-[#4B3028] sm:text-5xl">
              Xoş gəlmisən!
            </h1>

            <p className="mt-3 font-serif text-sm text-[#654936] sm:text-xl">
              Kitablarla dolu dünyana yenidən qayıt ♥
            </p>
          </div>

          {/* Forma kartı */}
          <div className="rounded-[28px] border border-[#D9C3A4] bg-[#FFF9ED]/90 p-5 shadow-2xl backdrop-blur-md sm:p-9">

            <form
              onSubmit={handleSubmit}
              className="space-y-5"
            >

              {/* Email */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  E-poçt ünvanı
                </label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@gmail.com"
                  required
                  className="w-full min-w-0 rounded-2xl border border-[#DCC6A8] bg-white/40 px-4 py-3.5 font-serif text-sm text-[#4B3028] outline-none transition placeholder:text-[#9B8066] focus:border-[#98765B] focus:bg-white/70 focus:ring-2 focus:ring-[#98765B]/15 sm:text-base"
                />
              </div>

              {/* Şifrə */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  Şifrə
                </label>

                <div className="flex min-w-0 rounded-2xl border border-[#DCC6A8] bg-white/40 transition focus-within:border-[#98765B] focus-within:ring-2 focus-within:ring-[#98765B]/15">

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Şifrənizi daxil edin"
                    required
                    className="w-full min-w-0 rounded-2xl bg-transparent px-4 py-3.5 font-serif text-sm text-[#4B3028] outline-none placeholder:text-[#9B8066] sm:text-base"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="shrink-0 px-4 font-serif text-xs text-[#98765B] transition hover:text-[#4B3028] sm:text-sm"
                  >
                    {showPassword ? "Gizlət" : "Göstər"}
                  </button>

                </div>

                {/* Şifrəni unutmusunuz */}
                <div className="mt-3 text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    className="font-serif text-sm font-semibold text-[#98765B] transition hover:text-[#4B3028] hover:underline"
                  >
                    Şifrəni unutmusunuz?
                  </button>
                </div>
              </div>

              {/* Giriş düyməsi */}
              <button
                type="submit"
                className="w-full rounded-full bg-[#4B3028] py-3.5 font-serif text-base font-semibold text-white shadow-md transition duration-300 hover:bg-[#654536] hover:shadow-lg sm:text-lg"
              >
                Daxil ol →
              </button>

            </form>

            {/* Dekorativ ayırıcı */}
            <div className="mt-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-[#DCC6A8]" />
              <span className="font-serif text-sm text-[#98765B]">
                ❦
              </span>
              <div className="h-px flex-1 bg-[#DCC6A8]" />
            </div>

            {/* Qeydiyyat keçidi */}
            <p className="mt-6 text-center font-serif text-sm text-[#654936] sm:text-base">
              Hesabın yoxdur?{" "}
              <Link
                to="/register"
                className="font-bold text-[#4B3028] underline underline-offset-4 transition hover:text-[#98765B]"
              >
                Qeydiyyatdan keç
              </Link>
            </p>

            {/* Ana səhifəyə qayıt */}
            <Link
              to="/"
              className="mt-5 block text-center font-serif text-sm text-[#98765B] transition hover:text-[#4B3028]"
            >
              ← Ana səhifəyə qayıt
            </Link>

          </div>

          <p className="mt-5 text-center font-serif text-sm text-[#654936]">
            Hər səhifədə yeni bir macəra ♥
          </p>

        </div>
      </main>
    </div>
  );
}

export default Login;
