import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { getBooks, saveBooks, type Book } from "../data/books";
import {
  migrateLocalBooksIfEmpty,
  addBook,
  updateBook,
  deleteBook,
} from "../services/booksService";
import { supabase } from "../utils/supabase";

type OrderItem = {
  id: string;
  order_id: string;
  book_id: string | null;
  book_title: string;
  quantity: number;
  unit_price: number;
};

type Order = {
  id: string;
  user_id: string;
  customer_name: string;
  phone: string;
  address: string;
  total: number;
  status: string;
  created_at: string;
  order_items: OrderItem[];
};

function AdminDashboard() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [books, setBooks] = useState<Book[]>(getBooks);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const [users] = useState<
    { id: string; name: string; email: string }[]
  >(() => JSON.parse(localStorage.getItem("users") || "[]"));

  const [orders, setOrders] = useState<Order[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    author: "",
    category: "Roman",
    price: "",
    image: "",
    description: "",
  });

  // Kitabları Supabase-dən yüklə
  useEffect(() => {
    async function loadBooks() {
      try {
        setError("");
        const data = await migrateLocalBooksIfEmpty();
        setBooks(data);
        saveBooks(data);
      } catch (err) {
        console.error("Kitabları yükləmək mümkün olmadı:", err);
        setError(
          "Kitabları yükləmək mümkün olmadı. Supabase bağlantısını yoxlayın."
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadBooks();
  }, []);

  // Sifarişləri Supabase-dən yüklə
useEffect(() => {
  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Sifariş xətası:", error);
      setError("Sifarişləri yükləmək mümkün olmadı.");
      return;
    }

    setOrders((data ?? []) as Order[]);
  }

  loadOrders();
}, []);

  // Sifariş statusunu dəyiş
  const updateOrderStatus = async (id: string, status: string) => {
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", id);

  if (error) {
    console.error("Status dəyişmə xətası:", error);
    setError("Sifariş statusunu dəyişmək mümkün olmadı.");
    return;
  }

  setOrders((prev) =>
    prev.map((order) =>
      order.id === id ? { ...order, status } : order
    )
  );
};

  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      category: "Roman",
      price: "",
      image: "",
      description: "",
    });

    setEditingId(null);
    setIsFormOpen(false);
  };

  // Kitab əlavə et və ya redaktə et
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const isEditing = editingId !== null;

    const bookData: Book = {
      id: editingId ?? Date.now().toString(),
      title: formData.title.trim().normalize("NFC"),
      author: formData.author.trim(),
      category: formData.category,
      price: Number(formData.price),
      image: formData.image.trim(),
      description: formData.description.trim(),
    };

     const { data: { session }, error: sessionError } =
  await supabase.auth.getSession();

