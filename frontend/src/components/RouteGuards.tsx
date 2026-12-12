import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function FullPageLoader() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#060713]">
            <span className="relative flex h-12 w-12 items-center justify-center">
                <span className="absolute inset-0 animate-ping rounded-full bg-indigo-500/20" />
                <span className="relative h-8 w-8 animate-spin rounded-full border-2 border-indigo-400/30 border-t-indigo-400" />
            </span>
            <p className="text-sm text-slate-400">Loading Encore…</p>
        </div>
    );
}

export function ProtectedRoute() {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <FullPageLoader />;
    }
    if (!user) {
        return <Navigate to="/login" replace state={{ from: location.pathname }} />;
    }
    return <Outlet />;
}

export function AdminRoute() {
    const { user } = useAuth();

    if (user?.role !== "admin") {
        return <Navigate to="/" replace />;
    }
    return <Outlet />;
}

export function GuestRoute() {
    const { user, loading } = useAuth();

    if (loading) {
        return <FullPageLoader />;
    }
    if (user) {
        return <Navigate to="/" replace />;
    }
    return <Outlet />;
}
