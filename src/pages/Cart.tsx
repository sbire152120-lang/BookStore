
import { useState } from "react";
import { useNavigate } from "react-router-dom";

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

function Cart() {
  const [cart, setCart] = useState<CartBook[]>(() => {
    return JSON.parse(localStorage.getItem("cart") || "[]");
  });

  const navigate = useNavigate();

  function updateCart(updatedCart: CartBook[]) {
    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
    window.dispatchEvent(new Event("cartUpdated"));
  }

  function removeBook(id: string) {
    const updatedCart = cart.filter((book) => book.id !== id);
    updateCart(updatedCart);
  }

  function changeQuantity(id: string, amount: number) {
    const updatedCart = cart.map((book) =>
      book.id === id
        ? {
            ...book,
            quantity: Math.max(1, (book.quantity || 1) + amount),
          }
        : book
    );

    updateCart(updatedCart);
  }

  const total = cart.reduce(
    (sum, book) => sum + book.price * book.quantity,
    0
  );

  const totalItems = cart.reduce(
    (sum, book) => sum + book.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#ecd3b2] px-4 py-10 sm:px-8 lg:px-16 lg:py-14">

      {/* Başlıq */}
      <div className="mx-auto mb-9 max-w-7xl">
        <div className="mb-2 font-serif text-3xl text-[#98765B]">
          ❦
        </div>

        <h1 className="font-serif text-3xl font-bold text-[#4B3028] sm:text-4xl">
          Səbətim
        </h1>

        <p className="mt-2 font-serif text-sm text-[#98765B] sm:text-base">
          Seçdiyiniz kitablar sizi gözləyir ♥
        </p>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-7 lg:grid-cols-[1fr_340px]">

        {/* Kitablar */}
        <div className="rounded-3xl border border-[#E8DCCB] bg-[#f7f1e5] p-4 shadow-sm sm:p-7">

          <div className="mb-6 flex items-center justify-between border-b border-[#E8DCCB] pb-4">
            <h2 className="font-serif text-lg font-bold text-[#4B3028] sm:text-xl">
              Kitablarım
            </h2>

            <span className="rounded-full bg-[#F5EFE6] px-4 py-1.5 text-xs font-medium text-[#795D43] sm:text-sm">
              {totalItems} kitab
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="py-12 text-center">
              <div className="mb-4 text-5xl text-[#98765B]">
                ♧
              </div>

              <h3 className="font-serif text-xl font-bold text-[#4B3028]">
                Səbətiniz hələ boşdur
              </h3>

              <p className="mt-2 text-sm text-[#98765B]">
                Bəyəndiyiniz kitabları səbətə əlavə edin.
              </p>

              <button
                onClick={() => navigate("/books")}
                className="mt-6 rounded-full bg-[#4B3028] px-7 py-3 font-serif text-sm text-white transition hover:bg-[#795D43]"
              >
                Kitablara bax →
              </button>
            </div>
          ) : (
            cart.map((book) => (
              <div
                key={book.id}
                className="mb-5 flex gap-3 border-b border-[#E8DCCB] pb-5 last:mb-0 last:border-0 last:pb-0 sm:gap-5 sm:pb-6"
              >
                {/* Kitab şəkli */}
                <div className="flex h-32 w-24 shrink-0 items-center justify-center rounded-xl bg-[#fcfcfc] p-2 sm:h-40 sm:w-28">
                  {book.image ? (
                    <img
                      src={book.image}
                      alt={book.title}
                      className="h-full w-full rounded-lg object-contain"
                    />
                  ) : (
                    <span className="text-center text-xs text-[#795D43]">
                      Şəkil yoxdur
                    </span>
                  )}
                </div>

                {/* Kitab məlumatları */}
                <div className="flex min-w-0 flex-1 flex-col justify-between py-1">

                  <div>
                    <h3 className="break-words font-serif text-base font-bold text-[#4B3028] sm:text-lg">
                      {book.title}
                    </h3>

                    <p className="mt-1 text-xs text-[#98765B] sm:text-sm">
                      {book.author}
                    </p>

                    <p className="mt-2 font-semibold text-[#4B3028] sm:text-base">
                      {book.price} AZN
                    </p>
                  </div>

                  {/* Say və silmə */}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

                    <div className="flex items-center gap-3 rounded-full border border-[#E8DCCB] bg-[#F5EFE6] px-2 py-1">
                      <button
                        onClick={() => changeQuantity(book.id, -1)}
                        aria-label="Kitab sayını azalt"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-[#4B3028] transition hover:bg-[#E8D8C5]"
                      >
                        −
                      </button>

                      <span className="min-w-4 text-center text-sm font-semibold text-[#4B3028]">
                        {book.quantity}
                      </span>

                      <button
                        onClick={() => changeQuantity(book.id, 1)}
                        aria-label="Kitab sayını artır"
                        className="flex h-7 w-7 items-center justify-center rounded-full text-lg text-[#4B3028] transition hover:bg-[#E8D8C5]"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeBook(book.id)}
                      aria-label="Kitabı səbətdən sil"
                      className="flex items-center gap-1.5 text-xs text-[#A36D5B] transition hover:text-red-700 sm:text-sm"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 6h18" />
                        <path d="M8 6V4h8v2" />
                        <path d="m19 6-1 14H6L5 6" />
                        <path d="M10 11v5M14 11v5" />
                      </svg>
                      Sil
                    </button>

                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sifariş xülasəsi */}
        <div className="rounded-3xl border border-[#ebe0d1] bg-[#ffeac3] p-5 shadow-sm sm:p-7 lg:sticky lg:top-8">

          <h2 className="font-serif text-xl font-bold text-[#4B3028]">
            Sifariş xülasəsi
          </h2>

          <div className="my-5 border-t border-[#E8DCCB]" />

          <div className="flex items-center justify-between text-sm text-[#795D43]">
            <span>Kitab sayı</span>
            <span>{totalItems}</span>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-[#795D43]">
            <span>Ara cəm</span>
            <span>{total} AZN</span>
          </div>

          <div className="mt-4 flex items-center justify-between text-sm text-[#795D43]">
            <span>Çatdırılma</span>
            <span className="text-[#98765B]">Növbəti mərhələdə</span>
          </div>

          <div className="my-5 border-t border-dashed border-[#DCC6A8]" />

          <div className="flex items-center justify-between gap-2">
            <span className="font-serif font-bold text-[#4B3028]">
              Ümumi məbləğ
            </span>

            <span className="font-serif text-2xl font-bold text-[#4B3028]">
              {total} AZN
            </span>
          </div>

          <button
            onClick={() => navigate("/checkout")}
            disabled={cart.length === 0}
            className="mt-7 w-full rounded-full bg-[#4B3028] py-3.5 font-serif font-semibold text-white shadow-md transition duration-300 hover:bg-[#795D43] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sifarişi tamamla →
          </button>

          <button
            onClick={() => navigate("/books")}
            className="mt-3 w-full rounded-full border border-[#DCC6A8] py-3 font-serif text-sm text-[#795D43] transition hover:bg-[#F5EFE6]"
          >
            ← Alış-verişə davam et
          </button>

          <p className="mt-5 text-center font-serif text-xs text-[#98765B]">
            Hər kitab yeni bir dünyadır ♥
          </p>
        </div>
      </div>
    </div>
  );
}

export default Cart;
