import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import { api, tokenStore } from "../api/client";
import type { User } from "../types";

interface AuthContextValue {
    user: User | null;
    loading: boolean;
    login(email: string, password: string): Promise<void>;
    register(input: {
        name: string;
        email: string;
        password: string;
        role: "user" | "admin";
    }): Promise<void>;
    logout(): void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

    useEffect(() => {
        if (!tokenStore.get()) {
            setLoading(false);
            return;
        }

        let active = true;
        api.me()
            .then((current) => {
                if (active) {
                    setUser(current);
                }
            })
            .catch(() => {
                if (active) {
                    tokenStore.clear();
                    setUser(null);
                }
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const response = await api.login({ email, password });
        tokenStore.set(response.token);
        setUser(response.user);
    }, []);

    const register = useCallback(
        async (input: { name: string; email: string; password: string; role: "user" | "admin" }) => {
            const response = await api.register(input);
            tokenStore.set(response.token);
            setUser(response.user);
        },
        [],
    );

    const logout = useCallback(() => {
        tokenStore.clear();
        setUser(null);
    }, []);

    const value = useMemo(
        () => ({ user, loading, login, register, logout }),
        [user, loading, login, register, logout],
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used inside an AuthProvider");
    }
    return context;
}
