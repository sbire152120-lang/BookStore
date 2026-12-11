
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

type CartBook = {
  id: string;
  title: string;
  author: string;
  category: string;
  price: number;
  image: string;
  description: string;
  quantity: number;
};

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState<CartBook[]>(() => {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  });

  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const total = cart.reduce(
    (sum, book) => sum + book.price * book.quantity,
    0
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    if (cart.length === 0) {
      alert("Səbətiniz boşdur!");
      return;
    }

    setLoading(true);

    try {
      // İstifadəçinin Supabase hesabını yoxlayırıq
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        alert("Sifariş vermək üçün əvvəlcə hesabınıza daxil olun!");
        navigate("/login");
        return;
      }

      // Sifarişi orders cədvəlinə əlavə edirik
      const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          customer_name: `${name.trim()} ${surname.trim()}`,
          phone: phone.trim(),
          address: address.trim(),
          total: total,
          status: "pending",
        })
        .select("id")
        .single();

      if (orderError) throw orderError;

      // Sifarişdəki kitabları order_items cədvəlinə əlavə edirik
      const orderItems = cart.map((book) => {
        const isExternalBook = book.id.startsWith("external-");

        return {
          order_id: order.id,

          // Xarici kitabın Supabase books cədvəlində ID-si yoxdur
          book_id: isExternalBook ? null : book.id,

          // Open Library kitabının orijinal ID-si
          external_book_key: isExternalBook
            ? book.id.replace("external-", "")
            : null,

          book_title: book.title,
          quantity: book.quantity,
          unit_price: book.price,
        };
      });

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // Sifariş uğurlu olduqda səbəti təmizləyirik
      localStorage.setItem("cart", "[]");

      setCart([]);
      setSuccess(true);

    } catch (error) {
      console.error("Sifariş xətası:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Sifariş zamanı xəta baş verdi!"
      );
    } finally {
      setLoading(false);
    }
  }

  // Sifariş uğurlu olduqda
  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl bg-white p-6 text-center shadow-md sm:p-10">

          <h1 className="mb-4 text-2xl font-bold text-[#4B3028] sm:text-3xl">
            Sifarişiniz qəbul edildi!
          </h1>

          <p className="text-sm text-gray-600 sm:text-base">
            Bizi seçdiyiniz üçün təşəkkür edirik.
          </p>

          <button
            onClick={() => navigate("/books")}
            className="mt-6 w-full rounded-lg bg-[#4B3028] px-6 py-3 font-bold text-white transition hover:bg-[#654438] sm:w-auto"
          >
            Kitablara qayıt
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-8 sm:px-6 sm:py-12 lg:px-12 lg:py-16">

      <div className="mx-auto max-w-3xl">

        <h1 className="mb-6 text-2xl font-bold text-[#4B3028] sm:mb-10 sm:text-3xl lg:text-4xl">
          Sifarişi tamamla
        </h1>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-white p-6 text-center text-sm text-gray-600 shadow-md sm:p-8 sm:text-base">
            Səbətiniz boşdur.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white p-4 shadow-md sm:p-6 lg:p-8"
          >

            <h2 className="mb-6 text-xl font-bold text-[#4B3028] sm:text-2xl">
              Çatdırılma məlumatları
            </h2>

            {/* Form sahələri */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

              <div>
                <label className="mb-2 block text-sm font-medium sm:text-base">
                  Ad
                </label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-[#4B3028] sm:text-base"
                  placeholder="Adınız"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium sm:text-base">
                  Soyad
                </label>

                <input
                  type="text"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-[#4B3028] sm:text-base"
                  placeholder="Soyadınız"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium sm:text-base">
                  Telefon
                </label>

                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-[#4B3028] sm:text-base"
                  placeholder="050 000 00 00"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-2 block text-sm font-medium sm:text-base">
                  Çatdırılma ünvanı
                </label>

                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  rows={4}
                  className="w-full rounded-lg border p-3 text-sm outline-none focus:border-[#4B3028] sm:text-base"
                  placeholder="Ünvanınızı daxil edin"
                />
              </div>

            </div>

            {/* Sifarişin xülasəsi */}
            <div className="mt-8 border-t pt-6">

              <h2 className="mb-4 text-lg font-bold text-[#4B3028] sm:text-xl">
                Sifarişin xülasəsi
              </h2>

              {cart.map((book) => (
                <div
                  key={book.id}
                  className="mb-3 flex items-start justify-between gap-3 text-sm text-gray-600 sm:gap-4 sm:text-base"
                >
                  <span className="min-w-0 flex-1">
                    {book.title} × {book.quantity}
                  </span>

                  <span className="shrink-0 font-medium">
                    {book.price * book.quantity} AZN
                  </span>
                </div>
              ))}

              {/* Ümumi məbləğ */}
              <div className="mt-5 flex flex-col gap-2 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">

                <span className="text-lg font-bold text-[#4B3028] sm:text-xl">
                  Ümumi məbləğ:
                </span>

                <span className="text-2xl font-bold text-[#4B3028]">
                  {total} AZN
                </span>

              </div>

            </div>

            {/* Sifarişi təsdiqlə */}
            <button
              type="submit"
              disabled={loading}
              className="mt-8 w-full rounded-lg bg-[#4B3028] py-3 text-sm font-bold text-white transition hover:bg-[#654438] disabled:opacity-50 sm:py-4 sm:text-base"
            >
              {loading ? "Sifariş göndərilir..." : "Sifarişi təsdiqlə"}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}

export default Checkout;
