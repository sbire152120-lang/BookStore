import { useParams, Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import type { Book } from "../data/books";
import { fetchBooks } from "../services/booksService";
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
  const [localBook, setLocalBook] = useState<Book | undefined>();
  const [localLoading, setLocalLoading] = useState(true);
  const [localError, setLocalError] = useState(false);

  const isExternal = location.pathname.includes("/books/external/");

  // Öz kitablarımızı Supabase-dən tapırıq
  useEffect(() => {
    if (isExternal || !id) {
      setLocalLoading(false);
      return;
    }

    let active = true;

    async function loadLocalBook() {
      try {
        setLocalLoading(true);
        setLocalError(false);

        const books = await fetchBooks();

        const foundBook = books.find(
          (item) => String(item.id) === String(id)
        );

        if (active) {
          setLocalBook(foundBook);
        }
      } catch (error) {
        console.error("Kitabı yükləmək mümkün olmadı:", error);

        if (active) {
          setLocalError(true);
        }
      } finally {
        if (active) {
          setLocalLoading(false);
        }
      }
    }

    loadLocalBook();

    return () => {
      active = false;
    };
  }, [id, isExternal]);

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

  const externalDescription =
    typeof externalBook?.description === "string"
      ? externalBook.description
      : externalBook?.description?.value || "";

  const coverId = externalBook?.covers?.find(
    (cover) => cover > 0
  );

  // Kitab məlumatlarını hazırlayırıq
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
  if (
    (isExternal && isLoading) ||
    (!isExternal && localLoading)
  ) {
    return (
      <div className="min-h-screen bg-[#F5EFE6] px-4 py-12 text-center sm:px-8 sm:py-16">
        <h1 className="text-xl font-bold text-[#4B3028] sm:text-2xl">
          Kitab məlumatları yüklənir...
        </h1>
      </div>
    );
  }

  // Xəta və ya kitab tapılmadıqda
  if (
    !selectedBook ||
    (isExternal && isError) ||
    localError
  ) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F5EFE6] px-4 py-12 text-center">
        <h1 className="text-xl font-bold text-[#4B3028] sm:text-2xl">
          {localError
            ? "Kitab məlumatlarını yükləmək mümkün olmadı!"
            : "Kitab tapılmadı!"}
        </h1>

        <Link
          to="/books"
          className="mt-6 inline-block rounded-lg bg-[#4B3028] px-6 py-3 text-white transition hover:bg-[#98765B]"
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

// Header-də səbət sayını dərhal yeniləyirik
window.dispatchEvent(new Event("cartUpdated"));

setMessage("Kitab səbətə uğurla əlavə edildi!");
  }

  return (
    <div className="min-h-screen bg-[#F5EFE6] px-4 py-8 sm:px-6 sm:py-12 lg:px-12 lg:py-16">
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-6 rounded-2xl bg-white p-4 shadow-md sm:gap-8 sm:p-6 md:grid-cols-2 md:gap-10 lg:gap-12 lg:p-10">

        {/* Kitab şəkli */}
        {selectedBook.image ? (
          <div className="flex min-h-80 items-center justify-center rounded-xl bg-[#F5EFE6] p-3 sm:min-h-128">
            <img
              src={selectedBook.image}
              alt={selectedBook.title}
              className="max-h-128 w-full rounded-xl object-contain"
            />
          </div>
        ) : (
          <div className="flex min-h-72 items-center justify-center rounded-xl bg-[#E8D8C5] text-[#4B3028] sm:min-h-96">
            Kitab üz qabığı yoxdur
          </div>
        )}

        {/* Kitab məlumatları */}
        <div className="flex min-w-0 flex-col justify-center py-2 sm:py-4">
          <span className="text-sm text-[#98765B] sm:text-base">
            {selectedBook.category}
          </span>

          <h1 className="mt-4 text-2xl font-bold text-[#4B3028] sm:text-3xl lg:text-4xl">
            {selectedBook.title}
          </h1>

          <p className="mt-4 text-sm text-gray-600 sm:text-base">
            Müəllif: {selectedBook.author}
          </p>

          <p className="mt-6 text-sm leading-7 text-gray-600 sm:text-base">
            {selectedBook.description}
          </p>

          <p className="mt-6 text-2xl font-bold text-[#4B3028] sm:mt-8 sm:text-3xl">
            {selectedBook.price} AZN
          </p>

          <button
  onClick={handleAddToCart}
  className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-[#98765B] px-6 py-3 font-medium text-white transition hover:bg-[#4B3028] sm:mt-8 sm:w-fit"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="9" cy="21" r="1" />
    <circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>

  Səbətə əlavə et
</button>

          {message && (
            <p className="mt-4 text-sm text-green-700 sm:text-base">
              {message}
            </p>
          )}

          <Link
            to="/books"
            className="mt-4 w-full rounded-lg bg-[#4B3028] px-6 py-3 text-center text-white transition hover:bg-[#98765B] sm:w-fit"
          >
            Kitablara qayıt
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BookDetails;