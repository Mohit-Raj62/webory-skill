"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

interface User {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    avatar?: string;
    phone?: string;
}

interface AuthContextType {
    user: User | null;
    loading: boolean;
    refreshAuth: () => Promise<void>;
    clearAuth: () => void;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    loading: true,
    refreshAuth: async () => {},
    clearAuth: () => {},
});

export const useAuth = () => useContext(AuthContext);

const AUTH_SYNC_KEY = "webory_auth_sync";

export function SessionProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const pathname = usePathname();
    const requestSeqRef = useRef(0);

    const fetchUser = useCallback(async () => {
        const seq = ++requestSeqRef.current;
        try {
            const res = await fetch("/api/auth/me", {
                cache: "no-store",
                credentials: "same-origin",
            });
            // Ignore stale responses if a newer fetch or clearAuth happened meanwhile
            if (seq !== requestSeqRef.current) return;

            if (res.ok) {
                const data = await res.json();
                if (seq !== requestSeqRef.current) return;
                setUser(data.user);
            } else {
                setUser(null);
            }
        } catch (error) {
            if (seq !== requestSeqRef.current) return;
            console.error("Auth check failed in SessionProvider:", error);
            setUser(null);
        } finally {
            if (seq === requestSeqRef.current) {
                setLoading(false);
            }
        }
    }, []);

    const clearAuth = useCallback(() => {
        requestSeqRef.current += 1;
        setUser(null);
        setLoading(false);
        try {
            localStorage.setItem(AUTH_SYNC_KEY, JSON.stringify({ type: "logout", ts: Date.now() }));
        } catch {
            // Ignore storage errors in private browsing
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    // Re-verify auth when navigating onto auth pages (catches server/middleware redirects & soft logouts)
    useEffect(() => {
        if (pathname === "/login" || pathname === "/signup") {
            fetchUser();
        }
    }, [pathname, fetchUser]);

    // Sync across browser bfcache restores (Back/Forward) and other tabs logging out
    useEffect(() => {
        const handlePageShow = (event: PageTransitionEvent) => {
            if (event.persisted) {
                fetchUser();
            }
        };

        const handleStorage = (event: StorageEvent) => {
            if (event.key === AUTH_SYNC_KEY && event.newValue) {
                try {
                    const payload = JSON.parse(event.newValue);
                    if (payload?.type === "logout") {
                        requestSeqRef.current += 1;
                        setUser(null);
                        setLoading(false);
                    }
                } catch {
                    // Ignore malformed payload
                }
            }
        };

        window.addEventListener("pageshow", handlePageShow);
        window.addEventListener("storage", handleStorage);
        return () => {
            window.removeEventListener("pageshow", handlePageShow);
            window.removeEventListener("storage", handleStorage);
        };
    }, [fetchUser]);

    return (
        <AuthContext.Provider value={{ user, loading, refreshAuth: fetchUser, clearAuth }}>
            {children}
        </AuthContext.Provider>
    );
}
