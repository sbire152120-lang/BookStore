import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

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
    <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-8 sm:py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-lg sm:p-8">

        <h1 className="mb-2 text-center text-2xl font-bold text-[#4B3028] sm:text-3xl">
          Qeydiyyat
        </h1>

        <p className="mb-6 text-center text-sm text-gray-500 sm:mb-8 sm:text-base">
          Yeni hesab yaradın
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">

          <div>
            <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
              Ad və soyad
            </label>
            <input
              type="text"
              placeholder="Adınızı daxil edin"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
              Email
            </label>
            <input
              type="email"
              placeholder="Email ünvanınızı daxil edin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
              Şifrə
            </label>
            <input
              type="password"
              placeholder="Şifrənizi daxil edin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
              Şifrəni təsdiqlə
            </label>
            <input
              type="password"
              placeholder="Şifrənizi təkrar daxil edin"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#4B3028] py-3 text-sm text-white transition hover:bg-[#654536] sm:text-base"
          >
            Qeydiyyatdan keç
          </button>

        </form>

        <p className="mt-6 text-center text-sm text-gray-600 sm:text-base">
          Artıq hesabınız var?{" "}
          <Link
            to="/login"
            className="font-semibold text-[#98765B] hover:underline"
          >
            Daxil ol
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;