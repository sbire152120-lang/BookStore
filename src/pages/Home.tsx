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
  className="flex w-full flex-col items-center justify-between gap-8 bg-[#f1dfc3] px-4 py-10 sm:px-8 sm:py-14 md:flex-row md:gap-10 md:px-12 md:py-16 lg:gap-14"
>
  {/* Text */}
  <div className="w-full min-w-0 max-w-xl text-center md:flex-1 md:text-left">
    <span className="mb-5 inline-block rounded-full bg-[#eecfa2] px-4 py-2 text-xs font-semibold text-[#2b1c17] sm:text-sm">
      Kitabsevərlərin ünvanı
    </span>

    <h2 className="mb-5 wrap-break-word text-3xl font-bold leading-tight text-gray-900 sm:text-4xl lg:text-5xl xl:text-6xl">
      Kitablarla yeni dünyalar kəşf et!
    </h2>

    <p className="mx-auto mb-7 max-w-lg text-sm leading-7 text-gray-600 sm:text-base md:mx-0 lg:text-lg">
      Sevdiyin kitabları bir ünvanda tap. Yeni biliklər
      qazan, fərqli dünyaları kəşf et və oxumağın
      zövqünü bizimlə yaşa!
    </p>

    <Link
      to="/books"
      className="inline-block rounded-lg bg-[#2b1c17] px-6 py-3 text-sm font-semibold text-[#eedabb] transition duration-300 hover:bg-[#493329] sm:px-7 sm:text-base"
    >
      Kitabları kəşf et →
    </Link>

    <p className="mt-5 text-xs text-gray-500 sm:text-sm">
      Oxu, öyrən və öz dünyanı yarat!
    </p>
  </div>

  {/* Image */}
  <div className="w-full min-w-0 max-w-xl md:flex-1">
    <img
      src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000"
      alt="Kitablarla dolu kitabxana"
      className="h-60 w-full rounded-2xl object-cover shadow-xl sm:h-80 md:h-96"
    />
  </div>
</section>


        {/* Categories */}
        <section
          id="categories"
          className="w-full bg-[#F5EFE6] px-4 py-14 sm:px-8 sm:py-16 md:px-12 md:py-20"
        >
          <div className="mb-10 text-center sm:mb-12">
            <span className="font-semibold text-blue-600">
              Kateqoriyalar
            </span>

            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
              Sevimli janrını seç!
            </h2>

            <p className="mt-3 text-sm text-gray-500 sm:text-base">
              Hər zövqə uyğun kitablar səni gözləyir.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            <Link
              to="/books"
              className="flex min-w-0 flex-col items-center justify-center rounded-2xl bg-blue-100 px-3 py-7 text-center transition hover:-translate-y-1 hover:shadow-xl sm:p-6 md:p-8"
            >
              <h3 className="text-xl font-bold text-blue-800 sm:text-2xl">
                Roman
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
                Maraqlı hekayələr və əsərlər
              </p>
            </Link>

            <Link
              to="/books"
              className="flex min-w-0 flex-col items-center justify-center rounded-2xl bg-purple-100 px-3 py-7 text-center transition hover:-translate-y-1 hover:shadow-xl sm:p-6 md:p-8"
            >
              <h3 className="text-xl font-bold text-purple-800 sm:text-2xl">
                Detektiv
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
                Sirli və həyəcanlı hadisələr
              </p>
            </Link>

            <Link
              to="/books"
              className="flex min-w-0 flex-col items-center justify-center rounded-2xl bg-orange-100 px-3 py-7 text-center transition hover:-translate-y-1 hover:shadow-xl sm:p-6 md:p-8"
            >
              <h3 className="text-xl font-bold text-orange-800 sm:text-2xl">
                Fantastika
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
                Xəyali və fərqli dünyalar
              </p>
            </Link>

            <Link
              to="/books"
              className="flex min-w-0 flex-col items-center justify-center rounded-2xl bg-green-100 px-3 py-7 text-center transition hover:-translate-y-1 hover:shadow-xl sm:p-6 md:p-8"
            >
              <h3 className="text-xl font-bold text-green-800 sm:text-2xl">
                Psixologiya
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-600 sm:text-base">
                İnsan və düşüncə dünyası
              </p>
            </Link>
          </div>
        </section>

        {/* Featured Books */}
        <section
          id="books"
          className="w-full bg-[#F5EFE6] px-4 py-14 sm:px-8 sm:py-16 md:px-12 md:py-20"
        >
          <div className="mb-10 text-center sm:mb-12">
            <span className="font-semibold text-blue-600">
              Kitab kolleksiyamız
            </span>

            <h2 className="mt-3 text-2xl font-bold text-gray-900 sm:text-3xl md:text-4xl">
              Populyar kitablar
            </h2>

            <p className="mt-3 text-sm text-gray-500 sm:text-base">
              Oxucularımızın ən çox sevdiyi kitablarla tanış ol.
            </p>
          </div>

          <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {featuredBooks.map((book) => (
              <article
                key={book.id}
                className="min-w-0 overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex h-80 w-full items-center justify-center bg-[#F5EFE6] p-3 sm:h-96">
                  <img
                    src={book.image}
                    alt={book.title}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="p-5 sm:p-6">
                  <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                    {book.category}
                  </span>

                  <h3 className="mt-4 wrap-break-word text-xl font-bold text-gray-900 sm:text-2xl">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500 sm:text-base">
                    Müəllif: {book.author}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-lg font-bold text-blue-600 sm:text-xl">
                      {book.price} AZN
                    </span>

                    <button
                      onClick={() => handleAddToCart(book)}
                      className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 sm:px-5 sm:text-base"
                    >
                      {addedBookId === book.id
                        ? "Əlavə edildi ✓"
                        : "Səbətə əlavə et"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default Home;