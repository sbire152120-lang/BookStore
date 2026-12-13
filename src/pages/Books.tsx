import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import type { Book } from "../data/books";
import { fetchBooks } from "../services/booksService";
import { useSearchBooksQuery } from "../services/booksApi";

function normalizeText(text: string) {
  return text
    .toLocaleLowerCase("az")
    .normalize("NFC")
    .replace(/ı/g, "i")
    .trim();
}

function Books() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searchParams] = useSearchParams();
  const [category, setCategory] = useState(
  searchParams.get("category") || "Bütün kateqoriyalar"
);
  const [sort, setSort] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 600);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    async function loadBooks() {
      try {
        setLoading(true);
        setError("");

        const data = await fetchBooks();
        setBooks(data);
      } catch (err) {
        console.error("Kitabları yükləmək mümkün olmadı:", err);
        setError("Kitabları yükləmək mümkün olmadı.");
      } finally {
        setLoading(false);
      }
    }

    loadBooks();
  }, []);

  const {
    data: externalData,
    isLoading,
    isError,
  } = useSearchBooksQuery(debouncedSearch.trim(), {
    skip: debouncedSearch.trim().length < 2,
  });

  const filteredBooks = books
    .filter((book) =>
      normalizeText(book.title).includes(normalizeText(search))
    )
    .filter((book) =>
      category === "Bütün kateqoriyalar"
        ? true
        : book.category === category
    )
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  return (
    <div className="min-h-screen bg-[#F5EFE6]">
      <section className="bg-[#f1dfc3] px-4 py-10 text-center sm:px-6 sm:py-14">
        <h1 className="text-3xl font-bold text-[#4B3028] sm:text-4xl">
          Kitab kolleksiyamız
        </h1>

        <p className="mt-4 text-sm text-gray-600 sm:text-base">
          Sevdiyin kitabları kəşf et və öz dünyanı yarat!
        </p>
      </section>

      <section className="px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:flex-wrap">
          <input
            type="text"
            placeholder="Kitab axtar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-[#4B3028] sm:px-5"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 sm:px-5"
          >
            <option>Bütün kateqoriyalar</option>
            <option>Roman</option>
            <option>Detektiv</option>
            <option>Fantastika</option>
            <option>Psixologiya</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="w-full min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-4 py-3 sm:px-5"
          >
            <option value="">Sıralama</option>
            <option value="low">Qiymət: aşağıdan yuxarı</option>
            <option value="high">Qiymət: yuxarıdan aşağı</option>
          </select>
        </div>

        <h2 className="mb-6 text-xl font-bold text-[#4B3028] sm:text-2xl">
          Bizim kitablarımız
        </h2>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
          {loading ? (
            <p>Kitablar yüklənir...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            filteredBooks.map((book) => (
              <article
                key={book.id}
                className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-md"
              >
                <div className="flex h-40 items-center justify-center bg-[#F5EFE6] sm:h-72">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full object-contain p-2 sm:p-3"
                  />
                </div>

                <div className="p-3 sm:p-6">
                  <span className="inline-block rounded-full bg-[#F1DFC3] px-2 py-1 text-xs text-[#4B3028] sm:px-3 sm:text-sm">
                    {book.category}
                  </span>

                  <h2 className="mt-3 text-base font-bold text-gray-900 sm:mt-4 sm:text-2xl">
                    {book.title}
                  </h2>

                  <p className="mt-2 text-xs text-gray-500 sm:text-base">
                    Müəllif: {book.author}
                  </p>

                  <div className="mt-4 flex flex-col items-start gap-3 sm:mt-6 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-base font-bold text-[#4B3028] sm:text-xl">
                      {book.price} AZN
                    </span>

                    <Link
                      to={`/books/${book.id}`}
                      className="w-full rounded-lg bg-[#4B3028] px-3 py-2 text-center text-sm text-white transition hover:bg-[#654439] sm:w-auto sm:px-5 sm:py-3 sm:text-base"
                    >
                      Ətraflı
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {!loading && !error && filteredBooks.length === 0 && (
          <p className="mt-6 text-center text-gray-500">
            Öz kitab kolleksiyamızda uyğun kitab tapılmadı.
          </p>
        )}

        {debouncedSearch.trim().length >= 2 && (
          <section className="mt-12 sm:mt-16">
            <h2 className="mb-6 text-xl font-bold text-[#4B3028] sm:text-2xl">
              Xarici kitablar
            </h2>

            {isLoading && (
              <p className="text-gray-600">
                Kitablar axtarılır...
              </p>
            )}

            {isError && (
              <p className="text-red-600">
                Xarici kitabları yükləmək mümkün olmadı.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
              {externalData?.docs?.slice(0, 6).map((book) => (
                <article
                  key={book.key}
                  className="min-w-0 overflow-hidden rounded-xl bg-white p-3 shadow-md sm:p-5"
                >
                  {book.cover_i ? (
                    <div className="flex h-40 items-center justify-center rounded-lg bg-[#F5EFE6] sm:h-56">
                      <img
                        src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                        alt={book.title}
                        className="h-full w-full rounded-lg object-contain p-2"
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center rounded-lg bg-[#F1DFC3] text-sm text-[#4B3028] sm:h-56">
                      Şəkil yoxdur
                    </div>
                  )}

                  <h3 className="mt-3 text-base font-bold text-[#4B3028] sm:mt-4 sm:text-lg">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-xs text-gray-600 sm:text-sm">
                    Müəllif: {book.author_name?.join(", ") || "Məlum deyil"}
                  </p>

                  {book.first_publish_year && (
                    <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                      İlk nəşr ili: {book.first_publish_year}
                    </p>
                  )}

                  <Link
                    to={`/books/external/${encodeURIComponent(book.key)}`}
                    className="mt-4 inline-block w-full rounded-lg bg-[#4B3028] px-3 py-2 text-center text-sm text-white transition hover:bg-[#654439] sm:w-auto sm:px-4"
                  >
                    Ətraflı
                  </Link>
                </article>
              ))}
            </div>

            {externalData &&
              externalData.docs.length === 0 &&
              !isLoading && (
                <p className="mt-4 text-gray-500">
                  Uyğun xarici kitab tapılmadı.
                </p>
              )}
          </section>
        )}
      </section>
    </div>
  );
}

export default Books;