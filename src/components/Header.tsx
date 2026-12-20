import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { supabase } from "../utils/supabase";

function UserIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.8" />
      <path d="M5 20c0-3.5 3.1-6 7-6s7 2.5 7 6" strokeLinecap="round" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L22 7H6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3l7 3v6c0 4.8-3 8.2-7 9.8-4-1.6-7-5-7-9.8V6l7-3z" strokeLinejoin="round" />
      <path d="M9.5 12l1.7 1.7 3.3-3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LoginIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" strokeLinecap="round" />
      <path d="M10 17l5-5-5-5M15 12H3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RegisterIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9.5" cy="8" r="3.5" />
      <path d="M3.5 19.5c0-3 2.7-5.2 6-5.2s6 2.2 6 5.2" strokeLinecap="round" />
      <path d="M19 8v6M16 11h6" strokeLinecap="round" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" strokeLinecap="round" />
      <path d="M16 17l5-5-5-5M21 12H9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BookLogo() {
  return (
    <svg
      className="h-10 w-10 shrink-0"
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M24 13C17 6 9 7 4 9v27c7-2 14-1 20 5" />
      <path d="M24 13c7-7 15-6 20-4v27c-7-2-14-1-20 5" />
      <path d="M24 13v28" />
      <path d="M9 15c4-1 8 0 11 3M9 22c4-1 8 0 11 3M39 15c-4-1-8 0-11 3M39 22c-4-1-8 0-11 3" />
    </svg>
  );
}

function Header() {
  const [user, setUser] = useState<any>(null);
  const [userName, setUserName] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const navigate = useNavigate();
  const location = useLocation();

  const isHomeActive = location.pathname === "/" && !location.hash;
  const isCategoriesActive = location.hash === "#categories";
  const isBooksActive = location.pathname.startsWith("/books");
  const isContactActive = location.hash === "#footer";

  const navClass = (active: boolean) =>
    `border-b-2 pb-1 transition hover:text-[#E8D8C5] ${
      active ? "border-[#F5EFE6]" : "border-transparent"
    }`;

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

  // Səbətdəki kitabların ümumi sayını hesablayır
  useEffect(() => {
    const updateCartCount = () => {
      try {
        const savedCart = JSON.parse(
          localStorage.getItem("cart") || "[]"
        );

        const total = savedCart.reduce(
          (sum: number, item: any) =>
            sum + (Number(item.quantity) || 0),
          0
        );

        setCartCount(total);
      } catch {
        setCartCount(0);
      }
    };

    updateCartCount();

    window.addEventListener("storage", updateCartCount);
    window.addEventListener("cartUpdated", updateCartCount);
    window.addEventListener("focus", updateCartCount);

    return () => {
      window.removeEventListener("storage", updateCartCount);
      window.removeEventListener("cartUpdated", updateCartCount);
      window.removeEventListener("focus", updateCartCount);
    };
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

  const CartLink = ({ mobile = false }: { mobile?: boolean }) => (
    <Link
      to="/cart"
      title="Səbət"
      aria-label={`Səbət, ${cartCount} kitab`}
      onClick={() => mobile && setMenuOpen(false)}
      className={
        mobile
          ? "flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
          : "relative flex h-10 items-center justify-center border-l border-[#F5EFE6]/60 pl-4 transition hover:text-[#E8D8C5]"
      }
    >
      <span className="relative inline-flex items-center justify-center">
  <span className="block h-6 w-6">
    <CartIcon />
  </span>

  <span className="absolute -right-1 -top-1 z-10 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#F1DDBF] px-0 text-[8px] font-bold text-[#4B3028]">
    {cartCount}
  </span>
</span>
      {mobile && "Səbət"}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#4B3028] text-[#F5EFE6] shadow-md">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-5 py-3.5 sm:px-8 lg:px-12 xl:px-16">

        {/* LOGO */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 text-[#F5EFE6] transition hover:opacity-85"
        >
          <BookLogo />
          <span className="text-2xl font-bold tracking-tight sm:text-3xl">
            BookStore
          </span>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center justify-center gap-7 text-sm font-semibold lg:flex xl:gap-9">
          <Link to="/" className={navClass(isHomeActive)}>
            Ana səhifə
          </Link>

          <a href="/#categories" className={navClass(isCategoriesActive)}>
            Kateqoriyalar
          </a>

          <Link to="/books" className={navClass(isBooksActive)}>
            Kitablar
          </Link>

          <a href="/#footer" className={navClass(isContactActive)}>
            Əlaqə
          </a>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {user ? (
            <>
              <span className="max-w-32 truncate text-sm text-[#F5EFE6]/90">
                {userName || user.email}
              </span>

              <Link
                to="/profile"
                title="Profil"
                aria-label="Profil"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EFE6]/30 transition hover:bg-[#654438]"
              >
                <UserIcon />
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  title="Admin paneli"
                  aria-label="Admin paneli"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EFE6]/30 transition hover:bg-[#654438]"
                >
                  <AdminIcon />
                </Link>
              )}

              <CartLink />

              <button
                type="button"
                onClick={handleLogout}
                title="Çıxış"
                aria-label="Çıxış"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5EFE6]/30 transition hover:bg-red-900/60"
              >
                <LogoutIcon />
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 border-l border-[#F5EFE6]/60 pl-4">
                <Link
                  to="/login"
                  className="flex items-center gap-2 rounded-full bg-[#F5EFE6] px-5 py-2.5 text-sm font-semibold text-[#4B3028] transition hover:bg-[#E8D8C5]"
                >
                  <LoginIcon />
                  Login
                </Link>

                <Link
                  to="/register"
                  className="flex items-center gap-2 rounded-full bg-[#F5EFE6] px-5 py-2.5 text-sm font-semibold text-[#4B3028] transition hover:bg-[#E8D8C5]"
                >
                  <RegisterIcon />
                  Qeydiyyat
                </Link>
              </div>

              <CartLink />
            </>
          )}
        </div>

        {/* MOBILE HAMBURGER */}
        <div className="relative lg:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Menyu"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2b1c17] text-[#F5EFE6] transition hover:bg-[#654438]"
          >
            {menuOpen ? (
              <span className="text-xl">✕</span>
            ) : (
              <svg
                className="h-6 w-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-3 flex w-60 flex-col gap-1.5 rounded-2xl border border-[#E8D8C5] bg-[#F5EFE6] p-3 text-[#4B3028] shadow-xl">

              {user && (
                <div className="truncate border-b border-[#E8D8C5] px-3 py-2 text-xs font-bold">
                  {userName || user.email}
                </div>
              )}

              <Link
                to="/"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
              >
                Ana səhifə
              </Link>

              <a
                href="/#categories"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
              >
                Kateqoriyalar
              </a>

              <Link
                to="/books"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
              >
                Kitablar
              </Link>

              <a
                href="/#footer"
                onClick={() => setMenuOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
              >
                Əlaqə
              </a>

              <div className="my-1 border-t border-[#E8D8C5]" />

              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
                  >
                    <UserIcon /> Profil
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
                    >
                      <AdminIcon /> Admin paneli
                    </Link>
                  )}

                  <CartLink mobile />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    <LogoutIcon /> Çıxış
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
                  >
                    <LoginIcon /> Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-[#E8D8C5]"
                  >
                    <RegisterIcon /> Qeydiyyat
                  </Link>

                  <CartLink mobile />
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;