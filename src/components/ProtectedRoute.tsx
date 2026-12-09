import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../utils/supabase";

type ProtectedRouteProps = {
  children: ReactNode;
  requireAdmin?: boolean;
};

function ProtectedRoute({
  children,
  requireAdmin = false,
}: ProtectedRouteProps) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    async function checkAccess() {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          setAllowed(false);
          return;
        }

        if (requireAdmin) {
          const { data: profile, error: profileError } =
            await supabase
              .from("profiles")
              .select("role")
              .eq("id", user.id)
              .single();

          if (profileError || profile?.role !== "admin") {
            setAllowed(false);
            return;
          }
        }

        setAllowed(true);
      } catch (error) {
        console.error("Giriş yoxlaması:", error);
        setAllowed(false);
      } finally {
        setLoading(false);
      }
    }

    checkAccess();
  }, [requireAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5EFE6]">
        <p className="text-[#4B3028] text-lg">
          Yoxlanılır...
        </p>
      </div>
    );
  }

  if (!allowed) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;