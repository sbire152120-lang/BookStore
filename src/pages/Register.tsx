
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Şifrələrin görünməsi üçün yeni state-lər
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Şifrələr uyğun gəlmir!");
      return;
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password: password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        alert("Qeydiyyat xətası: " + error.message);
        return;
      }

      if (data.user) {
        alert(
          data.session
            ? "Qeydiyyat uğurla tamamlandı!"
            : "Qeydiyyat tamamlandı! Email ünvanınıza təsdiq linki göndərildi. Emailinizi yoxlayın."
        );

        navigate("/login");
      }
    } catch {
      alert("Xəta baş verdi. Yenidən cəhd edin.");
    }
  };

  return (
    <div
      className="register-background relative flex min-h-screen flex-col bg-cover bg-center px-4 py-6 sm:px-6 sm:py-8"
      style={{
        backgroundImage: "url('https://i.pinimg.com/1200x/9c/ea/5a/9cea5a9785acb52e54e22f4d5511d6ee.jpg')",
      }}
    >
      <style>
        {`
          @media (max-width: 767px) {
            .register-background {
              background-image: url('https://i.pinimg.com/736x/5d/4d/be/5d4dbe9cd68f6621733bd166ab976002.jpg') !important;
            }
          }
        `}
      </style>

      {/* Arxa fonun üzərinə yumşaq örtük */}
      <div className="absolute inset-0 bg-[#eee1c9]/25" />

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
            Hesabınız var?
          </span>

          <Link
            to="/login"
            className="rounded-full border border-[#6B4937] px-4 py-2 font-semibold transition hover:bg-[#4B3028] hover:text-white sm:px-6"
          >
            Daxil ol →
          </Link>
        </div>
      </header>

      {/* Qeydiyyat forması */}
      <main className="relative z-10 flex flex-1 items-center justify-center py-8">
        <div className="w-full max-w-xl">

          {/* Dekorativ başlıq */}
          <div className="mb-6 text-center">
            <div className="mb-3 font-serif text-5xl text-[#795D43]">
              ❦
            </div>

            <h1 className="font-serif text-3xl font-bold text-[#4B3028] sm:text-5xl">
              Qeydiyyatdan keçin
            </h1>

            <p className="mt-3 font-serif text-sm text-[#654936] sm:text-xl">
              Kitablarla dolu dünyaya ilk addımınızı atın ♥
            </p>
          </div>

          {/* Forma kartı */}
          <div className="rounded-[28px] border border-[#D9C3A4] bg-[#FFF9ED]/90 p-5 shadow-2xl backdrop-blur-md sm:p-9">

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

              {/* Ad və soyad */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  Ad və soyad
                </label>

                <input
                  type="text"
                  placeholder="Adınızı daxil edin"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-[#DCC6A8] bg-white/40 px-4 py-3.5 font-serif text-sm text-[#4B3028] outline-none transition placeholder:text-[#9B8066] focus:border-[#98765B] focus:bg-white/70 focus:ring-2 focus:ring-[#98765B]/15 sm:text-base"
                />
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  E-poçt ünvanı
                </label>

                <input
                  type="email"
                  placeholder="Email ünvanınızı daxil edin"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-2xl border border-[#DCC6A8] bg-white/40 px-4 py-3.5 font-serif text-sm text-[#4B3028] outline-none transition placeholder:text-[#9B8066] focus:border-[#98765B] focus:bg-white/70 focus:ring-2 focus:ring-[#98765B]/15 sm:text-base"
                />
              </div>

              {/* Şifrə */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  Şifrə
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Şifrənizi daxil edin"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full rounded-2xl border border-[#DCC6A8] bg-white/40 px-4 py-3.5 pr-12 font-serif text-sm text-[#4B3028] outline-none transition placeholder:text-[#9B8066] focus:border-[#98765B] focus:bg-white/70 focus:ring-2 focus:ring-[#98765B]/15 sm:text-base"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Şifrəni gizlət" : "Şifrəni göstər"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#795D43] transition hover:text-[#4B3028]"
                  >
                    {showPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.2 2.3-2.2 3.2" />
                        <path d="M6.2 6.2C3.9 7.5 2.4 9.5 2 12c1 3 5 7 10 7 1 0 2-.2 2.9-.5" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Şifrə təsdiqi */}
              <div>
                <label className="mb-2 block font-serif text-sm text-[#795D43] sm:text-base">
                  Şifrəni təkrar daxil edin
                </label>

                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Şifrənizi yenidən daxil edin"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full rounded-2xl border border-[#DCC6A8] bg-white/40 px-4 py-3.5 pr-12 font-serif text-sm text-[#4B3028] outline-none transition placeholder:text-[#9B8066] focus:border-[#98765B] focus:bg-white/70 focus:ring-2 focus:ring-[#98765B]/15 sm:text-base"
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={showConfirmPassword ? "Təsdiq şifrəsini gizlət" : "Təsdiq şifrəsini göstər"}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#795D43] transition hover:text-[#4B3028]"
                  >
                    {showConfirmPassword ? (
                      <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                        <path d="M9.9 5.2A10.8 10.8 0 0112 5c5 0 9 4 10 7-0.4 1.2-1.2 2.3-2.2 3.2" />
                        <path d="M6.2 6.2C3.9 7.5 2.4 9.5 2 12c1 3 5 7 10 7 1 0 2-.2 2.9-.5" />
                      </svg>
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              {/* Qeydiyyat düyməsi */}
              <button
                type="submit"
                className="mt-2 w-full rounded-full bg-[#4B3028] py-3.5 font-serif text-base font-semibold text-white shadow-md transition duration-300 hover:bg-[#654536] hover:shadow-lg sm:text-lg"
              >
                Qeydiyyatdan keç →
              </button>

            </form>

            {/* Aşağı hissə */}
            <div className="mt-6 text-center">
              <div className="mb-4 flex items-center gap-3">
                <div className="h-px flex-1 bg-[#DCC6A8]" />
                <span className="font-serif text-sm text-[#98765B]">
                  ❦
                </span>
                <div className="h-px flex-1 bg-[#DCC6A8]" />
              </div>

              <p className="font-serif text-sm text-[#654936] sm:text-base">
                Artıq hesabınız var?{" "}
                <Link
                  to="/login"
                  className="font-bold text-[#4B3028] underline underline-offset-4 transition hover:text-[#98765B]"
                >
                  Daxil olun
                </Link>
              </p>
            </div>

          </div>

          <p className="mt-5 text-center font-serif text-sm text-[#654936]">
            Hər kitab yeni bir dünyadır ♥
          </p>

        </div>
      </main>
    </div>
  );
}

export default Register;
