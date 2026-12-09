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
    <div className="min-h-screen bg-[#F5EFE6] flex flex-col md:flex-row">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#4B3028] text-white p-6">
        <h1 className="text-2xl font-bold mb-10">
          BookStore Admin
        </h1>

        <nav className="space-y-3">
          {["Dashboard", "Kitablar", "Sifarişlər", "İstifadəçilər"].map(
            (item) => (
              <button
                key={item}
                onClick={() => {
                  setActivePage(item);
                  resetForm();
                }}
                className={`w-full text-left p-3 rounded-lg transition ${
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
          className="block mt-10 p-3 rounded-lg hover:bg-[#654536]"
        >
          Ana səhifəyə qayıt
        </Link>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-[#4B3028]">
              {isFormOpen
                ? editingId
                  ? "Kitabı redaktə et"
                  : "Yeni kitab əlavə et"
                : activePage}
            </h2>

            <p className="text-gray-500 mt-2">
              BookStore idarəetmə paneli
            </p>
          </div>

          <div className="bg-white rounded-full px-5 py-3 text-[#4B3028] font-semibold">
            Admin
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Dashboard */}
        {activePage === "Dashboard" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500">Ümumi kitablar</p>
                <h3 className="text-3xl font-bold text-[#4B3028] mt-3">
                  {isLoading ? "..." : books.length}
                </h3>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500">Sifarişlər</p>
                <h3 className="text-3xl font-bold text-[#4B3028] mt-3">
                  {orders.length}
                </h3>
              </div>

              <div className="bg-white p-6 rounded-2xl shadow-sm">
                <p className="text-gray-500">İstifadəçilər</p>
                <h3 className="text-3xl font-bold text-[#4B3028] mt-3">
                  {users.length}
                </h3>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-6 mt-8 shadow-sm">
              <h3 className="text-xl font-bold text-[#4B3028] mb-4">
                Xoş gəlmisiniz!
              </h3>

              <p className="text-gray-600">
                Buradan BookStore saytının kitablarını idarə edə bilərsiniz.
              </p>
            </div>
          </>
        )}

        {/* Books */}
        {activePage === "Kitablar" && (
          <div className="bg-white rounded-2xl p-6 shadow-sm">

            {isLoading ? (
              <p className="text-center py-10 text-gray-500">
                Kitablar yüklənir...
              </p>
            ) : !isFormOpen ? (
              <>
                <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                  <h3 className="text-xl font-bold text-[#4B3028]">
                    Kitabların idarə edilməsi
                  </h3>

                  <button
                    onClick={() => setIsFormOpen(true)}
                    className="bg-[#4B3028] text-white px-5 py-3 rounded-lg hover:bg-[#654536]"
                  >
                    + Kitab əlavə et
                  </button>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b text-gray-500">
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
                                className="w-12 h-16 rounded object-cover"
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
                                className="bg-[#E8D8C5] text-[#4B3028] px-3 py-2 rounded-lg"
                              >
                                Redaktə
                              </button>

                              <button
                                onClick={() => handleDelete(book.id)}
                                className="bg-red-100 text-red-700 px-3 py-2 rounded-lg"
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
                    <p className="text-center py-8 text-gray-500">
                      Hələlik kitab yoxdur.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">

                <h3 className="text-xl font-bold text-[#4B3028]">
                  {editingId ? "Kitabı redaktə et" : "Yeni kitab məlumatları"}
                </h3>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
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
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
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
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
                    Kateqoriya
                  </label>

                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  >
                    <option>Roman</option>
                    <option>Detektiv</option>
                    <option>Fantastika</option>
                    <option>Psixologiya</option>
                  </select>
                </div>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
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
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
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
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  />
                </div>

                <div>
                  <label className="block mb-2 text-[#4B3028]">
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
                    className="w-full border rounded-lg p-3 outline-none focus:border-[#98765B]"
                  />
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="bg-[#4B3028] text-white px-6 py-3 rounded-lg hover:bg-[#654536] disabled:opacity-50"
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
                    className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg"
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
          <div className="bg-white rounded-2xl p-6 shadow-sm">

            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-[#4B3028]">
                Sifarişlərin idarə edilməsi
              </h3>

              <span className="bg-[#F5EFE6] px-4 py-2 rounded-lg font-semibold text-[#4B3028]">
                Ümumi: {orders.length}
              </span>
            </div>

            {orders.length === 0 ? (
              <p className="py-10 text-center text-gray-500">
                Hələlik sifariş yoxdur.
              </p>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div key={order.id} className="border rounded-xl p-5">

                    <div className="flex flex-wrap justify-between gap-4 border-b pb-4">
                      <div>
                        <h4 className="text-lg font-bold text-[#4B3028]">
                          Sifariş #{order.id}
                        </h4>

                        <p className="text-sm text-gray-500 mt-1">
                          {new Date(order.created_at).toLocaleString("az-AZ")}
                        </p>
                      </div>

                      <div>
                        <span className="text-sm text-gray-500">
                          Status
                        </span>

                        <select
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value)
                          }
                          className="block mt-1 border rounded-lg p-2 text-[#4B3028]"
                        >
                          <option value="pending">Gözləmədə</option>
                          <option value="confirmed">Təsdiqləndi</option>
                          <option value="delivered">Çatdırıldı</option>
                          <option value="cancelled">Ləğv edildi</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2 py-5">
                      <div>
                        <h5 className="font-bold text-[#4B3028] mb-2">
                          Müştəri məlumatları
                        </h5>

                        <p className="text-gray-600">
  Ad: {order.customer_name}
</p>

<p className="text-gray-600">
  Telefon: {order.phone}
</p>

<p className="text-gray-600">
  İstifadəçi ID: {order.user_id}
</p>
                      </div>

                      <div>
                        <h5 className="font-bold text-[#4B3028] mb-2">
                          Çatdırılma ünvanı
                        </h5>

                        <p className="text-gray-600">
                          {order.address}
                        </p>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h5 className="font-bold text-[#4B3028] mb-3">
                        Sifariş edilən kitablar
                      </h5>

                      {order.order_items.map((book) => (
                        <div
                          key={book.id}
                          className="flex justify-between gap-3 py-2 text-gray-600"
                        >
                          <span>
                            {book.book_title} × {book.quantity}
                          </span>

                          <span className="font-semibold">
                            {Number(book.unit_price) * book.quantity} AZN
                          </span>
                        </div>
                      ))}

                      <div className="flex justify-between border-t mt-4 pt-4">
                        <span className="font-bold text-[#4B3028]">
                          Ümumi məbləğ
                        </span>

                        <span className="text-xl font-bold text-[#4B3028]">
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
          <div className="bg-white rounded-2xl p-6 shadow-sm">
            <h3 className="text-xl font-bold text-[#4B3028] mb-6">
              İstifadəçilər
            </h3>

            {users.length === 0 ? (
              <p className="text-center py-8 text-gray-500">
                Hələlik istifadəçi yoxdur.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b text-gray-500">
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