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
      <div className="flex min-h-screen items-center justify-center bg-[#FAF5EC] px-4 py-12 text-center">
        <div className="rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] px-8 py-10 shadow-sm">
          <div className="mx-auto mb-5 h-10 w-10 animate-spin rounded-full border-4 border-[#E4D2BC] border-t-[#98765B]" />
          <h1 className="text-lg font-semibold text-[#654936] sm:text-xl">
            Kitab məlumatları yüklənir...
          </h1>
        </div>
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
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#FAF5EC] px-4 py-12 text-center">
        <div className="w-full max-w-md rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-8 shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F0E5D5] text-3xl">
            📚
          </div>

          <h1 className="text-xl font-bold text-[#654936] sm:text-2xl">
            {localError
              ? "Kitab məlumatlarını yükləmək mümkün olmadı!"
              : "Kitab tapılmadı!"}
          </h1>

          <p className="mt-3 text-sm text-[#98765B]">
            Zəhmət olmasa, kitablar bölməsinə qayıdın.
          </p>

          <Link
            to="/books"
            className="mt-7 inline-flex rounded-xl bg-[#98765B] px-7 py-3 font-semibold text-white transition hover:bg-[#654936]"
          >
            Kitablara qayıt
          </Link>
        </div>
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
    <div className="min-h-screen bg-[#FAF5EC] px-4 py-8 sm:px-6 sm:py-12 lg:px-10 lg:py-16">

      {/* Geri qayıt */}
      <div className="mx-auto mb-6 max-w-6xl">
        <Link
          to="/books"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#805D43] transition hover:text-[#4B3028]"
        >
          <span className="text-lg">←</span>
          Kitablara qayıt
        </Link>
      </div>

      {/* Əsas kitab kartı */}
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 overflow-hidden rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-4 shadow-sm sm:gap-8 sm:p-6 md:grid-cols-2 md:gap-10 lg:gap-12 lg:p-10">

        {/* Kitab şəkli */}
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl bg-[#F0E5D5] p-5 sm:min-h-[450px] sm:p-8">
          {selectedBook.image ? (
            <img
              src={selectedBook.image}
              alt={selectedBook.title}
              className="max-h-[480px] w-full rounded-xl object-contain drop-shadow-xl"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center text-[#98765B]">
              <span className="mb-4 text-6xl">📖</span>
              <p className="font-medium">
                Kitab üz qabığı yoxdur
              </p>
            </div>
          )}
        </div>

        {/* Kitab məlumatları */}
        <div className="flex min-w-0 flex-col justify-center py-3 sm:py-5">

          <span className="w-fit rounded-full bg-[#F0E5D5] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#805D43] sm:text-sm">
            {selectedBook.category}
          </span>

          <h1 className="mt-5 break-words font-serif text-3xl font-bold leading-tight text-[#4B3028] sm:text-4xl lg:text-5xl">
            {selectedBook.title}
          </h1>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E4D2BC] text-[#654936]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            </div>

            <div>
              <p className="text-xs text-[#98765B]">
                Müəllif
              </p>
              <p className="font-semibold text-[#654936]">
                {selectedBook.author}
              </p>
            </div>
          </div>

          <div className="my-6 h-px w-full bg-[#E4D2BC]" />

          <h2 className="mb-3 text-lg font-bold text-[#654936]">
            Kitab haqqında
          </h2>

          <p className="text-sm leading-8 text-[#805D43] sm:text-base">
            {selectedBook.description}
          </p>

          <div className="mt-7 rounded-2xl bg-[#F0E5D5] p-5">
            <p className="text-xs font-medium uppercase tracking-wider text-[#98765B]">
              Kitabın qiyməti
            </p>

            <p className="mt-2 text-3xl font-bold text-[#4B3028] sm:text-4xl">
              {selectedBook.price} AZN
            </p>
          </div>

          {/* Səbətə əlavə et */}
          <button
            onClick={handleAddToCart}
            className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl bg-[#98765B] px-6 py-4 font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[#654936] hover:shadow-md"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="21"
              height="21"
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
            <div className="mt-4 rounded-xl border border-[#D8C5A9] bg-[#F0E5D5] px-4 py-3 text-center text-sm font-medium text-[#654936]">
              ✓ {message}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default BookDetails;
