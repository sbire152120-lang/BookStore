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

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">

        <Link to="/" className="text-3xl font-bold text-[#4B3028]">
          BookStore
        </Link>

        <h1 className="mt-8 text-3xl font-bold text-[#4B3028]">
          Xoş gəlmisən!
        </h1>

        <p className="mt-2 text-gray-500">
          Hesabına daxil olmaq üçün məlumatlarını yaz.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Email
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@gmail.com"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#98765B]"
            />
          </div>

          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Şifrə
            </label>

            <div className="flex rounded-lg border border-gray-300 focus-within:border-[#98765B]">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Şifrənizi daxil edin"
                required
                className="w-full rounded-lg px-4 py-3 outline-none"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="px-4 text-sm text-[#98765B]"
              >
                {showPassword ? "Gizlət" : "Göstər"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#4B3028] py-3 font-semibold text-white transition hover:bg-[#2b1c17]"
          >
            Daxil ol
          </button>

        </form>

        <p className="mt-6 text-center text-gray-600">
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