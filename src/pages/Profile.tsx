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

      // Email dəyişdirilibsə Supabase Auth-da yenilə
      if (email.trim().toLowerCase() !== email) {
        // Email müqayisəsi aşağıda ayrıca aparılır.
      }

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;
      if (!user) throw new Error("İstifadəçi tapılmadı.");

      const newEmail = email.trim().toLowerCase();

      if (newEmail !== user.email) {
        const { error: emailError } =
          await supabase.auth.updateUser({
            email: newEmail,
          });

        if (emailError) throw emailError;
      }

      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: name.trim(),
        })
        .eq("id", userId);

      if (profileError) throw profileError;

      setName(name.trim());
      setEmail(newEmail);
      setIsEditing(false);

      alert(
        newEmail !== user.email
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
      <div className="min-h-screen flex items-center justify-center bg-[#F5EFE6]">
        <p className="text-[#4B3028] text-lg">
          Məlumatlar yüklənir...
        </p>
      </div>
    );
  }

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-8">

        {/* Profil məlumatları */}
        <div className="rounded-2xl bg-white p-8 shadow-lg">

          <div className="text-center mb-8">
            <div className="w-24 h-24 rounded-full bg-[#E8D8C5] flex items-center justify-center mx-auto mb-4 text-4xl">
              👤
            </div>

            <h1 className="text-3xl font-bold text-[#4B3028]">
              Profilim
            </h1>

            <p className="text-gray-500 mt-2">
              Şəxsi məlumatlarınız
            </p>
          </div>

          {error && (
            <p className="text-red-600 text-center mb-4">
              {error}
            </p>
          )}

          <div className="space-y-5">
            <div>
              <label className="block text-[#4B3028] mb-2">
                Ad və soyad
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!isEditing || saving}
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B] disabled:bg-gray-100"
              />
            </div>

            <div>
              <label className="block text-[#4B3028] mb-2">
                Email
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={!isEditing || saving}
                className="w-full border border-gray-300 rounded-lg p-3 outline-none focus:border-[#98765B] disabled:bg-gray-100"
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
            className="w-full bg-[#4B3028] text-white py-3 rounded-lg mt-7 hover:bg-[#654536] transition disabled:opacity-60"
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
              className="w-full bg-gray-100 text-gray-700 py-3 rounded-lg mt-3"
            >
              Ləğv et
            </button>
          )}

          <button
            onClick={handleLogout}
            className="w-full bg-red-100 text-red-700 py-3 rounded-lg mt-3"
          >
            Hesabdan çıxış
          </button>
        </div>

        {/* Sifariş tarixçəsi */}
        <div className="rounded-2xl bg-white p-8 shadow-lg">

          <h2 className="text-2xl font-bold text-[#4B3028] mb-6">
            Sifariş tarixçəm
          </h2>

          {orders.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              Hələlik sifarişiniz yoxdur.
            </p>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="border border-gray-200 rounded-xl p-5"
                >
                  <div className="flex flex-wrap justify-between gap-3 border-b pb-3">
                    <div>
                      <h3 className="font-bold text-[#4B3028]">
                        Sifariş #{order.id}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        {new Date(order.created_at).toLocaleDateString("az-AZ")}
                      </p>
                    </div>

                    <span className="bg-[#F1E4D4] text-[#4B3028] px-3 py-2 rounded-lg text-sm font-semibold">
                      {order.status}
                    </span>
                  </div>

                  <div className="py-4 space-y-2">
                    {order.order_items?.map((book) => (
                      <div
                        key={book.id}
                        className="flex justify-between gap-3 text-gray-600"
                      >
                        <span>
                          {book.book_title} × {book.quantity}
                        </span>

                        <span>
                          {book.unit_price * book.quantity} AZN
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-3 flex justify-between">
                    <span className="font-bold text-[#4B3028]">
                      Ümumi məbləğ
                    </span>

                    <span className="font-bold text-[#4B3028]">
                      {order.total} AZN
                    </span>
                  </div>

                  <div className="mt-3 text-sm text-gray-500 space-y-1">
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
          className="block text-center text-[#98765B] font-semibold hover:underline"
        >
          Ana səhifəyə qayıt
        </Link>

      </div>
    </div>
  );
}

export default Profile;