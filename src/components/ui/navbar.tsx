"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Menu, 
    X, 
    User, 
    Code2, 
    Sparkles, 
    MessageSquare, 
    GraduationCap, 
    Briefcase, 
    BrainCircuit, 
    Bot, 
    Orbit, 
    ArrowRight, 
    CheckSquare,
    Monitor,
    BookOpen,
    ShieldCheck,
    LayoutGrid,
    Compass
} from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth/session-provider";
import { getPublicSettings } from "@/lib/settings-client";
import dynamic from "next/dynamic";

const FeedbackForm = dynamic(() => import("@/components/feedback/FeedbackForm").then(mod => mod.FeedbackForm), { ssr: false });
const InstallPWA = dynamic(() => import("@/components/InstallPWA").then(mod => mod.InstallPWA), { ssr: false });
import { NavbarExpandableSearch, MobileNavbarSearch } from "@/components/ui/GlobalSearch";


const NavLink = ({ href, children, onClick, badge, icon: Icon }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
    badge?: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
}) => (
    <Link
        href={href}
        onClick={onClick}
        className="group relative text-xs xl:text-sm text-gray-300 hover:text-white transition-all duration-300 flex items-center gap-1 xl:gap-1.5 py-1.5 px-1 xl:px-2 whitespace-nowrap"
    >
        {Icon && <Icon size={13} className="opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />}
        <span>{children}</span>
        {badge && (
            <span className="relative flex items-center gap-1">
                <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                <span className="text-[9px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full leading-none tracking-wide">
                    {badge}
                </span>
            </span>
        )}
        <span className="absolute -bottom-0.5 left-0 w-0 h-[2px] bg-gradient-to-r from-blue-500 to-purple-500 rounded-full transition-all duration-300 group-hover:w-full" />
    </Link>
);

const MobileNavLink = ({ href, children, onClick, badge, icon: Icon, index }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
    badge?: string;
    icon?: React.ComponentType<{ size?: number; className?: string }>;
    index: number;
}) => (
    <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: Math.min(index * 0.02, 0.18), duration: 0.2 }}
        className="min-w-0"
    >
        <Link
            href={href}
            onClick={onClick}
            className="flex items-center justify-between gap-1.5 py-2 px-2.5 rounded-xl bg-white/[0.03] text-gray-300 hover:text-white hover:bg-white/[0.07] active:bg-white/10 active:scale-[0.98] transition-all duration-200 group border border-white/[0.07] hover:border-blue-500/30 min-w-0 h-full"
        >
            <div className="flex items-center gap-2 min-w-0">
                {Icon && (
                    <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center group-hover:border-blue-500/30 group-hover:bg-blue-500/10 group-active:border-blue-500/50 transition-all shrink-0">
                        <Icon size={14} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                    </div>
                )}
                <span className="text-xs font-medium truncate">{children}</span>
            </div>
            {badge && (
                <span className="text-[8px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full shrink-0 leading-none">
                    {badge}
                </span>
            )}
        </Link>
    </motion.div>
);

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const { user } = useAuth();

    const [announcement, setAnnouncement] = useState({ enabled: false, text: "" });
    const [isAnnouncementVisible, setIsAnnouncementVisible] = useState(true);
    const [isStandalone, setIsStandalone] = useState(false);
    const [examsEnabled, setExamsEnabled] = useState(false);

    useEffect(() => {
        const checkStandalone = () => {
            const isApp = 
                (typeof window !== 'undefined' && (
                    window.matchMedia('(display-mode: standalone)').matches || 
                    (navigator as any).standalone === true ||
                    window.matchMedia('(display-mode: fullscreen)').matches ||
                    window.matchMedia('(display-mode: minimal-ui)').matches ||
                    (typeof document !== 'undefined' && document.referrer.includes('android-app://'))
                ));
            setIsStandalone(Boolean(isApp));
            return Boolean(isApp);
        };

        checkStandalone();

        const mediaQuery = typeof window !== 'undefined' ? window.matchMedia('(display-mode: standalone)') : null;
        const handler = () => checkStandalone();
        if (mediaQuery) {
            if (mediaQuery.addEventListener) {
                mediaQuery.addEventListener('change', handler);
            } else if ((mediaQuery as any).addListener) {
                (mediaQuery as any).addListener(handler);
            }
        }
        return () => {
            if (mediaQuery) {
                if (mediaQuery.removeEventListener) {
                    mediaQuery.removeEventListener('change', handler);
                } else if ((mediaQuery as any).removeListener) {
                    (mediaQuery as any).removeListener(handler);
                }
            }
        };
    }, []);

    useEffect(() => {
        let mounted = true;
        getPublicSettings()
            .then(data => {
                if (mounted && data) {
                    if (data.announcementBar) {
                        setAnnouncement(data.announcementBar);
                    }
                    if (data.examsEnabled !== undefined) {
                        setExamsEnabled(Boolean(data.examsEnabled));
                    }
                }
            });

        return () => { mounted = false; };
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const isScrolled = window.scrollY > 20;
            setScrolled((prev) => (prev === isScrolled ? prev : isScrolled));
        };
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        if (announcement.enabled && announcement.text && isAnnouncementVisible) {
            const timer = setTimeout(() => {
                setIsAnnouncementVisible(false);
            }, 15000);
            return () => clearTimeout(timer);
        }
    }, [announcement.enabled, announcement.text, isAnnouncementVisible]);

    useEffect(() => {
        if (isOpen && !isStandalone) {
            document.body.classList.add("mobile-menu-open");
        } else {
            document.body.classList.remove("mobile-menu-open");
        }
        return () => {
            document.body.classList.remove("mobile-menu-open");
        };
    }, [isOpen, isStandalone]);

    return (
        <>
            <AnimatePresence>
                {isOpen && !isStandalone && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        onClick={() => setIsOpen(false)}
                        className="fixed inset-0 z-[998] bg-black/60 backdrop-blur-[2px] min-[990px]:hidden"
                        aria-hidden="true"
                    />
                )}
            </AnimatePresence>

            <nav
                className={`fixed top-0 w-full ${isOpen ? "z-[1000]" : "z-50"} pt-safe transition-colors duration-300 flex flex-col ${
                    scrolled || isOpen
                        ? "bg-black/85 backdrop-blur-md border-b border-white/[0.08] shadow-lg shadow-black/20"
                        : "bg-black/35 backdrop-blur-md border-b border-white/[0.04]"
                }`}
            >
                {/* Navbar Content */}

                <div className="w-full relative">
                    {/* Subtle top gradient line */}
                    <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />

                    <div className="container mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                        <div className="flex items-center space-x-3 xl:space-x-4">
                        {/* Logo */}
                        <Link href="/" className="flex items-center space-x-2.5 group shrink-0">
                            {/* <motion.div
                                whileHover={{ scale: 1.05, rotate: -3 }}
                                whileTap={{ scale: 0.95 }}
                                className="relative w-9 h-9 bg-gradient-to-br from-blue-600 via-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/25 group-hover:shadow-blue-500/40 transition-shadow duration-300"
                            >
                                <span className="font-black text-lg text-white">W</span>
                                <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-white/20 to-transparent" />
                            </motion.div> */}
                            <span className="text-base sm:text-lg xl:text-xl font-bold tracking-tight">
                                <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-blue-300 to-purple-400">WEBORY </span>
                                <span className="relative">
                                    <span className="absolute -top-1.5 left-[30%] -translate-x-1/2 flex gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#FF9933]"></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#138808]"></span>
                                    </span>
                                    <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-500 font-extrabold">SKILLS</span>
                                </span>
                            </span>
                        </Link>
                    </div>

                    {/* Desktop Menu */}
                    <div className="hidden min-[990px]:flex items-center gap-0.5 xl:gap-2 ml-auto">
                        {/* Search Icon Button beside Courses */}
                        <NavbarExpandableSearch />

                        <NavLink href="/courses" icon={GraduationCap}>Courses</NavLink>
                        <NavLink href="/internships" icon={Briefcase}>Internships</NavLink>
                        {(examsEnabled || (user && (user.role === 'admin' || user.role === 'superadmin'))) && (
                            <NavLink href="/exams" icon={CheckSquare} badge="Live">Exams</NavLink>
                        )}

                        {/* Animated AI Copilot Showcase (Visible to all users) */}
                        <Link href={user ? "/ai-weboryskills" : "/signup"}>
                            <motion.div 
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.96 }}
                                className="relative flex items-center gap-1.5 px-2 xl:px-3 py-1 rounded-full bg-gradient-to-r from-purple-500/15 via-blue-500/15 to-emerald-500/15 border border-purple-500/35 hover:border-purple-400/70 shadow-sm hover:shadow-purple-500/25 transition-all duration-300 overflow-hidden cursor-pointer"
                            >
                                <span className="relative flex h-2 w-2 shrink-0">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500" />
                                </span>
                                {/* <Sparkles size={12} className="text-amber-300 animate-pulse shrink-0" /> */}
                                <span className="text-xs xl:text-sm font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-200 via-pink-200 to-amber-200 whitespace-nowrap">
                                    AI Copilot
                                </span>
                                {/* <span className="hidden xl:inline-block text-[9px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                    New
                                </span> */}
                            </motion.div>
                        </Link>

                        {user && <NavLink href="/playground" icon={Code2}>DevLab</NavLink>}
                        {user && <NavLink href="/ai-prep" icon={BrainCircuit}>AI Nexus</NavLink>}

                        {user && (                          
                            <button
                                onClick={() => setIsFeedbackOpen(true)}
                                className="text-xs text-blue-300 hover:text-white bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/25 hover:border-blue-400/40 transition-all duration-200 flex items-center gap-1.5 py-1.5 px-2 rounded-md whitespace-nowrap"
                            >
                                <MessageSquare size={12} className="shrink-0" />
                                <span>FB</span>
                            </button>
                        )}
                        {/* PWA Get App for Desktop - visible on spacious screens */}
                        <div className="hidden min-[1120px]:block mx-1">
                            <InstallPWA variant="navbar" />
                        </div>
                        <div className="w-px h-5 bg-white/10 mx-1.5 xl:mx-2" />
                        {user ? (
                            <Link href={(user.role === 'admin' || user.role === 'superadmin') ? "/admin" : "/profile"}>
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="flex items-center gap-1.5 xl:gap-2 px-2 xl:px-3 py-1.5 rounded-xl bg-white/[0.06] border border-white/[0.08] hover:border-blue-500/30 hover:bg-white/[0.08] transition-all duration-300 cursor-pointer"
                                >
                                    <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-[10px] xl:text-xs font-bold text-white shadow-inner shrink-0">
                                        {user?.firstName?.[0] || 'U'}
                                    </div>
                                    <span className="text-xs xl:text-sm font-medium text-gray-200 truncate max-w-[90px] xl:max-w-none">{user?.firstName || 'User'}</span>
                                </motion.div>
                            </Link>
                        ) : (
                            <div className="flex items-center space-x-1.5 xl:space-x-2">
                                <Link href="/login" aria-label="Login">
                                    <Button variant="ghost" size="sm" className="h-8 px-2.5 text-xs xl:text-sm text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-xl transition-all duration-300">
                                        Log In
                                    </Button>
                                </Link>
                                <Link href="/signup">
                                    <Button
                                        variant="default"
                                        size="sm"
                                        className="group h-8 px-3.5 text-xs xl:text-sm bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white border border-blue-400/35 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.5)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_4px_14px_-2px_rgba(59,130,246,0.65)] font-semibold transition-all duration-200 active:scale-[0.97]"
                                    >
                                        <span className="flex items-center whitespace-nowrap">
                                            Get Started
                                            <ArrowRight size={13} className="ml-1.5 text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
                                        </span>
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile Quick Actions & Menu Toggle - 3-line hamburger hidden in Mobile App / Standalone (where bottom nav Menu exists) */}
                    <div className="min-[990px]:hidden flex items-center gap-1.5">
                        <MobileNavbarSearch />
                        
                        {user ? (
                            <Link href={(user.role === 'admin' || user.role === 'superadmin') ? "/admin" : "/profile"}>
                                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-[11px] font-bold text-white shadow-md border border-white/10 active:scale-95 transition-transform">
                                    {user?.firstName?.[0] || 'U'}
                                </div>
                            </Link>
                        ) : (
                            <Link href="/login" aria-label="Login">
                                <div className="p-2 rounded-xl bg-white/[0.06] border border-white/[0.08] text-gray-300 hover:text-white transition-all active:scale-90">
                                    <User size={17} />
                                </div>
                            </Link>
                        )}

                        {!isStandalone && (
                            <motion.button
                                whileTap={{ scale: 0.9 }}
                                className="relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center rounded-xl bg-white/[0.06] border border-white/[0.08] text-gray-300 hover:text-white hover:border-white/20 transition-all"
                                onClick={() => setIsOpen(!isOpen)}
                                aria-label="Toggle Navigation Menu"
                            >
                                <AnimatePresence mode="wait">
                                    {isOpen ? (
                                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                            <X size={19} />
                                        </motion.div>
                                    ) : (
                                        <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                                            <Menu size={19} />
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.button>
                        )}
                    </div>
                </div>

                {/* Mobile Menu - Only in Browser (minimal before login, full modules after login) */}
                <AnimatePresence>
                    {isOpen && !isStandalone && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: "easeInOut" }}
                            className="min-[990px]:hidden max-h-[calc(100dvh-4.25rem)] overflow-y-auto overscroll-contain scrollbar-hide"
                        >
                            <div className="bg-[#050814]/95 backdrop-blur-2xl border-t border-b border-white/[0.08] rounded-b-2xl px-3.5 sm:px-5 py-3 space-y-2.5 shadow-2xl">
                                {/* Quick Access Header Row: Explore (logged-in) + AI Copilot */}
                                <div className="space-y-2">
                                    {user && (
                                        <Link 
                                            href="/explore" 
                                            onClick={() => setIsOpen(false)}
                                            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30 text-white shadow-md shadow-blue-500/10 active:scale-[0.98] transition-all"
                                        >
                                            <Orbit size={15} className="text-blue-400" />
                                            <span className="text-[11px] font-black uppercase tracking-[0.16em] italic">Explore <span className="text-blue-400 font-black">All Modules</span></span>
                                        </Link>
                                    )}

                                    <Link 
                                        href={user ? "/ai-weboryskills" : "/signup"} 
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-purple-500/20 via-blue-500/15 to-emerald-500/20 border border-purple-500/35 text-white shadow-md active:scale-[0.98] transition-all"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="relative w-7 h-7 rounded-lg bg-purple-500/20 border border-purple-500/40 flex items-center justify-center shrink-0">
                                                <Sparkles size={14} className="text-amber-300 animate-pulse" />
                                                <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75" />
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500" />
                                                </span>
                                            </div>
                                            <div className="text-left min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-xs font-bold bg-clip-text text-transparent bg-gradient-to-r from-purple-200 via-pink-200 to-amber-200">
                                                        AI Copilot
                                                    </span>
                                                    <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 leading-none">
                                                        NEW
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-gray-400 leading-tight truncate">Interactive AI Roadmap &amp; 24/7 Mentor</p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} className="text-purple-300 shrink-0" />
                                    </Link>

                                    <Link
                                        href="/nextgen-school-technology"
                                        onClick={() => setIsOpen(false)}
                                        className="flex items-center justify-between p-2.5 rounded-xl bg-gradient-to-r from-emerald-500/20 via-teal-500/15 to-blue-500/15 border border-emerald-500/35 text-white shadow-md active:scale-[0.98] transition-all"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="w-7 h-7 rounded-lg bg-white p-1 flex items-center justify-center shrink-0">
                                                <img
                                                    src="/images/ngp/ngp-icon.png"
                                                    alt="KENZA School of Future Skills"
                                                    className="w-full h-full object-contain"
                                                />
                                            </div>
                                            <div className="text-left min-w-0">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-xs font-extrabold text-white truncate">
                                                        KENZA School of Future Skills
                                                    </span>
                                                    <span className="text-[8px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 leading-none shrink-0">
                                                        5–12
                                                    </span>
                                                </div>
                                                <p className="text-[10px] text-gray-300 leading-tight truncate">
                                                    Coding, Python &amp; Safe AI for Schools
                                                </p>
                                            </div>
                                        </div>
                                        <ArrowRight size={14} className="text-emerald-300 shrink-0" />
                                    </Link>
                                </div>

                                {/* Compact 2-Column Navigation Grid */}
                                <div className="grid grid-cols-2 gap-1.5 sm:gap-2">
                                    <MobileNavLink href="/courses" icon={GraduationCap} badge="FREE" onClick={() => setIsOpen(false)} index={0}>
                                        Courses
                                    </MobileNavLink>
                                    <MobileNavLink href="/internships" icon={Briefcase} onClick={() => setIsOpen(false)} index={1}>
                                        Internships
                                    </MobileNavLink>
                                    <MobileNavLink href="/work-os" icon={Monitor} badge="MNC" onClick={() => setIsOpen(false)} index={2}>
                                        Workforce OS
                                    </MobileNavLink>
                                    {(examsEnabled || (user && (user.role === 'admin' || user.role === 'superadmin'))) && (
                                        <MobileNavLink href="/exams" icon={CheckSquare} badge="LIVE" onClick={() => setIsOpen(false)} index={2}>
                                            Exams &amp; Tests
                                        </MobileNavLink>
                                    )}

                                    {user && (
                                        <>
                                            <MobileNavLink href="/playground" icon={Code2} onClick={() => setIsOpen(false)} index={3}>
                                                DevLab IDE
                                            </MobileNavLink>
                                            <MobileNavLink href="/ai-prep" icon={BrainCircuit} badge="PRO" onClick={() => setIsOpen(false)} index={4}>
                                                AI Nexus Prep
                                            </MobileNavLink>
                                            <MobileNavLink href="/simulator" icon={Monitor} onClick={() => setIsOpen(false)} index={5}>
                                                WeboryOS
                                            </MobileNavLink>
                                            <MobileNavLink href="/blog" icon={BookOpen} onClick={() => setIsOpen(false)} index={6}>
                                                Tech Blog
                                            </MobileNavLink>
                                            <MobileNavLink href="/verify-certificate" icon={ShieldCheck} onClick={() => setIsOpen(false)} index={7}>
                                                Verify Cert
                                            </MobileNavLink>

                                            {(user.role === 'admin' || user.role === 'superadmin') && (
                                                <MobileNavLink href="/admin" icon={ShieldCheck} badge="ADMIN" onClick={() => setIsOpen(false)} index={8}>
                                                    Admin Panel
                                                </MobileNavLink>
                                            )}

                                            <motion.div
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: 0.16, duration: 0.2 }}
                                                className="min-w-0"
                                            >
                                                <button
                                                    onClick={() => { setIsFeedbackOpen(true); setIsOpen(false); }}
                                                    className="w-full h-full flex items-center gap-2 py-2 px-2.5 rounded-xl bg-white/[0.03] text-gray-300 hover:text-white hover:bg-white/[0.07] active:bg-white/10 active:scale-[0.98] transition-all duration-200 group border border-white/[0.07] hover:border-blue-500/30 min-w-0"
                                                >
                                                    <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/10 flex items-center justify-center group-hover:border-blue-500/30 group-hover:bg-blue-500/10 transition-all shrink-0">
                                                        <MessageSquare size={14} className="text-gray-400 group-hover:text-blue-400 transition-colors" />
                                                    </div>
                                                    <span className="text-xs font-medium truncate">Feedback</span>
                                                </button>
                                            </motion.div>
                                        </>
                                    )}
                                </div>

                                {/* Compact PWA Install Banner */}
                                <div onClick={() => setIsOpen(false)}>
                                    <InstallPWA variant="compact" />
                                </div>

                                {/* Divider */}
                                <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                                {/* Auth Section */}
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.2, duration: 0.2 }}
                                    className="pt-0.5"
                                >
                                    {user ? (
                                        <Link href={(user.role === 'admin' || user.role === 'superadmin') ? "/admin" : "/profile"} onClick={() => setIsOpen(false)}>
                                            <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] hover:border-blue-500/30 transition-all">
                                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shadow-lg shrink-0">
                                                    {user.firstName[0]}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-semibold text-white truncate">{user.firstName}</p>
                                                    <p className="text-[10px] text-gray-500">{user.role === 'superadmin' ? '👑 Superadmin' : user.role === 'admin' ? '🛡️ Admin Panel' : 'View Profile'}</p>
                                                </div>
                                            </div>
                                        </Link>
                                    ) : (
                                        <div className="flex gap-2">
                                            <Link href="/login" onClick={() => setIsOpen(false)} className="flex-1">
                                                <Button variant="ghost" className="w-full text-gray-300 hover:text-white hover:bg-white/[0.06] rounded-xl border border-white/[0.08] text-xs h-9">
                                                    Log In
                                                </Button>
                                            </Link>
                                            <Link href="/signup" onClick={() => setIsOpen(false)} className="flex-1">
                                                <Button variant="default" className="group w-full bg-gradient-to-b from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white border border-blue-400/35 rounded-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_10px_-2px_rgba(37,99,235,0.45)] font-semibold text-xs h-9 transition-all duration-200 active:scale-[0.98]">
                                                    Get Started
                                                    <ArrowRight size={13} className="ml-1.5 text-blue-100 group-hover:translate-x-0.5 transition-transform duration-200" />
                                                </Button>
                                            </Link>
                                        </div>
                                    )}
                                </motion.div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                </div>
            </nav>

            {/* Floating Announcement Box */}
            <AnimatePresence>
                {announcement.enabled && announcement.text && isAnnouncementVisible && (
                    <div className="fixed bottom-24 lg:bottom-6 left-0 right-0 z-[100] flex justify-center px-4 sm:px-6 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, y: 50, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.9 }}
                            transition={{ type: "spring", stiffness: 300, damping: 25 }}
                            className="pointer-events-auto w-full max-w-sm sm:max-w-md overflow-hidden rounded-2xl shadow-2xl shadow-blue-900/20"
                        >
                            <div className="relative bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white p-4 pr-10 border border-white/10">
                                <div className="absolute inset-0 bg-white/5 pointer-events-none"></div>
                                
                                <button
                                    onClick={() => setIsAnnouncementVisible(false)}
                                    className="absolute top-2 right-2 p-1.5 rounded-full hover:bg-black/20 text-white/80 hover:text-white transition-colors z-20"
                                    aria-label="Close announcement"
                                >
                                    <X size={16} />
                                </button>
                                
                                <div className="relative z-10 flex items-start gap-3">
                                    <span className="text-yellow-300 text-xl shrink-0 mt-0.5">✨</span>
                                    <p className="text-sm font-semibold leading-snug">
                                        {announcement.text}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <FeedbackForm isOpen={isFeedbackOpen} onClose={() => setIsFeedbackOpen(false)} />
        </>
    );
}
