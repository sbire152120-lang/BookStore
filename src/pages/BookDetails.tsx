import { useParams, Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { getBooks } from "../data/books";
import {
  useGetBookDetailsQuery,
  useGetBookAuthorQuery,
} from "../services/booksApi";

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

function BookDetails() {
  const { id } = useParams();
  const location = useLocation();
  const [message, setMessage] = useState("");

  // URL-in xarici kitaba aid olub-olmadığını yoxlayırıq
  const isExternal = location.pathname.includes("/books/external/");

  // Öz kitablarımızı tapırıq
  const localBook = !isExternal
    ? getBooks().find((item) => item.id === id)
    : undefined;

  // Open Library-dən kitab məlumatlarını alırıq
  const {
    data: externalBook,
    isLoading,
    isError,
  } = useGetBookDetailsQuery(id || "", {
    skip: !isExternal || !id,
  });

  // Müəllif məlumatlarını alırıq
  const authorKey = externalBook?.authors?.[0]?.author?.key;

  const { data: authorData } = useGetBookAuthorQuery(
    authorKey || "",
    {
      skip: !authorKey,
    }
  );

  // Xarici kitabın məlumatlarını hazırlayırıq
  const externalDescription =
    typeof externalBook?.description === "string"
      ? externalBook.description
      : externalBook?.description?.value || "";

  const coverId = externalBook?.covers?.find(
    (cover) => cover > 0
  );

  const selectedBook: CartBook | undefined = isExternal
    ? externalBook
      ? {
          id: `external-${id}`,
          title: externalBook.title,
          author: authorData?.name || "Müəllif məlum deyil",
          category:
            externalBook.subjects?.[0] || "Xarici kitab",
          price: 10,
          image: coverId
            ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`
            : "",
          description:
            externalDescription || "Kitab haqqında məlumat yoxdur.",
          quantity: 1,
        }
      : undefined
    : localBook
      ? {
          ...localBook,
          quantity: 1,
        }
      : undefined;

  // Yüklənmə vəziyyəti
  if (isExternal && isLoading) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] p-12 text-center">
        <h1 className="text-2xl font-bold text-[#4B3028]">
          Kitab məlumatları yüklənir...
        </h1>
      </div>
    );
  }

  // Xəta və ya kitab tapılmadıqda
  if (!selectedBook || (isExternal && isError)) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] p-12 text-center">
        <h1 className="text-2xl font-bold text-[#4B3028]">
          Kitab tapılmadı!
        </h1>

        <Link
          to="/books"
          className="mt-6 inline-block rounded-lg bg-[#4B3028] px-6 py-3 text-white"
        >
          Kitablara qayıt
        </Link>
      </div>
    );
  }

  // Səbətə əlavə etmə funksiyası
  function handleAddToCart() {
  const bookToAdd = selectedBook;

  if (!bookToAdd) return;

  const cart: CartBook[] = JSON.parse(
    localStorage.getItem("cart") || "[]"
  );

  const existingBook = cart.find(
    (item) => item.id === bookToAdd.id
  );

  if (existingBook) {
    existingBook.quantity += 1;
  } else {
    cart.push({
      ...bookToAdd,
      quantity: 1,
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  setMessage("Kitab səbətə uğurla əlavə edildi!");
}

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-12 py-16">
      <div className="mx-auto grid max-w-5xl grid-cols-2 gap-12 rounded-2xl bg-white p-10 shadow-md">

        {selectedBook.image ? (
          <img
            src={selectedBook.image}
            alt={selectedBook.title}
            className="h-96 w-full rounded-xl object-cover"
          />
        ) : (
          <div className="flex h-96 items-center justify-center rounded-xl bg-[#E8D8C5] text-[#4B3028]">
            Kitab üz qabığı yoxdur
          </div>
        )}

        <div className="flex flex-col justify-center">

          <span className="text-[#98765B]">
            {selectedBook.category}
          </span>

          <h1 className="mt-4 text-4xl font-bold text-[#4B3028]">
            {selectedBook.title}
          </h1>

          <p className="mt-4 text-gray-600">
            Müəllif: {selectedBook.author}
          </p>

          <p className="mt-6 leading-7 text-gray-600">
            {selectedBook.description}
          </p>

          <p className="mt-8 text-3xl font-bold text-[#4B3028]">
            {selectedBook.price} AZN
          </p>

          <button
            onClick={handleAddToCart}
            className="mt-8 w-fit rounded-lg bg-[#98765B] px-6 py-3 text-white transition hover:bg-[#4B3028]"
          >
            Səbətə əlavə et
          </button>

          {message && (
            <p className="mt-4 text-green-700">
              {message}
            </p>
          )}

          <Link
            to="/books"
            className="mt-4 w-fit rounded-lg bg-[#4B3028] px-6 py-3 text-white"
          >
            Kitablara qayıt
          </Link>

        </div>
      </div>
    </div>
  );
}

export default BookDetails;