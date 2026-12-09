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
    <div className="min-h-screen bg-[#F5EFE6] px-6 py-16 md:px-12">

      <h1 className="mb-10 text-4xl font-bold text-[#4B3028]">
        Alış-veriş səbətim
      </h1>

      <div className="rounded-2xl bg-white p-8 shadow-md">

        {cart.length === 0 ? (
          <p className="py-10 text-center text-gray-500">
            Səbətiniz hələ boşdur.
          </p>
        ) : (
          cart.map((book) => (
            <div
              key={book.id}
              className="mb-8 flex flex-wrap items-center gap-6 border-b pb-6"
            >
              <img
                src={book.image}
                alt={book.title}
                className="h-32 w-24 rounded-lg object-cover"
              />

              <div className="flex-1">
                <h2 className="text-xl font-bold text-[#4B3028]">
                  {book.title}
                </h2>

                <p className="mt-2 text-gray-500">
                  {book.author}
                </p>

                <p className="mt-3 font-bold text-[#4B3028]">
                  {book.price} AZN
                </p>

                <div className="mt-3 flex items-center gap-4">
                  <button
                    onClick={() => changeQuantity(book.id, -1)}
                    className="rounded bg-[#F5EFE6] px-3 py-1"
                  >
                    -
                  </button>

                  <span>{book.quantity}</span>

                  <button
                    onClick={() => changeQuantity(book.id, 1)}
                    className="rounded bg-[#F5EFE6] px-3 py-1"
                  >
                    +
                  </button>
                </div>
              </div>

              <button
                onClick={() => removeBook(book.id)}
                className="rounded-lg bg-red-100 px-4 py-2 text-red-700"
              >
                Sil
              </button>
            </div>
          ))
        )}

        <div className="mt-8 flex items-center justify-between">
          <span className="text-xl font-bold text-[#4B3028]">
            Ümumi məbləğ:
          </span>

          <span className="text-2xl font-bold text-[#4B3028]">
            {total} AZN
          </span>
        </div>

       <button
  onClick={() => navigate("/checkout")}
  disabled={cart.length === 0}
  className="mt-8 w-full rounded-lg bg-[#4B3028] py-4 text-white disabled:opacity-50"
>
  Sifarişi tamamla
</button>

      </div>
    </div>
  );
}

export default Cart;