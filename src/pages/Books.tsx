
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
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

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
    <div className="min-h-screen bg-[#FAF5EC]">

      {/* Başlıq bölməsi */}
      <section className="relative overflow-hidden bg-[#F0E5D5] px-4 py-12 text-center sm:px-6 sm:py-16 lg:py-20">
        <div className="relative mx-auto flex max-w-3xl flex-col items-center text-center">
          <span className="inline-block rounded-full border border-[#DCC6A8] bg-[#FDF8EF] px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#98765B] sm:text-sm">
            BookStore kolleksiyası
          </span>

          <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-[#4B3028] sm:text-4xl lg:text-5xl">
            Kitab kolleksiyamız
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#805D43] sm:text-base">
            Sevdiyin kitabları kəşf et və öz dünyanı yarat!
          </p>

          <div className="mx-auto mt-6 h-1 w-20 rounded-full bg-[#98765B]" />
        </div>
      </section>

      {/* Əsas bölmə */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14">

        {/* Axtarış və filtrlər */}
        <div className="mb-10 rounded-3xl border border-[#E4D2BC] bg-[#FDF8EF] p-4 shadow-sm sm:p-6">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">

            {/* Axtarış */}
            <div className="relative min-w-0 flex-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#98765B]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="7" />
                <path strokeLinecap="round" d="m20 20-4-4" />
              </svg>

              <input
                type="text"
                placeholder="Kitabın adını axtar..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-[#E4D2BC] bg-[#FAF5EC] py-3.5 pl-12 pr-4 text-sm text-[#654936] outline-none transition placeholder:text-[#B69A7D] hover:border-[#B69A7D] focus:border-[#98765B] focus:ring-4 focus:ring-[#98765B]/10 sm:text-base"
              />
            </div>

            {/* Filtrlər */}
            <div className="flex w-full gap-3 sm:w-auto">

              {/* Kateqoriya */}
              <div className="relative flex-1 sm:flex-none">
                <button
                  type="button"
                  onClick={() => {
                    setCategoryOpen(!categoryOpen);
                    setSortOpen(false);
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 text-sm font-medium text-[#654936] transition hover:border-[#B69A7D] hover:bg-[#F0E5D5] sm:w-auto"
                  aria-label="Kateqoriyalar"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 6h16M7 12h10m-7 6h4" />
                    <circle cx="6" cy="6" r="1" />
                    <circle cx="17" cy="12" r="1" />
                  </svg>
                  <span>Kateqoriya</span>
                </button>

                {categoryOpen && (
                  <div className="absolute left-0 top-14 z-30 w-56 rounded-2xl border border-[#E4D2BC] bg-[#FDF8EF] p-2 shadow-xl">
                    {[
                      "Bütün kateqoriyalar",
                      "Roman",
                      "Detektiv",
                      "Fantastika",
                      "Psixologiya",
                    ].map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setCategory(item);
                          setCategoryOpen(false);
                        }}
                        className={`w-full rounded-xl px-4 py-3 text-left text-sm transition ${
                          category === item
                            ? "bg-[#F0E5D5] font-semibold text-[#4B3028]"
                            : "text-[#805D43] hover:bg-[#FAF5EC]"
                        }`}
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Sıralama */}
              <div className="relative flex-1 sm:flex-none">
                <button
                  type="button"
                  onClick={() => {
                    setSortOpen(!sortOpen);
                    setCategoryOpen(false);
                  }}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#E4D2BC] bg-[#FAF5EC] px-4 text-sm font-medium text-[#654936] transition hover:border-[#B69A7D] hover:bg-[#F0E5D5] sm:w-auto"
                  aria-label="Sıralama"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M8 17V4m0 0L4 8m4-4 4 4M16 7v13m0 0 4-4m-4 4-4-4" />
                  </svg>
                  <span>Sıralama</span>
                </button>

                {sortOpen && (
                  <div className="absolute right-0 top-14 z-30 w-60 rounded-2xl border border-[#E4D2BC] bg-[#FDF8EF] p-2 shadow-xl">
                    {[
                      { label: "Standart sıralama", value: "" },
                      { label: "Qiymət: aşağıdan yuxarı", value: "low" },
                      { label: "Qiymət: yuxarıdan aşağı", value: "high" },
                    ].map((item) => (
                      <button
                        key={item.value || "default"}
                        type="button"
                        onClick={() => {
                          setSort(item.value);
                          setSortOpen(false);
                        }}
                        className={`w-full rounded-xl px-3 py-3 text-left text-sm transition ${
                          sort === item.value
                            ? "bg-[#F0E5D5] font-semibold text-[#4B3028]"
                            : "text-[#805D43] hover:bg-[#FAF5EC]"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Öz kitablarımız */}
        <div className="mb-7">
          <h2 className="font-serif text-2xl font-bold text-[#4B3028] sm:text-3xl">
            Bizim kitablarımız
          </h2>
          <p className="mt-2 text-sm text-[#98765B]">
            Sənin üçün seçilmiş kitablar
          </p>
          <div className="mt-4 h-1 w-16 rounded-full bg-[#98765B]" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">

          {loading ? (
            <p className="col-span-full rounded-2xl bg-[#FDF8EF] p-8 text-center text-[#805D43]">
              Kitablar yüklənir...
            </p>
          ) : error ? (
            <p className="col-span-full rounded-2xl bg-[#FDF8EF] p-8 text-center text-red-600">
              {error}
            </p>
          ) : (
            filteredBooks.map((book) => (
              <article
                key={book.id}
                className="group min-w-0 overflow-hidden rounded-2xl border border-[#E4D2BC] bg-[#FDF8EF] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-40 items-center justify-center overflow-hidden bg-[#F0E5D5] p-2 sm:h-64 sm:p-4">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                  />
                </div>

                <div className="flex h-[190px] flex-col p-3 sm:h-[230px] sm:p-5">
                  <span className="w-fit max-w-full truncate rounded-full bg-[#F0E5D5] px-3 py-1 text-[10px] font-semibold text-[#805D43] sm:text-xs">
                    {book.category}
                  </span>

                  <h2 className="mt-3 line-clamp-2 text-sm font-bold leading-snug text-[#4B3028] sm:text-lg">
                    {book.title}
                  </h2>

                  <p className="mt-2 truncate text-xs text-[#98765B] sm:text-sm">
                    Müəllif: {book.author}
                  </p>

                  <div className="mt-auto flex flex-col gap-2 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-base font-bold text-[#654936] sm:text-lg">
                      {book.price} AZN
                    </span>

                    <Link
                      to={`/books/${book.id}`}
                      className="w-full rounded-xl bg-[#98765B] px-3 py-2 text-center text-xs font-semibold text-white transition hover:bg-[#654936] sm:w-auto sm:px-4 sm:py-2.5 sm:text-sm"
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
          <div className="mt-6 rounded-2xl border border-[#E4D2BC] bg-[#FDF8EF] px-5 py-10 text-center">
            <span className="text-4xl">📚</span>
            <p className="mt-4 font-medium text-[#805D43]">
              Öz kitab kolleksiyamızda uyğun kitab tapılmadı.
            </p>
          </div>
        )}

        {/* Xarici kitablar */}
        {debouncedSearch.trim().length >= 2 && (
          <section className="mt-14 border-t border-[#E4D2BC] pt-10 sm:mt-16 sm:pt-12">

            <div className="mb-7">
              <h2 className="font-serif text-2xl font-bold text-[#4B3028] sm:text-3xl">
                Xarici kitablar
              </h2>
              <p className="mt-2 text-sm text-[#98765B]">
                Axtarışına uyğun digər kitablar
              </p>
              <div className="mt-4 h-1 w-16 rounded-full bg-[#98765B]" />
            </div>

            {isLoading && (
              <p className="rounded-2xl bg-[#FDF8EF] p-6 text-center text-[#805D43]">
                Kitablar axtarılır...
              </p>
            )}

            {isError && (
              <p className="rounded-2xl bg-[#FDF8EF] p-6 text-center text-red-600">
                Xarici kitabları yükləmək mümkün olmadı.
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
              {externalData?.docs?.slice(0, 6).map((book) => (
                <article
                  key={book.key}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-[#E4D2BC] bg-[#FDF8EF] p-3 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5"
                >
                  {book.cover_i ? (
                    <div className="flex h-40 items-center justify-center overflow-hidden rounded-xl bg-[#F0E5D5] p-2 sm:h-56">
                      <img
                        src={`https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`}
                        alt={book.title}
                        className="h-full w-full rounded-lg object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center rounded-xl bg-[#F0E5D5] text-xs text-[#805D43] sm:h-56 sm:text-sm">
                      Şəkil yoxdur
                    </div>
                  )}

                  <h3 className="mt-3 line-clamp-2 text-sm font-bold text-[#4B3028] sm:mt-4 sm:text-lg">
                    {book.title}
                  </h3>

                  <p className="mt-2 line-clamp-2 text-xs text-[#98765B] sm:text-sm">
                    Müəllif: {book.author_name?.join(", ") || "Məlum deyil"}
                  </p>

                  {book.first_publish_year && (
                    <p className="mt-2 text-xs text-[#98765B] sm:text-sm">
                      İlk nəşr ili: {book.first_publish_year}
                    </p>
                  )}

                  <Link
                    to={`/books/external/${encodeURIComponent(book.key)}`}
                    className="mt-4 inline-block w-full rounded-xl bg-[#98765B] px-3 py-2.5 text-center text-xs font-semibold text-white transition hover:bg-[#654936] sm:text-sm"
                  >
                    Ətraflı
                  </Link>
                </article>
              ))}
            </div>

            {externalData &&
              externalData.docs.length === 0 &&
              !isLoading && (
                <p className="mt-4 rounded-2xl bg-[#FDF8EF] p-6 text-center text-[#805D43]">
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
