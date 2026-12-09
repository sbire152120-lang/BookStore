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

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5EFE6] p-6">
        <div className="rounded-2xl bg-white p-10 text-center shadow-md">
          <h1 className="mb-4 text-3xl font-bold text-[#4B3028]">
            Sifarişiniz qəbul edildi!
          </h1>
          <p className="text-gray-600">
            Bizi seçdiyiniz üçün təşəkkür edirik.
          </p>
          <button
            onClick={() => navigate("/books")}
            className="mt-6 rounded-lg bg-[#4B3028] px-6 py-3 font-bold text-white"
          >
            Kitablara qayıt
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-6 py-16 md:px-12">
      <div className="mx-auto max-w-3xl">

        <h1 className="mb-10 text-4xl font-bold text-[#4B3028]">
          Sifarişi tamamla
        </h1>

        {cart.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            Səbətiniz boşdur.
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-white p-8 shadow-md"
          >
            <h2 className="mb-6 text-2xl font-bold text-[#4B3028]">
              Çatdırılma məlumatları
            </h2>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-2 block font-medium">Ad</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 outline-none focus:border-[#4B3028]"
                  placeholder="Adınız"
                />
              </div>

              <div>
                <label className="mb-2 block font-medium">Soyad</label>
                <input
                  type="text"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 outline-none focus:border-[#4B3028]"
                  placeholder="Soyadınız"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-medium">Telefon</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full rounded-lg border p-3 outline-none focus:border-[#4B3028]"
                  placeholder="050 000 00 00"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-2 block font-medium">
                  Çatdırılma ünvanı
                </label>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  rows={4}
                  className="w-full rounded-lg border p-3 outline-none focus:border-[#4B3028]"
                  placeholder="Ünvanınızı daxil edin"
                />
              </div>

            </div>

            <div className="mt-8 border-t pt-6">
              <h2 className="mb-4 text-xl font-bold text-[#4B3028]">
                Sifarişin xülasəsi
              </h2>

              {cart.map((book) => (
                <div
                  key={book.id}
                  className="mb-3 flex justify-between gap-4 text-gray-600"
                >
                  <span>
                    {book.title} × {book.quantity}
                  </span>
                  <span>
                    {book.price * book.quantity} AZN
                  </span>
                </div>
              ))}

              <div className="mt-5 flex justify-between border-t pt-5">
                <span className="text-xl font-bold text-[#4B3028]">
                  Ümumi məbləğ:
                </span>
                <span className="text-2xl font-bold text-[#4B3028]">
                  {total} AZN
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-8 w-full rounded-lg bg-[#4B3028] py-4 font-bold text-white transition hover:bg-[#654438] disabled:opacity-50"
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