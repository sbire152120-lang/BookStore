import { useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../components/Footer";

type CartBook = {
  id: number;
  title: string;
  author: string;
  category: string;
  price: number;
  image: string;
  description: string;
  quantity: number;
};

const featuredBooks: CartBook[] = [
  {
    id: 1,
    title: "Səfillər",
    author: "Viktor Hüqo",
    category: "Roman",
    price: 15,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQtLUC2pZ2hcGl3qsI1qYX1a5g__EOAZ0V35lIjoSdmVw&s=10",
    description:
      "Dünya ədəbiyyatının məşhur əsərlərindən biri. Ədalət, mərhəmət və insan mübarizəsindən bəhs edir.",
    quantity: 1,
  },
  {
    id: 2,
    title: "Xalqların və kütlənin psixologiyası",
    author: "Gustav Le Bon",
    category: "Psixologiya",
    price: 20,
    image: "https://qanun.az/cdn/shop/files/a8a813da44b67a7ba4cd36b607a126ff.jpg?v=1789161503&width=900",
    description:
      "İnsan davranışlarını, düşüncələrini və emosiyalarını anlamağa kömək edən kitab.",
    quantity: 1,
  },
  {
    id: 3,
    title: "Şərq Ekspresində Qətl",
    author: "Agatha Christie",
    category: "Detektiv",
    price: 18,
    image: "https://cdn.insales-shop.ru/images/products/1/126/996515966/SHERQ_EKSPRESINDE_QETL_qapaq_Curved_21v.jpg",
    description:
      "Oxucunu sirli hadisələr və gözlənilməz məqamlarla dolu bir dünyaya aparan əsər.",
    quantity: 1,
  },
];

function Home() {
  const [addedBookId, setAddedBookId] = useState<number | null>(null);

  function handleAddToCart(book: CartBook) {
    const cart: CartBook[] = JSON.parse(
      localStorage.getItem("cart") || "[]"
    );

    const existingBook = cart.find(
      (item) => item.id === book.id
    );

    if (existingBook) {
      existingBook.quantity += 1;
    } else {
      cart.push({
        ...book,
        quantity: 1,
      });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    setAddedBookId(book.id);
  }

  return (
    <div className="w-full overflow-x-hidden">
      <main>
      
{/* Hero Section */}
<section
  id="home"
  className="relative isolate flex min-h-155 w-full flex-col overflow-hidden bg-[#f1dfc3] md:min-h-162.5 md:flex-row md:items-center"
>
  {/* Library Image */}
  <div className="relative h-64 w-full shrink-0 md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[75%]">
    <img
      src="/hero-library.jpg"
      alt="Kitablarla dolu kitabxana"
      className="h-full w-full object-cover object-center"
    />

    {/* Desktop Color transition */}
    <div className="absolute inset-0 hidden bg-gradient-to-r from-[#f1dfc3] from-0% via-[#f1dfc3]/70 via-12% via-[#f1dfc3]/25 via-28% to-transparent to-48% md:block" />

    {/* Mobile overlay */}
    <div className="absolute inset-0 bg-[#f1dfc3]/20 md:hidden" />
  </div>

  {/* Decorative Book Illustrations */}

  {/* Top Left Book */}
  <div className="pointer-events-none absolute -left-7 -top-8 z-5 hidden opacity-40 md:block">
    <svg viewBox="0 0 220 160" width="220" fill="none">
      <path
        d="M8 35 Q65 0 110 48 Q155 0 212 30 L212 125 Q155 100 110 145 Q65 100 8 125 Z"
        stroke="#b99570"
        strokeWidth="3"
      />
      <path
        d="M110 48 V145 M25 48 Q65 35 92 58 M25 72 Q65 59 92 82 M25 96 Q65 83 92 106 M128 58 Q165 35 195 43 M128 82 Q165 59 195 67 M128 106 Q165 83 195 91"
        stroke="#b99570"
        strokeWidth="2"
      />
    </svg>
  </div>

  {/* Bottom Left Book */}
  <div className="pointer-events-none absolute -bottom-10 -left-8 z-5 hidden opacity-35 md:block">
    <svg viewBox="0 0 220 160" width="220" fill="none">
      <path
        d="M8 35 Q65 0 110 48 Q155 0 212 30 L212 125 Q155 100 110 145 Q65 100 8 125 Z"
        stroke="#b99570"
        strokeWidth="3"
      />
      <path
        d="M110 48 V145 M25 48 Q65 35 92 58 M25 72 Q65 59 92 82 M25 96 Q65 83 92 106 M128 58 Q165 35 195 43 M128 82 Q165 59 195 67 M128 106 Q165 83 195 91"
        stroke="#b99570"
        strokeWidth="2"
      />
    </svg>
  </div>

  {/* Bottom Right Book */}
  <div className="pointer-events-none absolute -bottom-8 right-[34%] z-5 hidden opacity-35 lg:block">
    <svg viewBox="0 0 220 160" width="200" fill="none">
      <path
        d="M8 35 Q65 0 110 48 Q155 0 212 30 L212 125 Q155 100 110 145 Q65 100 8 125 Z"
        stroke="#b99570"
        strokeWidth="3"
      />
      <path
        d="M110 48 V145 M25 48 Q65 35 92 58 M25 72 Q65 59 92 82 M25 96 Q65 83 92 106 M128 58 Q165 35 195 43 M128 82 Q165 59 195 67 M128 106 Q165 83 195 91"
        stroke="#b99570"
        strokeWidth="2"
      />
    </svg>
  </div>

  {/* Content */}
  <div className="relative z-10 mx-auto flex w-full max-w-7xl px-5 py-10 sm:px-10 md:px-12 md:py-12 lg:px-16">
    <div className="flex w-full flex-col items-center gap-5 text-center md:w-[58%] md:items-start md:gap-6 md:text-left">

      <span className="inline-flex items-center gap-2 rounded-full bg-[#eecfa2] px-5 py-3 text-sm font-semibold text-[#4b3028]">
        <span className="text-xl">📖</span>
        Kitabsevərlərin ünvanı
      </span>

      <h2 className="w-full max-w-250 font-serif text-4xl font-black leading-[1.1] tracking-[-0.045em] text-[#4b3028] sm:text-5xl md:text-8xl lg:text-[100px] xl:text-[110px]">
        Kitablarla yeni dünyalar kəşf et!
      </h2>

      <p className="max-w-xl text-sm font-medium leading-[1.7] text-[#4b3028] sm:text-base md:text-lg lg:text-xl">
        Sevdiyin kitabları bir ünvanda tap. Yeni biliklər
        qazan, fərqli dünyaları kəşf et və oxumağın
        zövqünü bizimlə yaşa!
      </p>

      <Link
        to="/books"
        className="inline-flex items-center gap-3 rounded-full bg-[#4b3028] px-9 py-4 text-base font-semibold text-[#f8ead5] shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-[#654638]"
      >
        Kitabları kəşf et
        <span className="text-xl">→</span>
      </Link>

      <p className="text-sm italic font-medium text-[#4b3028] sm:text-base lg:text-lg">
        Oxu, öyrən və öz dünyanı yarat!
      </p>

    </div>
  </div>
</section>


        {/* Categories */}
<section
  id="categories"
  className="w-full bg-[#f7f0e7] px-4 py-14 sm:px-8 sm:py-16 md:px-12 md:py-20"
>
  <div className="mx-auto max-w-6xl">
    <div className="mb-12 text-center sm:mb-14">
      <span className="text-sm font-bold tracking-widest text-[#5b4b3e] uppercase sm:text-base">
        Kateqoriyalar
      </span>

      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl md:text-5xl">
        Sevimli janrını seç!
      </h2>

      <p className="mt-3 text-base font-medium text-gray-600 sm:text-lg">
        Hər zövqə uyğun kitablar səni gözləyir.
      </p>
    </div>

    <div className="grid grid-cols-2 gap-5 sm:gap-6 lg:grid-cols-4 lg:gap-7">
      {/* Roman */}
      <Link
        to="/books?category=Roman"
        className="group flex min-w-0 flex-col items-center text-center focus:outline-none"
      >
        <div className="flex aspect-[1.55/1] w-full items-center justify-center rounded-2xl bg-[#264233] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[10px_10px_20px_-4px_rgba(0,0,0,0.28)]">
          <svg
            className="h-16 w-16 text-white sm:h-20 sm:w-20"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 18c6.5-2.5 14-2.5 20 2v28c-6-4.5-13.5-4.5-20-2V18z" />
            <path d="M52 18c-6.5-2.5-14-2.5-20 2v28c6-4.5 13.5-4.5 20-2V18z" />
            <path d="M44 13c2 4 1.5 8.5-2 11.5" />
            <path d="M46 17c3.5.5 6 2.5 7 5" />
          </svg>
        </div>

        <h3 className="mt-4 text-base font-extrabold tracking-wider text-gray-900 uppercase sm:text-lg">
          Roman
        </h3>
        <span className="mt-1 inline-flex items-center text-xs font-semibold text-[#6b5e51] transition group-hover:text-gray-900 group-hover:underline sm:text-sm">
          Kəşf et <span className="ml-1">→</span>
        </span>
      </Link>

      {/* Detektiv */}
      <Link
        to="/books?category=Detektiv"
        className="group flex min-w-0 flex-col items-center text-center focus:outline-none"
      >
        <div className="flex aspect-[1.55/1] w-full items-center justify-center rounded-2xl bg-[#c1864a] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[10px_10px_20px_-4px_rgba(0,0,0,0.28)]">
          <svg
            className="h-16 w-16 text-white sm:h-20 sm:w-20"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="28" cy="28" r="13" />
            <circle cx="28" cy="28" r="8.5" />
            <path d="M37.5 37.5L51 51" />
            <path d="M46.5 46.5L51 51" strokeWidth="3.2" />
          </svg>
        </div>

        <h3 className="mt-4 text-base font-extrabold tracking-wider text-gray-900 uppercase sm:text-lg">
          Detektiv
        </h3>
        <span className="mt-1 inline-flex items-center text-xs font-semibold text-[#6b5e51] transition group-hover:text-gray-900 group-hover:underline sm:text-sm">
          Kəşf et <span className="ml-1">→</span>
        </span>
      </Link>

      {/* Fantastika */}
      <Link
        to="/books?category=Fantastika"
        className="group flex min-w-0 flex-col items-center text-center focus:outline-none"
      >
        <div className="flex aspect-[1.55/1] w-full items-center justify-center rounded-2xl bg-[#a85333] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[10px_10px_20px_-4px_rgba(0,0,0,0.28)]">
          <svg
            className="h-16 w-16 text-white sm:h-20 sm:w-20"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="32" cy="32" r="11" />
            <path d="M13 38c6 4 23 3 38-6" />
            <path d="M17 22l1.5 3.5L22 27l-3.5 1.5L17 32l-1.5-3.5L12 27l3.5-1.5L17 22z" />
            <circle cx="47" cy="18" r="1.5" fill="currentColor" />
          </svg>
        </div>

        <h3 className="mt-4 text-base font-extrabold tracking-wider text-gray-900 uppercase sm:text-lg">
          Fantastika
        </h3>
        <span className="mt-1 inline-flex items-center text-xs font-semibold text-[#6b5e51] transition group-hover:text-gray-900 group-hover:underline sm:text-sm">
          Kəşf et <span className="ml-1">→</span>
        </span>
      </Link>

      {/* Psixologiya */}
      <Link
        to="/books?category=Psixologiya"
        className="group flex min-w-0 flex-col items-center text-center focus:outline-none"
      >
        <div className="flex aspect-[1.55/1] w-full items-center justify-center rounded-2xl bg-[#132238] transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-[10px_10px_20px_-4px_rgba(0,0,0,0.28)]">
          <svg
            className="h-16 w-16 text-white sm:h-20 sm:w-20"
            viewBox="0 0 64 64"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M32 14c-8.5 0-14 5.8-14 13.8 0 4.6 2 8.2 4.5 11.2 1.6 1.9 2.5 4.2 2.5 7v4h14v-3.5c0-2.5 1.3-4.6 3.5-5.8 4.2-2.3 6.5-6.1 6.5-11.9C46 19.8 40.5 14 32 14z" />
            <path d="M26 28c0-3 2.5-5.5 5.5-5.5 2.3 0 4.2 1.3 5 3.3 2.2.3 3.5 2.1 3.5 4.2 0 2.5-2 4.5-4.5 4.5h-7c-2.2 0-4-1.8-4-4 0-1.4.7-2.2 1.5-2.5z" />
            <path d="M26 54h12" />
          </svg>
        </div>

        <h3 className="mt-4 text-base font-extrabold tracking-wider text-gray-900 uppercase sm:text-lg">
          Psixologiya
        </h3>
        <span className="mt-1 inline-flex items-center text-xs font-semibold text-[#6b5e51] transition group-hover:text-gray-900 group-hover:underline sm:text-sm">
          Kəşf et <span className="ml-1">→</span>
        </span>
      </Link>
    </div>
  </div>
</section>

      {/* Featured Books */}
      <section
        id="books"
        className="w-full bg-[#F5EFE6] px-4 py-14 sm:px-8 sm:py-16 md:px-12 md:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center sm:mb-14">
            <span className="text-sm font-bold tracking-widest text-[#6e4f3a] uppercase sm:text-base">
              Kitab kolleksiyamız
            </span>

            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#3b281e] sm:text-4xl md:text-5xl">
              Populyar kitablar
            </h2>

            <p className="mt-3 text-base font-medium text-[#5c4636] sm:text-lg">
              Oxucularımızın ən çox sevdiyi kitablarla tanış ol.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {featuredBooks.map((book) => {
              const isAdded = addedBookId === book.id;

              const categoryColorMap: Record<string, string> = {
                Roman: "text-[#264233]",
                Detektiv: "text-[#9c642c]",
                Fantastika: "text-[#a85333]",
                Psixologiya: "text-[#3b281e]",
              };

              const categoryTextClass =
                categoryColorMap[book.category] ?? "text-[#4a3525]";

              return (
                <article
                  key={book.id}
                  className="group flex min-w-0 flex-col justify-between rounded-2xl border border-[#e3d6c3] bg-[#FFFDF9] p-4 shadow-sm sm:p-5"
                >
                  <div>
                    <div className="flex h-72 w-full items-center justify-center rounded-xl bg-[#F5EFE6] p-4 sm:h-80">
                      <img
                        src={book.image}
                        alt={book.title}
                        className="h-full w-full object-contain drop-shadow-[8px_6px_12px_rgba(59,40,30,0.24)] transition-all duration-300 group-hover:scale-[1.03]"
                      />
                    </div>

                    <div className="pt-5 pb-4">
                      <span
                        className={`text-xs font-bold tracking-[0.16em] uppercase ${categoryTextClass}`}
                      >
                        {book.category}
                      </span>

                      <h3 className="mt-2.5 wrap-break-word text-xl font-extrabold leading-snug text-[#3b281e] sm:text-2xl">
                        {book.title}
                      </h3>

                      <p className="mt-1.5 text-sm font-medium text-[#6e5847] sm:text-base">
                        {book.author}
                      </p>
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#ece2d3] pt-4">
                    <span className="text-lg font-extrabold tracking-tight text-[#3b281e] sm:text-xl">
                      {book.price} AZN
                    </span>

                    <button
                      type="button"
                      onClick={() => handleAddToCart(book)}
                      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition sm:px-5 ${
                        isAdded
                          ? "bg-[#264233] text-[#F5EFE6]"
                          : "bg-[#3b281e] text-[#F5EFE6] hover:bg-[#573c2d]"
                      }`}
                    >
                      {isAdded ? "Əlavə edildi ✓" : "Səbətə əlavə et"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;