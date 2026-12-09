import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import type { Book } from "../data/books";
import { fetchBooks } from "../services/booksService";
import { useSearchBooksQuery } from "../services/booksApi";

// Axtarış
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
  const [category, setCategory] = useState("Bütün kateqoriyalar");
  const [sort, setSort] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(search);

  // Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 600);

    return () => clearTimeout(timer);
  }, [search]);

  // Kitabları Supabase-dən yüklə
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

  // Open Library ilə xarici kitab axtarışı
  const {
    data: externalData,
    isLoading,
    isError,
  } = useSearchBooksQuery(debouncedSearch.trim(), {
    skip: debouncedSearch.trim().length < 2,
  });

  // Öz kitablarımızı filtrlə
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

      <section className="bg-[#f1dfc3] px-6 py-16 text-center">
        <h1 className="text-4xl font-bold text-[#4B3028]">
          Kitab kolleksiyamız
        </h1>

        <p className="mt-4 text-gray-600">
          Sevdiyin kitabları kəşf et və öz dünyanı yarat!
        </p>
      </section>

      <section className="px-6 py-10">

        <div className="mb-10 flex flex-wrap items-center gap-4">

          <input
            type="text"
            placeholder="Kitab axtar..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="min-w-48 flex-1 rounded-lg border border-gray-300 bg-white px-5 py-3 outline-none focus:border-[#4B3028]"
          />

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-5 py-3"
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
            className="rounded-lg border border-gray-300 bg-white px-5 py-3"
          >
            <option value="">Sıralama</option>
            <option value="low">Qiymət: aşağıdan yuxarı</option>
            <option value="high">Qiymət: yuxarıdan aşağı</option>
          </select>

        </div>

        <h2 className="mb-6 text-2xl font-bold text-[#4B3028]">
          Bizim kitablarımız
        </h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">

          {loading ? (
            <p>Kitablar yüklənir...</p>
          ) : error ? (
            <p className="text-red-600">{error}</p>
          ) : (
            filteredBooks.map((book) => (
              <article
                key={book.id}
                className="overflow-hidden rounded-2xl bg-white shadow-md"
              >
                <img
                  src={book.image}
                  alt={book.title}
                  className="h-72 w-full object-cover"
                />

                <div className="p-6">
                  <span className="rounded-full bg-[#F1DFC3] px-3 py-1 text-sm text-[#4B3028]">
                    {book.category}
                  </span>

                  <h2 className="mt-4 text-2xl font-bold text-gray-900">
                    {book.title}
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Müəllif: {book.author}
                  </p>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-xl font-bold text-[#4B3028]">
                      {book.price} AZN
                    </span>

                    <Link
                      to={`/books/${book.id}`}
                      className="rounded-lg bg-[#4B3028] px-5 py-3 text-white"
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

        {/* Open Library API ilə xarici kitablar */}

        {debouncedSearch.trim().length >= 2 && (
          <section className="mt-16">

            <h2 className="mb-6 text-2xl font-bold text-[#4B3028]">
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

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {externalData?.docs?.slice(0, 6).map((book) => (
                <article
                  key={book.key}
                  className="overflow-hidden rounded-xl bg-white p-5 shadow-md"
                >

                  {book.cover_i ? (
                    <img
                      src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                      alt={book.title}
                      className="h-56 w-full rounded-lg object-contain"
                    />
                  ) : (
                    <div className="flex h-56 items-center justify-center rounded-lg bg-[#F1DFC3] text-[#4B3028]">
                      Şəkil yoxdur
                    </div>
                  )}

                  <h3 className="mt-4 text-lg font-bold text-[#4B3028]">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-600">
                    Müəllif: {book.author_name?.join(", ") || "Məlum deyil"}
                  </p>

                  {book.first_publish_year && (
                    <p className="mt-1 text-sm text-gray-500">
                      İlk nəşr ili: {book.first_publish_year}
                    </p>
                  )}

                  <Link
  to={`/books/external/${encodeURIComponent(book.key)}`}
  className="mt-4 inline-block rounded-lg bg-[#4B3028] px-4 py-2 text-white"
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