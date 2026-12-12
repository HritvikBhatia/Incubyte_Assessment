import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./components/Toast";
import { AdminRoute, GuestRoute, ProtectedRoute } from "./components/RouteGuards";
import { Layout } from "./components/Layout";
import { AdminEventsPage } from "./pages/AdminEventsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { MyBookingsPage } from "./pages/MyBookingsPage";
import { RegisterPage } from "./pages/RegisterPage";

export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <ToastProvider>
                    <Routes>
                        <Route element={<GuestRoute />}>
                            <Route path="/login" element={<LoginPage />} />
                            <Route path="/register" element={<RegisterPage />} />
                        </Route>

                        <Route element={<ProtectedRoute />}>
                            <Route element={<Layout />}>
                                <Route index element={<DashboardPage />} />
                                <Route path="bookings" element={<MyBookingsPage />} />
                                <Route element={<AdminRoute />}>
                                    <Route path="admin" element={<AdminEventsPage />} />
                                </Route>
                            </Route>
                        </Route>

                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </ToastProvider>
            </AuthProvider>
        </BrowserRouter>
    );
}
