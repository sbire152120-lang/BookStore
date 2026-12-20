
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

      const orderItems = cart.map((book) => {
        const isExternalBook = book.id.startsWith("external-");

        return {
          order_id: order.id,
          book_id: isExternalBook ? null : book.id,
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
      <div className="flex min-h-screen items-center justify-center bg-[#FAF5EC] px-4 py-10">
        <div className="w-full max-w-lg rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-7 text-center shadow-sm sm:p-12">

          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#E8D8C5] text-5xl">
            ✓
          </div>

          <p className="mb-3 text-xs font-semibold tracking-[0.25em] text-[#98765B]">
            BOOKSTORE
          </p>

          <h1 className="mb-4 text-2xl font-bold text-[#654936] sm:text-3xl">
            Sifarişiniz qəbul edildi!
          </h1>

          <p className="text-sm leading-7 text-[#98765B] sm:text-base">
            Bizi seçdiyiniz üçün təşəkkür edirik. Kitablarınızın sizə
            çatdırılmasını səbirsizliklə gözləyirik. ♥
          </p>

          <button
            onClick={() => navigate("/books")}
            className="mt-8 w-full rounded-xl bg-[#98765B] px-6 py-3.5 font-semibold text-white transition hover:bg-[#805D43] sm:w-auto"
          >
            Kitablara qayıt
          </button>

        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF5EC] px-4 py-8 sm:px-6 sm:py-12 lg:px-12">

      <div className="mx-auto max-w-6xl">

        {/* Başlıq */}
        <div className="mb-8 text-center sm:mb-10">
          <p className="mb-2 text-xs font-semibold tracking-[0.25em] text-[#98765B]">
            BOOKSTORE
          </p>

          <h1 className="text-3xl font-bold text-[#654936] sm:text-4xl">
            Sifarişi tamamla
          </h1>

          <p className="mt-2 text-sm text-[#98765B] sm:text-base">
            Bir neçə addımda sifarişinizi tamamlayın.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-8 text-center shadow-sm sm:p-12">
            <div className="mb-4 text-5xl">📚</div>
            <h2 className="text-xl font-bold text-[#654936]">
              Səbətiniz boşdur.
            </h2>
            <p className="mt-2 text-sm text-[#98765B]">
              Sifariş vermək üçün əvvəlcə kitab seçin.
            </p>
            <button
              onClick={() => navigate("/books")}
              className="mt-6 rounded-xl bg-[#98765B] px-7 py-3 font-semibold text-white transition hover:bg-[#805D43]"
            >
              Kitablara bax
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1fr_360px]">

              {/* Çatdırılma məlumatları */}
              <div className="rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-5 shadow-sm sm:p-8">

                <div className="mb-7">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F0E5D5] text-2xl">
                    📦
                  </div>

                  <h2 className="text-xl font-bold text-[#654936] sm:text-2xl">
                    Çatdırılma məlumatları
                  </h2>

                  <p className="mt-1 text-sm text-[#A18A72]">
                    Sifarişinizin çatdırılması üçün məlumatları daxil edin.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                      Ad
                    </label>

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder="Adınız"
                      className="w-full rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 sm:text-base"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                      Soyad
                    </label>

                    <input
                      type="text"
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      required
                      placeholder="Soyadınız"
                      className="w-full rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 sm:text-base"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                      Telefon
                    </label>

                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      placeholder="050 000 00 00"
                      className="w-full rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 sm:text-base"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-[#805D43]">
                      Çatdırılma ünvanı
                    </label>

                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      rows={4}
                      placeholder="Ünvanınızı daxil edin"
                      className="w-full resize-y rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 py-3.5 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] focus:border-[#98765B] focus:ring-2 focus:ring-[#98765B]/10 sm:text-base"
                    />
                  </div>

                </div>
              </div>

              {/* Sifariş xülasəsi */}
              <div className="rounded-3xl border border-[#E4D2BC] bg-[#F0E5D5] p-5 shadow-sm lg:sticky lg:top-8 sm:p-7">

                <div className="mb-6">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FAF5EC] text-2xl">
                    🛍️
                  </div>

                  <h2 className="text-xl font-bold text-[#654936]">
                    Sifarişin xülasəsi
                  </h2>

                  <p className="mt-1 text-sm text-[#98765B]">
                    Seçdiyiniz kitablar
                  </p>
                </div>

                <div className="space-y-4">
                  {cart.map((book) => (
                    <div
                      key={book.id}
                      className="flex items-start justify-between gap-3 border-b border-[#DCC5AA] pb-4"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-semibold text-[#654936]">
                          {book.title}
                        </p>
                        <p className="mt-1 text-xs text-[#98765B]">
                          {book.quantity} ədəd
                        </p>
                      </div>

                      <span className="shrink-0 text-sm font-semibold text-[#805D43]">
                        {book.price * book.quantity} AZN
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex justify-between text-sm text-[#805D43]">
                    <span>Kitab sayı</span>
                    <span>
                      {cart.reduce((sum, book) => sum + book.quantity, 0)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm text-[#805D43]">
                    <span>Çatdırılma</span>
                    <span className="font-medium">Növbəti mərhələdə</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#DCC5AA] pt-5">
                  <span className="font-bold text-[#654936]">
                    Ümumi məbləğ
                  </span>

                  <span className="text-2xl font-bold text-[#654936]">
                    {total} AZN
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 w-full rounded-xl bg-[#98765B] px-5 py-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#805D43] disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
                >
                  {loading ? "Sifariş göndərilir..." : "Sifarişi təsdiqlə"}
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/cart")}
                  className="mt-3 w-full rounded-xl border border-[#C9AC8E] bg-[#FAF5EC] px-5 py-3 text-sm font-semibold text-[#805D43] transition hover:bg-[#E8D8C5]"
                >
                  Səbətə qayıt
                </button>

                <p className="mt-5 text-center text-xs leading-5 text-[#98765B]">
                  BookStore-u seçdiyiniz üçün təşəkkür edirik. ♥
                </p>

              </div>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}

export default Checkout;
