import { BrowserRouter as Router } from "react-router";
import AnimatedRoutes from "./components/AnimatedRoutes";
import AdminLayout from "./components/AdminLayout";
import Login from "./pages/Login";
import Subject from "./pages/Products";
import { Toaster } from "sonner";
import { AuthProvider } from "./contexts/authContext";

const appRoutes = [
  { path: "/", element: <Login /> },
  // flujo de recuperación de contraseña (solicitud de correo + validación OTP)
  {
    element: <AdminLayout />,
    children: [
      { path: "/subject", element: <Subject /> },
    ],
  },
];

function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen">
          <main className="w-full">
            <AnimatedRoutes routes={appRoutes} />
          </main>
          <Toaster
            position="top-right"
            richColors
            theme="dark"
            toastOptions={{
              style: {
                background: "#161616",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#ffffff",
              },
            }}
          />
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
