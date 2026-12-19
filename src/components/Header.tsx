import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
    <header className="sticky top-0 z-50 w-full bg-[#4B3028] px-4 py-4 text-[#F5EFE6] sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
        {/* Logo */}
        <Link
          to="/"
          onClick={() => setMenuOpen(false)}
          className="shrink-0 text-2xl font-bold tracking-tight"
        >
          BookStore
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link to="/" className="transition hover:opacity-80">
            Ana səhifə
          </Link>
          <Link to="/#categories" className="transition hover:opacity-80">
            Kateqoriyalar
          </Link>
          <Link to="/books" className="transition hover:opacity-80">
            Kitablar
          </Link>
          <Link to="/#footer" className="transition hover:opacity-80">
            Əlaqə
          </Link>
        </nav>

        {/* Desktop actions (role-based) */}
        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <span className="mr-1 max-w-32 truncate text-sm text-[#F5EFE6]/85">
                {userName || user.email}
              </span>

              <Link
                to="/profile"
                title="Profil"
                aria-label="Profil"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5EFE6]/20 bg-[#2b1c17] transition hover:bg-[#3a251f]"
              >
                <UserIcon />
              </Link>

              {isAdmin && (
                <Link
                  to="/admin"
                  title="Admin paneli"
                  aria-label="Admin paneli"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5EFE6]/20 bg-[#2b1c17] transition hover:bg-[#3a251f]"
                >
                  <AdminIcon />
                </Link>
              )}

              <Link
                to="/cart"
                title="Səbət"
                aria-label="Səbət"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#3b281e] transition hover:bg-[#e8dccb]"
              >
                <CartIcon />
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                title="Çıxış"
                aria-label="Çıxış"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5EFE6]/20 bg-[#2b1c17] text-[#F5EFE6] transition hover:bg-red-900/60"
              >
                <LogoutIcon />
              </button>
            </>
          ) : (
            <>
              <Link
  to="/login"
  className="flex items-center gap-2 rounded-xl bg-[#F5EFE6] px-4 py-2 text-sm font-semibold text-[#3b281e] transition hover:bg-[#e8dccb]"
>
  <LoginIcon />
  Login
</Link>

<Link
  to="/register"
  className="flex items-center gap-2 rounded-xl border border-[#F5EFE6]/25 bg-[#2b1c17] px-4 py-2 text-sm font-semibold text-[#F5EFE6] transition hover:bg-[#3a251f]"
>
  <RegisterIcon />
  Qeydiyyat
</Link>
              <Link
                to="/cart"
                title="Səbət"
                aria-label="Səbət"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#F5EFE6]/25 bg-[#2b1c17] text-[#F5EFE6] transition hover:bg-[#3a251f]"
              >
                <CartIcon />
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger button (icon only) */}
        <div className="relative md:hidden">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-label="Menyu"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2b1c17] text-[#F5EFE6] transition hover:bg-[#3a251f]"
          >
            {menuOpen ? (
              <span className="text-base leading-none">✕</span>
            ) : (
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              </svg>
            )}
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-full z-50 mt-2 flex w-56 flex-col gap-1.5 rounded-2xl border border-[#e3d6c3] bg-[#F5EFE6] p-2.5 text-[#3b281e] shadow-xl">
              {user ? (
                <>
                  <span className="truncate border-b border-[#e3d6c3] px-3 py-2 text-xs font-bold text-[#3b281e]/80">
                    {userName || user.email}
                  </span>

                  <Link
                    to="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#e8dccb]"
                  >
                    <CartIcon />
                    <span>Səbət</span>
                  </Link>

                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#e8dccb]"
                  >
                    <UserIcon />
                    <span>Profil</span>
                  </Link>

                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#e8dccb]"
                    >
                      <AdminIcon />
                      <span>Admin paneli</span>
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    <LogoutIcon />
                    <span>Çıxış</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#e8dccb]"
                  >
                    <LoginIcon />
                    <span>Login</span>
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold transition hover:bg-[#e8dccb]"
                  >
                    <RegisterIcon />
                    <span>Qeydiyyat</span>
                  </Link>

                  <Link
                    to="/cart"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl bg-[#3b281e] px-3 py-2.5 text-sm font-semibold text-[#F5EFE6] transition hover:bg-[#573c2d]"
                  >
                    <CartIcon />
                    <span>Səbət</span>
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Mobile navigation */}
      <nav className="mt-3.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[#F5EFE6]/15 pt-3 text-sm md:hidden">
        <Link to="/" className="hover:opacity-80">
          Ana səhifə
        </Link>
        <Link to="/#categories" className="hover:opacity-80">
          Kateqoriyalar
        </Link>
        <Link to="/books" className="hover:opacity-80">
          Kitablar
        </Link>
        <Link to="/#footer" className="hover:opacity-80">
          Əlaqə
        </Link>
      </nav>
    </header>
  );
}

export default Header;