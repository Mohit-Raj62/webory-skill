"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { 
    Trophy, 
    MessagesSquare, 
    Monitor, 
    Code2, 
    FileText, 
    GraduationCap, 
    Briefcase, 
    Zap, 
    Info, 
    Mail, 
    BookOpen, 
    UserCircle,
    Orbit,
    ArrowLeft,
    Sparkles,
    Search,
    Github,
    Linkedin,
    Instagram,
    Youtube,
    ShieldCheck,
    Cpu,
    Dna,
    Network,
    Terminal,
    ChevronRight,
    LayoutGrid,
    Clock,
    Activity,
    ExternalLink,
    CheckSquare,
    Video,
    Bot,
    BrainCircuit,
    Compass,
    LifeBuoy,
    School
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth/session-provider";

interface ExploreItem {
    label: string;
    href: string;
    icon: any;
    badge?: string;
    description?: string;
    verified?: boolean;
}

interface Category {
    title: string;
    subtitle: string;
    id: string;
    items: ExploreItem[];
}

const MENU_RAIL_CATEGORIES: Category[] = [
    {
        title: "ACADEMICS & ASSESSMENTS",
        id: "academics",
        subtitle: "Learning, Testing & Certifications",
        items: [
            { 
                label: "ONLINE EXAMS", 
                href: "/exams", 
                icon: CheckSquare, 
                badge: "LIVE", 
                description: "Proctored timed tests, JEE/CBT assessments & instant evaluation", 
                verified: true
            },
            { 
                label: "COURSES", 
                href: "/courses", 
                icon: GraduationCap, 
                badge: "POPULAR", 
                description: "Full-stack development, AI, DSA & core tech modules", 
                verified: true
            },
            { 
                label: "KENZA SCHOOL OF FUTURE SKILLS", 
                href: "/nextgen-school-technology", 
                icon: School, 
                badge: "CLASS 5-12", 
                description: "Hands-on coding, Python & safe AI initiative for school students & campuses", 
                verified: true
            },
            { 
                label: "INTERNSHIPS", 
                href: "/internships", 
                icon: Briefcase, 
                badge: "CAREER", 
                description: "Industry verified virtual internships with official certificates", 
                verified: true
            },
            { 
                label: "HACKATHONS", 
                href: "/hackathons", 
                icon: Trophy, 
                badge: "GLOBAL", 
                description: "Participate in real-world industrial competitions and prizes", 
                verified: true
            },
            { 
                label: "LIVE CLASSES", 
                href: "/live-classes", 
                icon: Video, 
                badge: "INTERACTIVE", 
                description: "Join scheduled mentor-led live interactive coding sessions", 
                verified: true
            },
        ]
    },
    {
        title: "AI & DEV INNOVATION LABS",
        id: "labs",
        subtitle: "Neural Engines & Developer Tooling",
        items: [
            { label: "AI COPILOT", href: "/ai-weboryskills", icon: Bot, badge: "24/7", description: "Personal AI Mentor & interactive career roadmap", verified: true },
            { label: "AI NEXUS", href: "/ai-prep", icon: BrainCircuit, badge: "PRO", description: "Adaptive AI interview practice & skill evaluation", verified: true },
            { label: "DEVLAB IDE", href: "/playground", icon: Code2, badge: "LIVE", description: "In-browser multi-language compiler & code runner", verified: true },
            { label: "WORKFORCE OS", href: "/work-os", icon: Briefcase, badge: "MNC", description: "Employee & intern virtual workplace with live shifts & Google search", verified: true },
            { label: "WEBORY OS", href: "/simulator", icon: Monitor, badge: "STABLE", description: "Terminal-based virtual OS environment" },
            { label: "LOGICROOM 3D", href: "/viz", icon: Orbit, badge: "3D", description: "Interactive 3D code & data structure visualizer", verified: true },
            { label: "RESUME AI", href: "/resume-checker", icon: FileText, badge: "NEURAL", description: "AI-powered resume verification & ATS score", verified: true },
            { label: "CAREER ROADMAP", href: "/career-roadmap", icon: Compass, badge: "GUIDE", description: "Step-by-step role roadmaps for engineering", verified: true },
        ]
    },
    {
        title: "COMMUNITY & PLATFORM",
        id: "community",
        subtitle: "Global Network & Verification",
        items: [
            { label: "MENTORSHIP", href: "/mentorship", icon: MessagesSquare, badge: "ELITE", description: "One-on-one sessions with industry veterans", verified: true },
            { label: "CAMPUS AMBASSADOR", href: "/ambassador", icon: UserCircle, badge: "JOIN", description: "Lead campus communities and earn rewards", verified: true },
            { label: "TECH BLOG", href: "/blog", icon: BookOpen, description: "Latest platform engineering insights & articles" },
            { label: "CAREERS & JOBS", href: "/careers", icon: Briefcase, description: "Join our core engineering and operations team" },
            { label: "VERIFY CERTIFICATE", href: "/verify-certificate", icon: ShieldCheck, badge: "INSTANT", description: "Verify official Webory student credentials" },
            { label: "ABOUT US", href: "/about", icon: Info, description: "Our mission, vision and founding story" },
            { label: "SUPPORT & HELP DESK", href: "/support", icon: LifeBuoy, badge: "HELP", description: "Raise priority tickets, track status & quick resolution", verified: true },
            { label: "CONTACT US", href: "/contact", icon: Mail, description: "24/7 general desk & partnerships" },
        ]
    }
];

