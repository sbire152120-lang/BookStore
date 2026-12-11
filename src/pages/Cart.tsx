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

  function removeBook(id: string) {
    const updatedCart = cart.filter((book) => book.id !== id);

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  }

  function changeQuantity(id: string, amount: number) {
    const updatedCart = cart.map((book) =>
      book.id === id
        ? { ...book, quantity: Math.max(1, book.quantity + amount) }
        : book
    );

    setCart(updatedCart);
    localStorage.setItem("cart", JSON.stringify(updatedCart));
  }

  const total = cart.reduce(
    (sum, book) => sum + book.price * book.quantity,
    0
  );

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-8 sm:px-6 sm:py-12 lg:px-12 lg:py-16">
      <h1 className="mb-6 text-2xl font-bold text-[#4B3028] sm:mb-10 sm:text-3xl lg:text-4xl">
        Alış-veriş səbətim
      </h1>

      <div className="rounded-2xl bg-white p-3 shadow-md sm:p-6 lg:p-8">
        {cart.length === 0 ? (
          <p className="py-10 text-center text-sm text-gray-500 sm:text-base">
            Səbətiniz hələ boşdur.
          </p>
        ) : (
          cart.map((book) => (
            <div
              key={book.id}
              className="mb-5 flex flex-row items-center gap-3 border-b pb-5 sm:mb-8 sm:gap-6 sm:pb-6"
            >
              {/* Kitab şəkli */}
              <div className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg bg-[#F5EFE6] p-2 sm:h-32 sm:w-24 sm:p-3">
                {book.image ? (
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full rounded-lg object-contain"
                  />
                ) : (
                  <span className="text-center text-xs text-[#4B3028]">
                    Şəkil yoxdur
                  </span>
                )}
              </div>

              {/* Kitab məlumatları */}
              <div className="min-w-0 flex-1">
                <h2 className="wrap-break-word text-sm font-bold text-[#4B3028] sm:text-xl">
                  {book.title}
                </h2>

                <p className="mt-1 text-xs text-gray-500 sm:mt-2 sm:text-base">
                  {book.author}
                </p>

                <p className="mt-2 text-sm font-bold text-[#4B3028] sm:mt-3 sm:text-base">
                  {book.price} AZN
                </p>

                {/* Miqdar düymələri */}
                <div className="mt-3 flex items-center gap-3 sm:gap-4">
                  <button
                    onClick={() => changeQuantity(book.id, -1)}
                    className="rounded bg-[#F5EFE6] px-3 py-1.5 text-sm text-[#4B3028] transition hover:bg-[#E8D8C5] sm:px-4 sm:py-2"
                  >
                    -
                  </button>

                  <span className="text-sm font-semibold">
                    {book.quantity}
                  </span>

                  <button
                    onClick={() => changeQuantity(book.id, 1)}
                    className="rounded bg-[#F5EFE6] px-3 py-1.5 text-sm text-[#4B3028] transition hover:bg-[#E8D8C5] sm:px-4 sm:py-2"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Sil düyməsi */}
              <button
                onClick={() => removeBook(book.id)}
                className="shrink-0 rounded-lg bg-red-100 px-2 py-2 text-xs text-red-700 transition hover:bg-red-200 sm:px-4 sm:text-sm"
              >
                Sil
              </button>
            </div>
          ))
        )}

        {/* Ümumi məbləğ */}
        <div className="mt-6 flex flex-col gap-2 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-lg font-bold text-[#4B3028] sm:text-xl">
            Ümumi məbləğ:
          </span>

          <span className="text-2xl font-bold text-[#4B3028]">
            {total} AZN
          </span>
        </div>

        {/* Sifarişi tamamlamaq */}
        <button
          onClick={() => navigate("/checkout")}
          disabled={cart.length === 0}
          className="mt-8 w-full rounded-lg bg-[#4B3028] py-3 text-sm text-white transition hover:bg-[#98765B] disabled:opacity-50 sm:py-4 sm:text-base"
        >
          Sifarişi tamamla
        </button>
      </div>
    </div>
  );
}

export default Cart;