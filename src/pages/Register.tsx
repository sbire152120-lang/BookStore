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
    <div className="min-h-screen bg-[#F5EFE6] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-8">

        <h1 className="text-3xl font-bold text-center text-[#4B3028] mb-2">
          Qeydiyyat
        </h1>

        <p className="text-center text-gray-500 mb-8">
          Yeni hesab yaradın
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">

          <div>
            <label className="block text-[#4B3028] mb-2">
              Ad və soyad
            </label>
            <input
              type="text"
              placeholder="Adınızı daxil edin"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
            />
          </div>

          <div>
            <label className="block text-[#4B3028] mb-2">
              Email
            </label>
            <input
              type="email"
              placeholder="Email ünvanınızı daxil edin"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
            />
          </div>

          <div>
            <label className="block text-[#4B3028] mb-2">
              Şifrə
            </label>
            <input
              type="password"
              placeholder="Şifrənizi daxil edin"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
            />
          </div>

          <div>
            <label className="block text-[#4B3028] mb-2">
              Şifrəni təsdiqlə
            </label>
            <input
              type="password"
              placeholder="Şifrənizi təkrar daxil edin"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#4B3028] text-white py-3 rounded-lg hover:bg-[#654536] transition"
          >
            Qeydiyyatdan keç
          </button>

        </form>

        <p className="text-center text-gray-600 mt-6">
          Artıq hesabınız var?{" "}
          <Link
            to="/login"
            className="text-[#98765B] font-semibold hover:underline"
          >
            Daxil ol
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Register;