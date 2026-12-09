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
    <div>
  

      <main>
        {/* Hero Section */}
        <section
          id="home"
          style={{ display: "flex", flexDirection: "row" }}
          className="min-h-137.5 items-center justify-between gap-12 bg-[#f1dfc3] px-12 py-16"
        >
          <div className="max-w-xl">
            <span className="mb-6 inline-block rounded-full bg-[#eecfa2] px-5 py-2 text-sm font-semibold text-[#2b1c17]">
              Kitabsevərlərin ünvanı
            </span>

            <h2 className="mb-6 text-5xl font-bold leading-tight text-gray-900">
              Kitablarla yeni dünyalar kəşf et!
            </h2>

            <p className="mb-8 text-lg leading-8 text-gray-600">
              Sevdiyin kitabları bir ünvanda tap. Yeni biliklər
              qazan, fərqli dünyaları kəşf et və oxumağın
              zövqünü bizimlə yaşa!
            </p>

            <Link
              to="/books"
              className="inline-block rounded-lg bg-[#2b1c17] px-8 py-4 font-semibold text-[#eedabb] transition duration-300 hover:bg-[#493329]"
            >
              Kitabları kəşf et →
            </Link>

            <p className="mt-6 text-sm text-gray-500">
              Oxu, öyrən və öz dünyanı yarat!
            </p>
          </div>

          <div className="flex-1">
            <img
              src="https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000"
              alt="Kitablarla dolu kitabxana"
              className="h-95 w-full rounded-2xl object-cover shadow-xl"
            />
          </div>
        </section>

        {/* Categories */}
        <section
          id="categories"
          className="bg-[#F5EFE6] px-12 py-20"
        >
          <div className="mb-12 text-center">
            <span className="font-semibold text-blue-600">
              Kateqoriyalar
            </span>

            <h2 className="mt-3 text-4xl font-bold text-gray-900">
              Sevimli janrını seç!
            </h2>

            <p className="mt-4 text-gray-500">
              Hər zövqə uyğun kitablar səni gözləyir.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-6">
            <Link
              to="/books"
              className="rounded-2xl bg-blue-100 p-8 text-center transition hover:-translate-y-2 hover:shadow-xl"
            >
              <h3 className="text-2xl font-bold text-blue-800">
                Roman
              </h3>
              <p className="mt-3 text-gray-600">
                Maraqlı hekayələr və əsərlər
              </p>
            </Link>

            <Link
              to="/books"
              className="rounded-2xl bg-purple-100 p-8 text-center transition hover:-translate-y-2 hover:shadow-xl"
            >
              <h3 className="text-2xl font-bold text-purple-800">
                Detektiv
              </h3>
              <p className="mt-3 text-gray-600">
                Sirli və həyəcanlı hadisələr
              </p>
            </Link>

            <Link
              to="/books"
              className="rounded-2xl bg-orange-100 p-8 text-center transition hover:-translate-y-2 hover:shadow-xl"
            >
              <h3 className="text-2xl font-bold text-orange-800">
                Fantastika
              </h3>
              <p className="mt-3 text-gray-600">
                Xəyali və fərqli dünyalar
              </p>
            </Link>

            <Link
              to="/books"
              className="rounded-2xl bg-green-100 p-8 text-center transition hover:-translate-y-2 hover:shadow-xl"
            >
              <h3 className="text-2xl font-bold text-green-800">
                Psixologiya
              </h3>
              <p className="mt-3 text-gray-600">
                İnsan və düşüncə dünyası
              </p>
            </Link>
          </div>
        </section>

        {/* Featured Books */}
        <section
          id="books"
          className="bg-[#F5EFE6] px-12 py-20"
        >
          <div className="mb-12 text-center">
            <span className="font-semibold text-blue-600">
              Kitab kolleksiyamız
            </span>

            <h2 className="mt-3 text-4xl font-bold text-gray-900">
              Populyar kitablar
            </h2>

            <p className="mt-4 text-gray-500">
              Oxucularımızın ən çox sevdiyi kitablarla tanış ol.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-8">
            {featuredBooks.map((book) => (
              <article
                key={book.id}
                className="overflow-hidden rounded-2xl bg-white shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl"
              >
                <img
                  src={book.image}
                  alt={book.title}
                  className="h-72 w-full object-cover"
                />

                <div className="p-6">
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
                    {book.category}
                  </span>

                  <h3 className="mt-4 text-2xl font-bold text-gray-900">
                    {book.title}
                  </h3>

                  <p className="mt-2 text-gray-500">
                    Müəllif: {book.author}
                  </p>

                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-xl font-bold text-blue-600">
                      {book.price} AZN
                    </span>

                    <button
                      onClick={() => handleAddToCart(book)}
                      className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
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