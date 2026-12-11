
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

function Header() {
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
      const {
        data: { session },
      } = await supabase.auth.getSession();

      setUser(session?.user ?? null);

      if (session?.user) {
        await loadProfile(session.user.id);
      } else {
        setUserName("");
        setIsAdmin(false);
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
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
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="w-full bg-[#4B3028] px-4 py-4 text-white sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-3">
        {/* Logo */}
        <Link to="/" className="shrink-0 text-2xl font-bold">
          BookStore
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/">Ana səhifə</Link>
          <Link to="/#categories">Kateqoriyalar</Link>
          <Link to="/books">Kitablar</Link>
          <Link to="/#footer">Əlaqə</Link>
        </nav>

        {/* Desktop account buttons */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="max-w-36 truncate">
                {userName || user.email}
              </span>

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

        {/* Mobile account dropdown */}
        <div className="relative md:hidden">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="rounded-lg bg-[#2b1c17] px-4 py-2 text-sm font-semibold"
          >
            {user ? "Hesabım" : "Login / Qeydiyyat / Səbət"} ☰
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 flex w-52 flex-col gap-3 rounded-lg bg-[#F5EFE6] p-4 text-gray-900 shadow-xl">
              {user ? (
                <>
                  <span className=" text-sm font-semibold">
                    {userName || user.email}
                  </span>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                    >
                      Admin paneli
                    </Link>
                  )}

                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                  >
                    Profil
                  </Link>

                  <Link
                    to="/cart"
                    onClick={() => setMenuOpen(false)}
                  >
                    Səbət
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="text-left font-semibold text-red-700"
                  >
                    Çıxış
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                  >
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                  >
                    Qeydiyyat
                  </Link>

                  <Link
                    to="/cart"
                    onClick={() => setMenuOpen(false)}
                  >
                    Səbət
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation */}
      <nav className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-3 border-t border-white/20 pt-4 text-sm sm:gap-x-6 md:hidden">
        <Link to="/">Ana səhifə</Link>
        <Link to="/#categories">Kateqoriyalar</Link>
        <Link to="/books">Kitablar</Link>
        <Link to="/#footer">Əlaqə</Link>
      </nav>
    </header>
  );
}

export default Header;