console.log("Supabase sessiyası:", !!session);
console.log("İstifadəçi ID:", session?.user.id);
console.log("Sessiya xətası:", sessionError);

    try {
      setIsSaving(true);
      setError("");

      if (isEditing) {
        const updatedBook = await updateBook(bookData);

        const updatedBooks = books.map((book) =>
          book.id === editingId ? updatedBook : book
        );

        setBooks(updatedBooks);
        saveBooks(updatedBooks);
      } else {
        const newBook = await addBook(bookData);

        const updatedBooks = [...books, newBook];

        setBooks(updatedBooks);
        saveBooks(updatedBooks);
      }

      resetForm();

      alert(isEditing ? "Kitab yeniləndi!" : "Yeni kitab əlavə edildi!");
    } catch (err) {
      console.error("Kitab əməliyyatı uğursuz oldu:", err);
      setError(
        "Əməliyyat uğursuz oldu. Supabase cədvəl icazələrini yoxlayın."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Kitabı redaktə et
  const handleEdit = (book: Book) => {
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      price: book.price.toString(),
      image: book.image,
      description: book.description,
    });

    setEditingId(book.id);
    setIsFormOpen(true);
  };

  // Kitabı sil
  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Bu kitabı silmək istədiyinizə əminsiniz?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteBook(id);

      const updatedBooks = books.filter((book) => book.id !== id);

      setBooks(updatedBooks);
      saveBooks(updatedBooks);

      alert("Kitab uğurla silindi!");
    } catch (err) {
      console.error("Kitabı silmək mümkün olmadı:", err);
      setError(
        "Kitabı silmək mümkün olmadı. Supabase icazələrini yoxlayın."
      );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5EFE6] md:flex-row">

      {/* Sidebar */}
      <aside className="w-full shrink-0 bg-[#4B3028] p-4 text-white sm:p-6 md:w-64">
        <h1 className="mb-5 text-xl font-bold sm:mb-8 sm:text-2xl md:mb-10">
          BookStore Admin
        </h1>

        <nav className="flex gap-2 overflow-x-auto pb-2 md:flex-col md:gap-0 md:space-y-3 md:overflow-visible md:pb-0">
          {["Dashboard", "Kitablar", "Sifarişlər", "İstifadəçilər"].map(
            (item) => (
              <button
                key={item}
                onClick={() => {
                  setActivePage(item);
                  resetForm();
                }}
                className={`min-w-max rounded-lg p-3 text-left text-sm transition sm:text-base md:w-full ${
                  activePage === item
                    ? "bg-[#98765B]"
                    : "hover:bg-[#654536]"
                }`}
              >
                {item}
              </button>
            )
          )}
        </nav>

        <Link
          to="/"
          className="mt-4 block rounded-lg p-3 text-sm hover:bg-[#654536] sm:mt-6 sm:text-base md:mt-10"
        >
          Ana səhifəyə qayıt
        </Link>
      </aside>


            {/* Main Content */}
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">

        <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:mb-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-bold text-[#4B3028] sm:text-3xl">
              {isFormOpen
                ? editingId
                  ? "Kitabı redaktə et"
                  : "Yeni kitab əlavə et"
                : activePage}
            </h2>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              BookStore idarəetmə paneli
            </p>
          </div>

          <div className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#4B3028] sm:text-base">
            Admin
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 p-4 text-sm text-red-700 sm:text-base">
            {error}
          </div>
        )}

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
              <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                <p className="text-sm text-gray-500 sm:text-base">Ümumi kitablar</p>
                <h3 className="mt-3 text-2xl font-bold text-[#4B3028] sm:text-3xl">
                  {isLoading ? "..." : books.length}
                </h3>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                <p className="text-sm text-gray-500 sm:text-base">Sifarişlər</p>
                <h3 className="mt-3 text-2xl font-bold text-[#4B3028] sm:text-3xl">
                  {orders.length}
                </h3>
              </div>

              <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
                <p className="text-sm text-gray-500 sm:text-base">İstifadəçilər</p>
                <h3 className="mt-3 text-2xl font-bold text-[#4B3028] sm:text-3xl">
                  {users.length}
                </h3>
              </div>
            </div>

            <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm sm:mt-8 sm:p-6">
              <h3 className="mb-4 text-lg font-bold text-[#4B3028] sm:text-xl">
                Xoş gəlmisiniz!
              </h3>

              <p className="text-sm text-gray-600 sm:text-base">
                Buradan BookStore saytının kitablarını idarə edə bilərsiniz.
              </p>
            </div>
          </>
        )}


                {/* Books */}
        {activePage === "Kitablar" && (
          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">

            {isLoading ? (
              <p className="py-10 text-center text-gray-500">
                Kitablar yüklənir...
              </p>
            ) : !isFormOpen ? (
              <>
                <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                  <h3 className="text-lg font-bold text-[#4B3028] sm:text-xl">
                    Kitabların idarə edilməsi
                  </h3>

                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="w-full rounded-lg bg-[#4B3028] px-5 py-3 text-sm text-white hover:bg-[#654536] sm:w-auto sm:text-base"
                  >
                    + Kitab əlavə et
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-max text-left">
                    <thead>
                      <tr className="border-b text-sm text-gray-500">
                        <th className="p-3">Kitab</th>
                        <th className="p-3">Müəllif</th>
                        <th className="p-3">Qiymət</th>
                        <th className="p-3">Əməliyyatlar</th>
                      </tr>
                    </thead>

                    <tbody>
                      {books.map((book) => (
                        <tr key={book.id} className="border-b">
                          <td className="p-3">
                            <div className="flex items-center gap-3">
                              <img
                                src={book.image}
                                alt={book.title}
                                className="h-16 w-12 shrink-0 rounded bg-[#F5EFE6] object-contain p-1"
                              />

                              <span className="font-semibold text-[#4B3028]">
                                {book.title}
                              </span>
                            </div>
                          </td>

                          <td className="p-3 text-gray-600">
                            {book.author}
                          </td>

                          <td className="p-3 font-semibold">
                            {book.price} AZN
                          </td>

                          <td className="p-3">
                            <div className="flex gap-2">
                              <button
                                onClick={() => handleEdit(book)}
                                className="rounded-lg bg-[#E8D8C5] px-3 py-2 text-sm text-[#4B3028]"
                              >
                                Redaktə
                              </button>

                              <button
                                onClick={() => handleDelete(book.id)}
                                className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700"
                              >
                                Sil
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {books.length === 0 && (
                    <p className="py-8 text-center text-gray-500">
                      Hələlik kitab yoxdur.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">

                <h3 className="text-lg font-bold text-[#4B3028] sm:text-xl">
                  {editingId ? "Kitabı redaktə et" : "Yeni kitab məlumatları"}
                </h3>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Kitabın adı
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="Kitabın adını daxil edin"
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Müəllif
                  </label>

                  <input
                    type="text"
                    required
                    value={formData.author}
                    onChange={(e) =>
                      setFormData({ ...formData, author: e.target.value })
                    }
                    placeholder="Müəllifin adını daxil edin"
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Kateqoriya
                  </label>

                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  >
                    <option>Roman</option>
                    <option>Detektiv</option>
                    <option>Fantastika</option>
                    <option>Psixologiya</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Qiymət (AZN)
                  </label>

                  <input
                    type="number"
                    required
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="Məsələn: 25"
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Kitab şəkli (URL)
                  </label>

                  <input
                    type="url"
                    required
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="Şəkil linkini daxil edin"
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-[#4B3028] sm:text-base">
                    Kitab haqqında məlumat
                  </label>

                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Kitab haqqında qısa məlumat"
                    rows={4}
                    className="w-full min-w-0 rounded-lg border p-3 text-sm outline-none focus:border-[#98765B] sm:text-base"
                  />
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="w-full rounded-lg bg-[#4B3028] px-6 py-3 text-sm text-white hover:bg-[#654536] disabled:opacity-50 sm:w-auto sm:text-base"
                  >
                    {isSaving
                      ? "Yadda saxlanılır..."
                      : editingId
                      ? "Dəyişiklikləri yadda saxla"
                      : "Kitabı əlavə et"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={isSaving}
                    className="w-full rounded-lg bg-gray-200 px-6 py-3 text-sm text-gray-700 sm:w-auto sm:text-base"
                  >
                    Ləğv et
                  </button>
                </div>
              </form>
            )}
          </div>
        )}


                {/* Orders */}
        {activePage === "Sifarişlər" && (
          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <h3 className="text-lg font-bold text-[#4B3028] sm:text-xl">
                Sifarişlərin idarə edilməsi
              </h3>

              <span className="rounded-lg bg-[#F5EFE6] px-4 py-2 text-sm font-semibold text-[#4B3028] sm:text-base">
                Ümumi: {orders.length}
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="py-10 text-center text-gray-500">
                Hələlik sifariş yoxdur.
              </p>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="rounded-xl border p-3 sm:p-5">

                    <div className="flex flex-col justify-between gap-4 border-b pb-4 sm:flex-row sm:flex-wrap">
                      <div>
                        <h4 className="text-base font-bold text-[#4B3028] sm:text-lg">
                          Sifariş #{order.id}
                        </h4>

                        <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                          {new Date(order.created_at).toLocaleString("az-AZ")}
                        </p>
                      </div>

                      <div className="w-full sm:w-auto">
                        <span className="text-sm text-gray-500">
                          Status
                        </span>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          className="mt-1 block w-full rounded-lg border p-2 text-sm text-[#4B3028] sm:w-auto sm:text-base"
                        >
                          <option value="pending">Gözləmədə</option>
                          <option value="confirmed">Təsdiqləndi</option>
                          <option value="delivered">Çatdırıldı</option>
                          <option value="cancelled">Ləğv edildi</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-5 py-5 md:grid-cols-2">
                      <div>
                        <h5 className="mb-2 font-bold text-[#4B3028]">
                          Müştəri məlumatları
                        </h5>

                        <p className="text-sm text-gray-600 sm:text-base">
                          Ad: {order.customer_name}
                        </p>

                        <p className="text-sm text-gray-600 sm:text-base">
                          Telefon: {order.phone}
                        </p>

                        <p className="text-xs text-gray-600 sm:text-sm">
                          İstifadəçi ID: {order.user_id}
                        </p>
                      </div>

                      <div>
                        <h5 className="mb-2 font-bold text-[#4B3028]">
                          Çatdırılma ünvanı
                        </h5>

                        <p className="text-sm text-gray-600 sm:text-base">
                          {order.address}
                        </p>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h5 className="mb-3 font-bold text-[#4B3028]">
                        Sifariş edilən kitablar
                      </h5>

                      {order.order_items.map((book) => (
                        <div
                          key={book.id}
                          className="flex flex-col justify-between gap-1 py-2 text-sm text-gray-600 sm:flex-row sm:gap-3 sm:text-base"
                        >
                          <span>
                            {book.book_title} × {book.quantity}
                          </span>

                          <span className="font-semibold">
                            {Number(book.unit_price) * book.quantity} AZN
                          </span>
                        </div>
                      ))}

                      <div className="mt-4 flex flex-col justify-between gap-2 border-t pt-4 sm:flex-row sm:items-center">
                        <span className="font-bold text-[#4B3028]">
                          Ümumi məbləğ
                        </span>

                        <span className="text-lg font-bold text-[#4B3028] sm:text-xl">
                          {order.total} AZN
                        </span>
                      </div>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users */}
        {activePage === "İstifadəçilər" && (
          <div className="rounded-2xl bg-white p-4 shadow-sm sm:p-6">
            <h3 className="mb-5 text-lg font-bold text-[#4B3028] sm:mb-6 sm:text-xl">
              İstifadəçilər
            </h3>

            {users.length === 0 ? (
              <p className="py-8 text-center text-gray-500">
                Hələlik istifadəçi yoxdur.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-max text-left">
                  <thead>
                    <tr className="border-b text-sm text-gray-500">
                      <th className="p-3">Ad</th>
                      <th className="p-3">Email</th>
                      <th className="p-3">ID</th>
                    </tr>
                  </thead>

                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="border-b">
                        <td className="p-3">{user.name}</td>
                        <td className="p-3">{user.email}</td>
                        <td className="p-3">{user.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;