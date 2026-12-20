import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

type OrderBook = {
  id: string;
  book_id: string;
  book_title: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: string | number;
  user_id: string;
  customer_name: string;
  phone: string;
  address: string;
  total: number;
  status: string;
  created_at: string;
  order_items: OrderBook[];
};

function Profile() {
  const navigate = useNavigate();

  const [userId, setUserId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [isEditing, setIsEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // İstifadəçi və sifariş məlumatlarını Supabase-dən gətir
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError("");

        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          navigate("/login", { replace: true });
          return;
        }

        setUserId(user.id);
        setEmail(user.email || "");

        // Profil məlumatları
        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select("id, full_name, role")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        setName(profile.full_name || "");

        // İstifadəçinin öz sifarişləri
        const { data: ordersData, error: ordersError } =
  await supabase
    .from("orders")
    .select("*, order_items(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

if (ordersError) throw ordersError;

setOrders((ordersData || []) as Order[]);

console.log("Hazırkı istifadəçi ID:", user.id);
console.log("Supabase sifarişləri:", ordersData);
console.log("Sifariş xətası:", ordersError);

if (ordersError) throw ordersError;

setOrders(
  (ordersData || []).map((order) => ({
    ...order,
    order_items: [],
  })) as Order[]
);

        if (ordersError) throw ordersError;

        setOrders((ordersData || []) as Order[]);
      } catch (err) {
        console.error("Profil yüklənərkən xəta:", err);
        setError("Məlumatları yükləmək mümkün olmadı.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

   // Profil məlumatlarını yenilə
  async function handleSave() {
  if (!name.trim() || !email.trim()) {
    alert("Bütün xanaları doldurun!");
    return;
  }

  try {
    setSaving(true);
    setError("");

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("İstifadəçi tapılmadı.");

    const newEmail = email.trim().toLowerCase();
    const newName = name.trim();

    // Ad və soyadı Supabase verilənlər bazasında yenilə
    const { data: updatedProfile, error: profileError } =
      await supabase
        .from("profiles")
        .update({ full_name: newName })
        .eq("id", user.id)
        .select("id, full_name")
        .single();

    if (profileError) throw profileError;

    if (!updatedProfile) {
      throw new Error("Profil məlumatları yenilənmədi.");
    }

    // Email dəyişdirilibsə Auth sistemində yenilə
    if (newEmail !== user.email?.toLowerCase()) {
      const { error: emailError } =
        await supabase.auth.updateUser({
          email: newEmail,
        });

      if (emailError) throw emailError;
    }

    // Yenilənmiş məlumatları ekranda göstər
    setName(updatedProfile.full_name);
    setEmail(newEmail);
    setIsEditing(false);

    alert(
      newEmail !== user.email?.toLowerCase()
        ? "Ad yeniləndi. Email dəyişikliyini tamamlamaq üçün təsdiq məktubunu yoxlayın."
        : "Məlumatlar uğurla yeniləndi!"
    );
  } catch (err) {
    console.error("Profil yenilənərkən xəta:", err);

    alert(
      err instanceof Error
        ? err.message
        : "Məlumatları yeniləmək mümkün olmadı."
    );
  } finally {
    setSaving(false);
  }
}

  // Hesabdan çıxış
  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Çıxış zamanı xəta baş verdi.");
      return;
    }

    navigate("/login", { replace: true });
  }

  
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF5EC] px-4">
        <p className="text-lg font-medium text-[#654936]">
          Məlumatlar yüklənir...
        </p>
      </div>
    );
  }

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-[#FAF5EC] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-6xl space-y-8">

        {/* Səhifə başlığı */}
        <div className="text-center">
          <p className="mb-2 text-sm font-medium tracking-[0.25em] text-[#98765B]">
            BOOKSTORE
          </p>
          <h1 className="text-3xl font-bold text-[#654936] sm:text-4xl">
            Şəxsi kabinetim
          </h1>
          <p className="mt-2 text-sm text-[#98765B] sm:text-base">
            Hesab məlumatlarınızı buradan idarə edə bilərsiniz.
          </p>
        </div>

        {/* Profil bölməsi */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_1fr]">

          {/* Sol profil kartı */}
          <div className="rounded-3xl border border-[#E4D2BC] bg-[#F0E5D5] p-7 text-center shadow-sm">
            <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#FAF5EC] bg-[#DCC5AA] text-5xl shadow-sm">
              👤
            </div>

            <h2 className="break-words text-xl font-bold text-[#654936]">
              {name || "İstifadəçi"}
            </h2>

            <p className="mt-2 break-all text-sm text-[#98765B]">
              {email}
            </p>

            <div className="mt-6 border-t border-[#DCC5AA] pt-5">
              <p className="text-sm text-[#98765B]">
                Sifarişlərimin sayı
              </p>
              <p className="mt-1 text-3xl font-bold text-[#654936]">
                {orders.length}
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="mt-6 w-full rounded-xl border border-[#C9AC8E] bg-[#FAF5EC] px-4 py-3 text-sm font-semibold text-[#805D43] transition hover:bg-[#E8D8C5]"
            >
              Hesabdan çıxış
            </button>
          </div>

          {/* Şəxsi məlumatlar */}
          <div className="rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-5 shadow-sm sm:p-8">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#654936] sm:text-2xl">
                  Şəxsi məlumatlar
                </h2>
                <p className="mt-1 text-sm text-[#A18A72]">
                  Profil məlumatlarınızı yeniləyin.
                </p>
              </div>

              <span className="rounded-full bg-[#F0E5D5] px-4 py-2 text-xs font-semibold text-[#805D43]">
                Profil
              </span>
            </div>

            {error && (
              <p className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </p>
            )}

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                  Ad və soyad
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isEditing || saving}
                  className="w-full rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                  Email ünvanı
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing || saving}
                  className="w-full rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 disabled:cursor-not-allowed disabled:opacity-70 sm:text-base"
                />
              </div>
            </div>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => {
                  if (isEditing) {
                    handleSave();
                  } else {
                    setIsEditing(true);
                  }
                }}
                disabled={saving}
                className="flex-1 rounded-xl bg-[#98765B] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#805D43] disabled:opacity-60 sm:text-base"
              >
                {saving
                  ? "Yadda saxlanılır..."
                  : isEditing
                    ? "Yadda saxla"
                    : "Məlumatları redaktə et"}
              </button>

              {isEditing && (
                <button
                  onClick={() => {
                    setIsEditing(false);
                    window.location.reload();
                  }}
                  className="rounded-xl border border-[#DCC5AA] bg-[#F0E5D5] px-5 py-3.5 text-sm font-semibold text-[#805D43] transition hover:bg-[#E8D8C5]"
                >
                  Ləğv et
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sifariş tarixçəsi */}
        <div className="rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-5 shadow-sm sm:p-8">
          <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[#654936] sm:text-2xl">
                Sifariş tarixçəm
              </h2>
              <p className="mt-1 text-sm text-[#A18A72]">
                Əvvəlki sifarişlərinizə nəzər salın.
              </p>
            </div>

            <span className="rounded-full bg-[#F0E5D5] px-4 py-2 text-sm font-semibold text-[#805D43]">
              {orders.length} sifariş
            </span>
          </div>

          {orders.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCC5AA] bg-[#FAF5EC] px-4 py-12 text-center">
              <div className="mb-3 text-4xl">📚</div>
              <p className="font-semibold text-[#654936]">
                Hələlik sifarişiniz yoxdur.
              </p>
              <p className="mt-2 text-sm text-[#A18A72]">
                Sevdiyiniz kitabları seçərək ilk sifarişinizi yaradın.
              </p>
              <Link
                to="/books"
                className="mt-5 inline-block rounded-xl bg-[#98765B] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#805D43]"
              >
                Kitablara bax
              </Link>
            </div>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-2xl border border-[#E4D2BC] bg-[#FAF5EC] p-4 transition hover:shadow-sm sm:p-6"
                >
                  <div className="flex flex-col justify-between gap-3 border-b border-[#E4D2BC] pb-4 sm:flex-row sm:items-center">
                    <div>
                      <h3 className="font-bold text-[#654936]">
                        Sifariş #{order.id}
                      </h3>
                      <p className="mt-1 text-sm text-[#A18A72]">
                        {new Date(order.created_at).toLocaleDateString("az-AZ")}
                      </p>
                    </div>

                    <span className="w-fit rounded-full bg-[#E8D8C5] px-4 py-2 text-xs font-semibold text-[#805D43]">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-3 py-5">
                    {order.order_items?.map((book) => (
                      <div
                        key={book.id}
                        className="flex flex-col justify-between gap-1 text-sm text-[#805D43] sm:flex-row sm:items-center sm:gap-3 sm:text-base"
                      >
                        <span>
                          {book.book_title} × {book.quantity}
                        </span>
                        <span className="font-semibold">
                          {book.unit_price * book.quantity} AZN
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-2 border-t border-[#E4D2BC] pt-4 sm:flex-row sm:items-center">
                    <span className="font-semibold text-[#654936]">
                      Ümumi məbləğ
                    </span>
                    <span className="text-lg font-bold text-[#805D43]">
                      {order.total} AZN
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 rounded-xl bg-[#F0E5D5] p-4 text-sm text-[#805D43]">
                    <p>
                      <span className="font-semibold">Telefon:</span> {order.phone}
                    </p>
                    <p className="break-words">
                      <span className="font-semibold">Ünvan:</span> {order.address}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ana səhifəyə qayıt */}
        <div className="pb-4 text-center">
          <Link
            to="/"
            className="inline-block text-sm font-semibold text-[#98765B] transition hover:text-[#654936] hover:underline sm:text-base"
          >
            ← Ana səhifəyə qayıt
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Profile;
