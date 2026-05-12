import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, useLocation } from "react-router";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import AdminShell from "@/components/AdminShell";
import { Outlet } from "react-router";
import { useAuth } from "@/hooks/useAuth";

const PANEL_META = {
  "/subject": {
    title: "Materias",
    subtitle: "Registro de materias",
  },
};

function AdminLayout() {
  const { user, loading, logout } = useAuth();
  const location = useLocation();
  const accountMenuRef = useRef(null);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [openLogoutConfirm, setOpenLogoutConfirm] = useState(false);
  const meta = PANEL_META[location.pathname] ?? PANEL_META["/dashboard"];

  const userInitials = useMemo(() => {
    if (!user) {
      return "US";
    }

    const raw = `${user.name || ""} ${user.lastName || ""}`.trim();
    if (!raw) {
      return "US";
    }

    return raw
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
  }, [user]);

  const userTitle = user?.email || "Cuenta activa";

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return (
    <AdminShell
      title={meta.title}
      subtitle={meta.subtitle}
      rightSlot={
        <>
          <AlertDialog open={openLogoutConfirm} onOpenChange={setOpenLogoutConfirm}>
            <AlertDialogContent className="border border-white/10 bg-[#161616] text-white">
              <AlertDialogHeader>
                <AlertDialogTitle>¿Seguro que deseas cerrar sesión?</AlertDialogTitle>
                <AlertDialogDescription className="text-white/55">
                  Tu sesión actual se cerrará en este dispositivo y volverás a la pantalla de inicio.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="border-t-0 bg-transparent">
                <AlertDialogCancel className="text-black hover:text-black">Cancelar</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-[#822727] hover:bg-[#9b2f2f]"
                  onClick={() => logout()}
                >
                  Sí, cerrar sesión
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      }
    >
      <Outlet />
    </AdminShell>
  );
}

export default AdminLayout;
