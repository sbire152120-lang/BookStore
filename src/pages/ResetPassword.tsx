import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleResetPassword = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Şifrə ən azı 6 simvoldan ibarət olmalıdır.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Şifrələr eyni deyil.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password,
    });

    setLoading(false);

    if (error) {
      setMessage("Xəta: " + error.message);
      return;
    }

    setMessage("Şifrəniz uğurla yeniləndi!");

    setTimeout(() => {
      navigate("/login");
    }, 2000);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F5EFE6] px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-[#4B3028] text-center mb-3">
          Yeni şifrə təyin et
        </h1>

        <p className="text-gray-600 text-center mb-6">
          Hesabınız üçün yeni şifrə daxil edin.
        </p>

        <form onSubmit={handleResetPassword} className="space-y-5">
          <div>
            <label className="block text-[#4B3028] font-medium mb-2">
              Yeni şifrə
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Yeni şifrənizi daxil edin"
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
              required
            />
          </div>

          <div>
            <label className="block text-[#4B3028] font-medium mb-2">
              Şifrəni təkrar daxil edin
            </label>

            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Şifrənizi təkrar daxil edin"
              className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B]"
              required
            />
          </div>

          {message && (
            <p className="text-center text-sm text-[#4B3028]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#4B3028] text-white py-3 rounded-lg font-semibold hover:bg-[#654538] transition disabled:opacity-50"
          >
            {loading ? "Yenilənir..." : "Şifrəni yenilə"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ResetPassword;                                    