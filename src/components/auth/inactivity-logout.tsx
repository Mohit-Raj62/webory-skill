"use client";

import { useEffect, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/session-provider";

export function InactivityLogout() {
    const router = useRouter();
    const pathname = usePathname();
    const { user, clearAuth } = useAuth();
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);
    const lastActivityRef = useRef<number>(Date.now());
    const INACTIVITY_TIMEOUT = 20 * 60 * 1000; // 20 minutes in milliseconds
    const THROTTLE_LIMIT = 1000; // 1 second throttle

    const isAuthRoute =
        pathname === "/login" ||
        pathname === "/signup" ||
        pathname?.startsWith("/forgot-password") ||
        pathname?.startsWith("/reset-password") ||
        pathname?.startsWith("/auth");

    const logout = useCallback(async () => {
        try {
            await fetch("/api/auth/logout", { method: "POST" });
        } catch (error) {
            console.error("Auto-logout failed:", error);
        } finally {
            clearAuth();
            router.replace("/login");
            router.refresh();
        }
    }, [router, clearAuth]);

    const resetTimer = useCallback(() => {
        const now = Date.now();
        // Throttle: only reset if more than 1 second has passed since last reset
        if (now - lastActivityRef.current < THROTTLE_LIMIT) {
            return;
        }
        
        lastActivityRef.current = now;

        // Clear existing timeout
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        // Set new timeout
        timeoutRef.current = setTimeout(() => {
            logout();
        }, INACTIVITY_TIMEOUT) as unknown as NodeJS.Timeout;
    }, [logout, INACTIVITY_TIMEOUT]);

    useEffect(() => {
        if (!user || isAuthRoute) {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
                timeoutRef.current = null;
            }
            return;
        }

        // Events that indicate user activity
        const events = [
            "mousedown",
            "mousemove",
            "keypress",
            "scroll",
            "touchstart",
            "click",
        ];

        // Reset timer on any activity (passive so scroll/touch never block main thread)
        events.forEach((event) => {
            window.addEventListener(event, resetTimer, { passive: true });
        });

        // Start initial timer
        resetTimer();

        // Cleanup
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
            events.forEach((event) => {
                window.removeEventListener(event, resetTimer);
            });
        };
    }, [user, isAuthRoute, resetTimer]);

    return null; // This component doesn't render anything
}