const SOCIALS = [
    { icon: Github, href: "#", name: "GitHub" },
    { icon: Linkedin, href: "https://www.linkedin.com/in/webory-skills-01244b3a9", name: "LinkedIn" },
    { icon: Instagram, href: "https://www.instagram.com/weboryskills", name: "Instagram" },
    { icon: Youtube, href: "https://www.youtube.com/@CodeWithWebory", name: "YouTube" },
];

export default function ExplorePage() {
    const router = useRouter();
    const { user } = useAuth();
    const [currentTime, setCurrentTime] = useState("");
    const [examsEnabled, setExamsEnabled] = useState(false);

    useEffect(() => {
        fetch("/api/settings")
            .then(res => res.json())
            .then(data => {
                if (data.examsEnabled !== undefined) {
                    setExamsEnabled(Boolean(data.examsEnabled));
                }
            })
            .catch(err => console.error("Failed to load settings in explore", err));
    }, []);

    useEffect(() => {
        const updateClock = () => {
            const now = new Date();
            setCurrentTime(now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }));
        };
        updateClock();
        const interval = setInterval(updateClock, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-[#050505] text-white pb-10 overflow-x-hidden selection:bg-blue-500/30 font-poppins tracking-tight">
            
            {/* Masterpiece Nebula Backdrop */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                {/* Technical Grid Overlay */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05] contrast-150 brightness-150 z-20" />
                <div 
                    className="absolute inset-0 opacity-[0.02] z-10" 
                    style={{ 
                        backgroundImage: `linear-gradient(#ffffff 1px, transparent 1px), linear-gradient(90deg, #ffffff 1px, transparent 1px)`,
                        backgroundSize: '40px 40px'
                    }} 
                />

                {/* Flowing Nebula Blobs */}
                <motion.div 
                    animate={{ 
                        opacity: [0.1, 0.2, 0.1],
                        scale: [1, 1.2, 1],
                    }}
                    transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                    className="absolute top-0 left-0 w-full h-[500px] bg-blue-600/10 blur-[150px] rounded-full" 
                />
            </div>

            {/* Premium Header Control Rail */}
            <div className="relative z-50 pt-safe px-4 sm:px-6 pt-32">
                <header className="flex flex-col gap-6 sm:gap-8">
                    <div className="flex items-center justify-between gap-2">
                         <div className="flex items-center gap-2 sm:gap-3">
                            <motion.button 
                                whileTap={{ scale: 0.9 }}
                                onClick={() => router.back()}
                                className="bg-white/[0.03] border border-white/10 px-3 sm:px-4 py-2 rounded-full flex items-center gap-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-gray-400 hover:text-white transition-all backdrop-blur-2xl whitespace-nowrap"
                            >
                                <ArrowLeft size={16} />
                                BACK
                            </motion.button>
                         </div>

                        <div className="flex items-center gap-2 sm:gap-4 bg-white/[0.03] border border-white/5 px-3 sm:px-4 py-2 rounded-full backdrop-blur-3xl shadow-xl min-w-0">
                            <span className="text-[10px] sm:text-[11px] font-bold text-blue-500 uppercase tracking-widest leading-none flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_8px_rgba(96,165,250,0.8)]" />
                                ONLINE
                            </span>
                            <div className="w-px h-3 bg-white/10" />
                            <div className="flex items-center gap-1.5 sm:gap-2 text-gray-400 whitespace-nowrap">
                                <Clock size={14} />
                                <span className="text-[10px] sm:text-[11px] font-bold">{currentTime}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-5 mt-2">
                         <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center shadow-2xl backdrop-blur-3xl flex-shrink-0">
                                <LayoutGrid size={28} className="text-blue-500 sm:w-[32px] sm:h-[32px]" />
                                <div className="absolute inset-0 bg-blue-500/10 blur-xl -z-10" />
                         </div>
                         <div className="min-w-0">
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tighter uppercase text-white leading-none truncate">
                                EXPLORE <span className="text-blue-400">INDEX</span>
                            </h1>
                            <p className="text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase tracking-[0.2em] sm:tracking-[0.3em] mt-2 truncate">Industrial Navigation Unit v.5</p>
                         </div>
                    </div>
                </header>
            </div>

            <main className="relative z-10 max-w-xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16">
                
                {MENU_RAIL_CATEGORIES.map((category, catIdx) => {
                    const isExamsVisible = examsEnabled || (user && (user.role === 'admin' || user.role === 'superadmin'));
                    const filteredItems = category.items.filter(item => {
                        if (item.href === "/exams" && !isExamsVisible) return false;
                        return true;
                    });

                    if (filteredItems.length === 0) return null;

                    return (
                    <section key={category.id} className="mb-16 sm:mb-20 last:mb-0 space-y-5 sm:space-y-6">
                        {/* Technical Section Divider */}
                        <div className="flex flex-col gap-2">
                             <div className="flex items-center gap-3">
                                <span className="text-xs sm:text-sm font-black text-blue-500 uppercase tracking-[0.2em] sm:tracking-[0.3em]">{category.title}</span>
                                <div className="flex-1 h-px bg-gradient-to-r from-blue-500/20 to-transparent" />
                             </div>
                             <p className="border-l border-blue-500/30 pl-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase tracking-widest">{category.subtitle}</p>
                        </div>

                        {/* Premium Vertical Rail */}
                        <div className="flex flex-col gap-2.5 sm:gap-3">
                            {filteredItems.map((item, itemIdx) => (
                                <motion.div
                                    key={itemIdx}
                                    initial={{ opacity: 0, x: -20 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: (catIdx * 0.1) + (itemIdx * 0.05), duration: 0.6 }}
                                    whileTap={{ scale: 0.98, x: 5 }}
                                    className="group relative"
                                >
                                    <Link 
                                        href={item.href}
                                        className="relative flex items-center justify-between p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-[#0A0A0A] border border-white/5 hover:bg-white/[0.04] hover:border-blue-500/20 transition-all duration-300 backdrop-blur-3xl overflow-hidden shadow-sm shadow-blue-500/5 group"
                                    >
                                        {/* Interaction Glow */}
                                        <div className="absolute inset-y-0 left-0 w-1 bg-blue-500/0 group-hover:bg-blue-500/60 transition-all" />
                                        
                                        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-center text-blue-400 group-hover:scale-110 group-hover:bg-blue-500/10 group-hover:text-blue-500 transition-all shadow-xl flex-shrink-0">
                                                <item.icon size={22} className="sm:w-[26px] sm:h-[26px]" strokeWidth={1.5} />
                                            </div>
                                            <div className="space-y-1 sm:space-y-1.5 min-w-0">
                                                <div className="flex items-center gap-1.5 sm:gap-2">
                                                    <h3 className="text-sm sm:text-base font-bold tracking-tight uppercase group-hover:text-blue-400 transition-colors truncate">{item.label}</h3>
                                                    {item.verified && (
                                                         <ShieldCheck size={12} className="text-blue-500 sm:w-[14px] sm:h-[14px]" />
                                                    )}
                                                </div>
                                                <p className="text-[10px] sm:text-xs font-medium text-gray-500 leading-none truncate">{item.description || "Access neural functionality"}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0 ml-2">
                                            {item.badge && (
                                                <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 hidden min-[360px]:inline-block">
                                                    {item.badge}
                                                </span>
                                            )}
                                            <ChevronRight size={18} className="text-gray-700 sm:w-[20px] sm:h-[20px] group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                                        </div>
                                    </Link>
                                </motion.div>
                            ))}
                        </div>
                    </section>
                    );
                })}

                {/* Final Professional Identity Rail */}
                <footer className="pt-10 sm:pt-12 pb-8 sm:pb-10 space-y-8 sm:space-y-10 border-t border-white/5">
                    <div className="flex flex-col items-center gap-8 sm:gap-10">
                        {/* Premium Social Rail */}
                        <div className="flex flex-wrap justify-center items-center gap-4 sm:gap-8 px-4 sm:px-8 py-4 rounded-2xl sm:rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-3xl shadow-2xl">
                            {SOCIALS.map((social, sIdx) => (
                                <Link 
                                    key={sIdx} 
                                    href={social.href} 
                                    className="group flex flex-col items-center gap-2"
                                >
                                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-center text-gray-500 group-hover:text-blue-400 group-hover:bg-blue-500/10 group-hover:border-blue-500/20 group-hover:scale-110 transition-all duration-300 shadow-xl">
                                        <social.icon size={20} className="sm:w-[24px] sm:h-[24px]" strokeWidth={1.5} />
                                    </div>
                                    <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-widest text-gray-600 group-hover:text-blue-500 transition-colors">
                                        {social.name}
                                    </span>
                                </Link>
                            ))}
                        </div>

                        <div className="flex flex-col items-center gap-5 text-center w-full">
                             <div className="flex justify-center gap-5 sm:gap-8">
                                {["PRIVACY", "TERMS", "SUPPORT"].map((l, i) => (
                                    <Link key={i} href="#" className="text-[10px] sm:text-xs font-bold text-gray-500 hover:text-blue-400 transition-colors">{l}</Link>
                                ))}
                            </div>
                            
                            {/* Detailed Branding Hub */}
                            <div className="flex flex-col items-center gap-4 w-full">
                                <div className="flex items-center gap-3">
                                     <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                                        <div className="w-4 h-4 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-[10px] font-black">W</div>
                                     </div>
                                     <div className="flex flex-col items-start leading-none gap-1">
                                        <span className="text-sm sm:text-base font-black tracking-tighter">WEBORY <span className="text-blue-500">SKILLS</span></span>
                                        <span className="text-[8px] sm:text-[9px] font-bold text-gray-600 tracking-widest uppercase">Official Industry Platform</span>
                                     </div>
                                </div>
                                <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/10 to-transparent mx-auto opacity-50" />
                            </div>
                        </div>
                    </div>

                    <div className="text-center space-y-4 sm:space-y-5">
                        <div className="space-y-2 opacity-60">
                             <p className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gray-500">WEBORY TECHNOLOGIES INC.</p>
                             <p className="text-[8px] sm:text-[9px] text-gray-600 font-bold uppercase tracking-widest leading-none">Industrial Navigation Operating System • EST. 2024</p>
                        </div>
                        <div className="flex justify-center gap-4 sm:gap-6 opacity-20 group-hover:opacity-100 transition-all">
                                <Cpu size={14} className="sm:w-[16px] sm:h-[16px] text-gray-700" />
                                <Activity size={14} className="sm:w-[16px] sm:h-[16px] text-gray-700" />
                                <Dna size={14} className="sm:w-[16px] sm:h-[16px] text-gray-700" />
                        </div>
                    </div>
                </footer>

            </main>
        </div>
    );
}

// Utility function
function cn(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}
