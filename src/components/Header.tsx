import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function Header() {
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadProfile = async (userId: string) => {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role")
        .eq("id", userId)
        .single();

      setUserName(profile?.full_name || "");
      setIsAdmin(profile?.role === "admin");
    };

    const loadSession = async () => {
      const { data: { session } } =
        await supabase.auth.getSession();

      setUser(session?.user ?? null);

      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setUserName("");
        setIsAdmin(false);
      }
    };

    loadSession();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setUser(session?.user ?? null);

        if (session?.user) {
          setTimeout(() => {
            loadProfile(session.user.id);
          }, 0);
        } else {
          setUserName("");
          setIsAdmin(false);
        }
      });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Çıxış zamanı xəta baş verdi!");
      return;
    }

    localStorage.removeItem("currentUser");
    setUser(null);
    setUserName("");
    setIsAdmin(false);
    navigate("/login");
  };

  return (
    <header className="flex items-center justify-between bg-[#4B3028] px-8 py-5 text-white">
      <Link to="/" className="text-2xl font-bold">
        BookStore
      </Link>

      <nav className="flex gap-6">
        <Link to="/">Ana səhifə</Link>
        <Link to="/#categories">Kateqoriyalar</Link>
        <Link to="/books">Kitablar</Link>
        <Link to="/#footer">Əlaqə</Link>
      </nav>

      <div className="flex items-center gap-3">
        {user ? (
          <>
            <span>{userName || user.email}</span>

            {isAdmin && (
              <Link to="/admin">Admin paneli</Link>
            )}

            <Link to="/profile">Profil</Link>

            <Link
              to="/cart"
              className="rounded bg-[#2b1c17] px-4 py-2"
            >
              Səbət
            </Link>

            <button
              onClick={handleLogout}
              className="rounded bg-[#F5EFE6] px-4 py-2 text-gray-900"
            >
              Çıxış
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="rounded bg-[#F5EFE6] px-4 py-2 text-gray-900"
            >
              Login
            </Link>

            <Link
              to="/register"
              className="rounded bg-[#2b1c17] px-4 py-2"
            >
              Qeydiyyat
            </Link>

            <Link
              to="/cart"
              className="rounded bg-[#2b1c17] px-4 py-2"
            >
              Səbət
            </Link>
          </>
        )}
      </div>
    </header>
  );
}

export default Header;