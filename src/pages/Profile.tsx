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
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4">
        <p className="text-lg text-[#4B3028] sm:text-xl">
          Məlumatlar yüklənir...
        </p>
      </div>
    );
  }

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8">

        {/* Profil məlumatları */}
        <div className="rounded-2xl bg-white p-5 shadow-lg sm:p-8">

          <div className="mb-6 text-center sm:mb-8">
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#E8D8C5] text-3xl sm:h-24 sm:w-24 sm:text-4xl">
              👤
            </div>

            <h1 className="text-2xl font-bold text-[#4B3028] sm:text-3xl">
              Profilim
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Şəxsi məlumatlarınız
            </p>
          </div>

          {error && (
            <p className="mb-4 text-center text-sm text-red-600 sm:text-base">
              {error}
            </p>
          )}

          <div className="space-y-4 sm:space-y-5">
            <div>
              <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                Ad və soyad
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing || saving}
                className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] disabled:bg-gray-100 sm:text-base"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing || saving}
                className="w-full min-w-0 rounded-lg border border-gray-300 p-3 text-sm outline-none focus:border-[#98765B] disabled:bg-gray-100 sm:text-base"
              />
            </div>
          </div>

          <button
            onClick={() => {
              if (isEditing) {
                handleSave();
              } else {
                setIsEditing(true);
              }
            }}
            disabled={saving}
            className="mt-6 w-full rounded-lg bg-[#4B3028] px-3 py-3 text-sm text-white transition hover:bg-[#654536] disabled:opacity-60 sm:mt-7 sm:text-base"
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
              className="mt-3 w-full rounded-lg bg-gray-100 px-3 py-3 text-sm text-gray-700 sm:text-base"
            >
              Ləğv et
            </button>
          )}

          <button
            onClick={handleLogout}
            className="mt-3 w-full rounded-lg bg-red-100 px-3 py-3 text-sm text-red-700 sm:text-base"
          >
            Hesabdan çıxış
          </button>
        </div>


                {/* Sifariş tarixçəsi */}
        <div className="rounded-2xl bg-white p-5 shadow-lg sm:p-8">

          <h2 className="mb-5 text-xl font-bold text-[#4B3028] sm:mb-6 sm:text-2xl">
            Sifariş tarixçəm
          </h2>

          {orders.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500 sm:py-8 sm:text-base">
              Hələlik sifarişiniz yoxdur.
            </p>
          ) : (
            <div className="space-y-4 sm:space-y-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-gray-200 p-4 sm:p-5"
                >
                  <div className="flex flex-col justify-between gap-3 border-b pb-3 sm:flex-row sm:flex-wrap sm:items-center">
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#4B3028]">
                        Sifariş #{order.id}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {new Date(order.created_at).toLocaleDateString("az-AZ")}
                      </p>
                    </div>

                    <span className="w-fit rounded-lg bg-[#F1E4D4] px-3 py-2 text-sm font-semibold text-[#4B3028]">
                      {order.status}
                    </span>
                  </div>

                  <div className="space-y-3 py-4">
                    {order.order_items?.map((book) => (
                      <div
                        key={book.id}
                        className="flex flex-col justify-between gap-1 text-sm text-gray-600 sm:flex-row sm:gap-3 sm:text-base"
                      >
                        <span>
                          {book.book_title} × {book.quantity}
                        </span>

                        <span className="font-medium sm:text-right">
                          {book.unit_price * book.quantity} AZN
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-col justify-between gap-2 border-t pt-3 sm:flex-row sm:items-center">
                    <span className="font-bold text-[#4B3028]">
                      Ümumi məbləğ
                    </span>

                    <span className="font-bold text-[#4B3028]">
                      {order.total} AZN
                    </span>
                  </div>

                  <div className="mt-3 space-y-1 text-sm text-gray-500">
                    <p>Telefon: {order.phone}</p>
                    <p>Ünvan: {order.address}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <Link
          to="/"
          className="block text-center text-sm font-semibold text-[#98765B] hover:underline sm:text-base"
        >
          Ana səhifəyə qayıt
        </Link>

      </div>
    </div>
  );
}

export default Profile;