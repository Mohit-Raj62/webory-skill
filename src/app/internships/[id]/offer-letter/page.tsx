"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Printer, MapPin, Mail, Globe, ShieldCheck, Award, Phone, Download, FileText } from "lucide-react";
import { toast } from "sonner";

interface OfferLetterData {
    student: {
        firstName: string;
        lastName: string;
        email: string;
        gender?: string;
        college?: string;
        currentYear?: string;
        course?: string;
        branch?: string;
        rollNumber?: string;
        phone?: string;
    };
    internship: {
        title: string;
        company: string;
        location: string;
        type: string;
        stipend: string;
    };
    startDate: string;
    offerDate: string;
    duration: string;
    appliedAt: string;
    refNo?: string;
    hasApprovedCollegeLetter?: boolean;
}

export default function OfferLetterPage() {
    const params = useParams();
    const router = useRouter();
    const [data, setData] = useState < OfferLetterData | null > (null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState < string | null > (null);

    useEffect(() => {
        const fetchOfferLetter = async () => {
            setLoading(true);
            setError(null);
            try {
                console.log(`[Offer Letter] Fetching for Internship: ${params.id}`);
                const res = await fetch(`/api/student/internships/${params.id}/offer-letter`);
                const json = await res.json();

                if (!res.ok) {
                    console.error("[Offer Letter] API Error:", json);
                    setError(json.error || `Error ${res.status}: Failed to load offer letter`);
                    return;
                }

                setData(json);
                console.log("[Offer Letter] Data loaded successfully");
            } catch (err: any) {
                console.error("[Offer Letter] Fetch Exception:", err);
                setError("A network error occurred. Please check your internet connection.");
            } finally {
                setLoading(false);
            }
        };

        fetchOfferLetter();
    }, [params.id, router]);

    const handlePrint = () => {
        window.print();
    };

    const handleDownloadApprovalLetter = () => {
        if (!data?.hasApprovedCollegeLetter) {
            toast.error("No college approval letter was uploaded during application. Please download your official Webory Company NOC Letter instead.");
            return;
        }
        window.open(`/api/student/internships/${params.id}/approved-college-letter`, '_blank');
    };

    const handleDownloadNocLetter = () => {
        window.open(`/api/student/internships/${params.id}/noc-letter`, '_blank');
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-center gap-4 px-4">
                <div className="w-10 h-10 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="flex flex-col items-center">
                    <p className="text-gray-400 font-mono text-xs uppercase tracking-widest animate-pulse">Initializing Document Protocol...</p>
                    <p className="text-[10px] text-gray-600 font-mono mt-1">ID: {params.id}</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#111] flex items-center justify-center p-4">
                <div className="max-w-md w-full bg-black/40 backdrop-blur-2xl border border-white/5 rounded-[2rem] p-10 text-center shadow-[0_0_50px_rgba(0,0,0,0.5)]">
                    <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-8 border border-red-500/20 rotate-3">
                        <Printer className="w-8 h-8 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-4">Letter Unavailable</h2>
                    <p className="text-gray-500 text-sm mb-10 leading-relaxed font-mono">
                        {error}
                    </p>
                    <div className="space-y-3">
                        <Button 
                            onClick={() => window.location.reload()} 
                            className="w-full bg-white text-black hover:bg-gray-200 h-14 rounded-xl font-bold text-lg"
                        >
                            Retry Connection
                        </Button>
                        <Button 
                            variant="ghost" 
                            onClick={() => router.push('/profile')} 
                            className="w-full text-gray-500 hover:text-white h-12"
                        >
                            Back to Dashboard
                        </Button>
                    </div>
                </div>
            </div>
        );
    }

    if (!data) return null;

    const formattedDate = new Date(data.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    const displayedDate = data.offerDate ? new Date(data.offerDate) : new Date(data.appliedAt);
    
    const studentTitle = data.student.gender 
        ? (data.student.gender.toLowerCase() === 'female' ? 'Ms.' : 'Mr.')
        : 'Mr./Ms.';
    const offerDate = displayedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });

    return (
        <div className="min-h-screen bg-gray-100 py-8 print:py-0 print:bg-white relative">
            <style dangerouslySetInnerHTML={{__html: `
                @media print {
                    @page {
                        margin: 0;
                    }
                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}} />
            {/* Top Action Bar (Mobile & Desktop) */}
            <div className="print:hidden max-w-[210mm] mx-auto mb-4 px-4 sm:px-0 flex flex-wrap items-center justify-between gap-3">
                <Button 
                    onClick={() => router.push("/profile")} 
                    variant="outline" 
                    size="sm" 
                    className="bg-white hover:bg-gray-50 border-gray-200 text-gray-700 shadow-sm"
                >
                    ← Back to Profile
                </Button>
                <div className="flex flex-wrap items-center gap-2">
                    <Button 
                        onClick={handleDownloadNocLetter} 
                        className="bg-[#0b1c3d] hover:bg-[#152e60] text-white shadow-sm font-medium text-xs sm:text-sm flex items-center gap-1.5"
                    >
                        <FileText className="h-4 w-4 text-[#c5a059]" />
                        Official Company NOC
                    </Button>
                    <Button 
                        onClick={handleDownloadApprovalLetter} 
                        className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm font-medium text-xs sm:text-sm flex items-center gap-1.5"
                    >
                        <Download className="h-4 w-4" />
                        Stamped College Letter
                    </Button>
                    <Button 
                        onClick={handlePrint} 
                        className="bg-[#1a237e] hover:bg-[#1a237e]/90 text-white shadow-sm font-medium text-xs sm:text-sm flex items-center gap-1.5"
                    >
                        <Printer className="h-4 w-4" />
                        Print Offer Letter
                    </Button>
                </div>
            </div>

            {/* Offer Letter - A4 Size */}
            <div className="w-[210mm] print:w-full print:max-w-none mx-auto p-10 print:px-6 print:py-4 bg-white text-black min-h-[297mm] print:min-h-0 print:h-auto print:text-[10px] leading-relaxed shadow-[0_0_40px_rgba(0,0,0,0.1)] print:shadow-none relative overflow-hidden box-border">
                
                {/* Background Watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none z-0">
                     <ShieldCheck size={600} />
                </div>

                <div className="relative z-10">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-6 pb-4 border-b-2 border-[#1a237e] print:mb-2 print:pb-2">
                        {/* Logo */}
                        <div className="flex flex-col">
                            <div className="flex items-center gap-3 mb-1.5">
                                <Award className="text-[#c5a059] w-8 h-8 print:w-6 print:h-6" />
                                <div className="text-left">
                                    <h2 className="text-xl print:text-lg font-bold text-[#1a237e] tracking-wide uppercase font-serif">
                                        WEBORY <span className="relative inline-block ml-1.5">
                                            <span className="absolute -top-1.5 left-[30%] -translate-x-1/2 flex gap-1">
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9933]"></span>
                                                <span className="w-1.5 h-1.5 rounded-full bg-gray-300 border border-gray-200"></span>
                                                <span className="w-1.5 h-1.5 rounded-full bg-[#138808]"></span>
                                            </span>
                                            SKILLS
                                        </span>
                                    </h2>
                                    <p className="text-[11px] text-[#c5a059] tracking-[0.2em] uppercase font-semibold mt-0.5">Excellence in Education</p>
                                </div>
                            </div>
                            <div className="mt-1 text-[9.5px] text-gray-500 font-bold uppercase tracking-wider pl-11">
                                Govt. of India Recognized Startup
                            </div>
                            <div className="text-[9.5px] text-[#c5a056] font-bold font-mono tracking-widest mt-0.5 pl-11">
                                MSME Reg: UDYAM-BR-26-0208472
                            </div>
                        </div>

                        {/* Company Info */}
                        <div className="text-right text-[11px] text-gray-600 space-y-1 print:text-[9.5px]">
                            <p className="font-bold text-[#1a237e] text-xs print:text-[10px] tracking-wide uppercase">WEBORY SKILLS PLATFORM</p>
                            <p className="flex items-center justify-end gap-1.5"><MapPin size={11} className="text-[#c5a059]" /> Patna, Bihar, India</p>
                            <p className="flex items-center justify-end gap-1.5"><Phone size={11} className="text-[#c5a059]" /> +91 94734 71153</p>
                            <p className="flex items-center justify-end gap-1.5"><Mail size={11} className="text-[#c5a059]" />info@weboryskills.in</p>
                            <p className="flex items-center justify-end gap-1.5"><Globe size={11} className="text-[#c5a059]" /> www.weboryskills.in</p>
                        </div>
                    </div>

                    {/* Meta Info (Date / Ref) */}
                    <div className="flex justify-between items-end mb-5 print:mb-2">
                        <div className="text-xs text-gray-700 print:text-[10px] font-mono bg-gray-50 print:bg-transparent print:border-none print:px-0 px-2.5 py-1 rounded border border-gray-100">
                            <span className="font-semibold text-gray-900">Ref No:</span> {data.refNo || `WS/INT/${new Date(data.appliedAt || new Date()).getFullYear()}${String(new Date(data.appliedAt || new Date()).getMonth() + 1).padStart(2, '0')}/${(params.id as string)?.length >= 24 ? String(parseInt((params.id as string).substring(18, 24), 16) % 100000).padStart(5, '0') : '00001'}`}
                        </div>
                        <div className="text-xs text-gray-700 print:text-[10px] font-mono bg-gray-50 print:bg-transparent print:border-none print:px-0 px-2.5 py-1 rounded border border-gray-100">
                            <span className="font-semibold text-gray-900">Date:</span> {offerDate}
                        </div>
                    </div>
                    {/* Heading / Title */}
                    <div className="mb-5 print:mb-2 flex flex-col items-center justify-center text-center">
                        <h1 className="text-xl print:text-base font-bold text-[#1a237e] tracking-[0.12em] uppercase font-serif mb-1.5 border-b-2 border-[#c5a059] pb-1 inline-block px-2">
                           OFFICIAL Internship Offer Letter
                        </h1>
                        <p className="text-sm print:text-xs font-semibold text-gray-800">
                            For the Position of <span className="text-[#c5a059]">{data.internship.title}</span>
                        </p>
                        <div className="mt-1 text-[#990000] font-bold tracking-widest uppercase text-[9.5px] print:text-[8.5px]">
                            — Issued by Webory Skills —
                        </div>
                    </div>

                    {/* Recipient Details */}
                    <div className="mb-5 print:mb-2 bg-[#fbfbfe] print:bg-transparent border border-gray-100 print:border-none rounded-lg p-3 print:p-0">
                        <p className="font-semibold text-gray-500 print:text-[9.5px] uppercase tracking-wider text-[11px] mb-0.5">To,</p>
                        <p className="font-bold text-base print:text-sm text-[#1a237e]">
                            {data.student.firstName} {data.student.lastName}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-600 print:text-[9.5px] mt-1">
                            {data.student.email && (
                                <p><span className="font-medium text-gray-800">Email:</span> {data.student.email}</p>
                            )}
                            {data.student.phone && (
                                <p><span className="font-medium text-gray-800">Contact:</span> {data.student.phone}</p>
                            )}
                            {data.student.college && (
                                <p><span className="font-medium text-gray-800">College:</span> {data.student.college}</p>
                            )}
                            {(data.student.course || data.student.branch) && (
                                <p>
                                    <span className="font-medium text-gray-800">Course / Branch:</span> {[data.student.course, data.student.branch].filter(Boolean).join(" - ")}
                                </p>
                            )}
                            {data.student.rollNumber && (
                                <p><span className="font-medium text-gray-800">Roll / Reg No:</span> {data.student.rollNumber}</p>
                            )}
                            {data.student.currentYear && (
                                <p><span className="font-medium text-gray-800">Current Year:</span> {data.student.currentYear}</p>
                            )}
                        </div>
                    </div>


                    {/* Letter Body */}
                    <div className="space-y-3 print:space-y-1 mb-6 print:mb-2 text-justify text-gray-800 text-xs sm:text-[13px] print:text-[9.5px] print:leading-snug leading-relaxed">
                        <p>Dear {studentTitle} <span className="font-semibold text-black">{data.student.firstName}</span>,</p>

                        <p>
                            Following your application and successful completion of the interview process, we are delighted to offer you the position of <span className="font-semibold text-[#1a237e]">{data.internship.title}</span> at <span className="font-semibold">{data.internship.company}</span>. We are confident that your skills, dedication, and enthusiasm will make a valuable contribution to our team.
                        </p>

                        <p>
                            We were highly impressed with your background, skills, and enthusiasm, and we believe that your contribution will be valuable to our team's goals and your own professional growth.
                        </p>

                        <div className="my-5 print:my-1.5 border-y border-gray-200 py-3.5 print:py-1">
                            <p className="font-bold mb-3 print:mb-1 text-[#1a237e] uppercase tracking-[0.15em] text-xs print:text-[9px] text-left">Internship Details</p>
                            <div className="grid grid-cols-2 gap-x-8 gap-y-3 print:gap-y-1">
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Role</span>
                                    <span className="font-bold text-[#1a237e] text-xs sm:text-sm print:text-xs mt-0.5">{data.internship.title}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Company</span>
                                    <span className="font-semibold text-gray-900 text-xs sm:text-sm print:text-xs mt-0.5">{data.internship.company}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Location & Model</span>
                                    <span className="font-medium text-gray-800 text-xs sm:text-sm print:text-xs mt-0.5">
                                        {data.internship.location} ({data.internship.type?.toLowerCase() === 'internship' ? 'Virtual / Remote' : data.internship.type})
                                    </span>
                                </div>
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Duration</span>
                                    <span className="font-medium text-gray-800 text-xs sm:text-sm print:text-xs mt-0.5">{data.duration}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Start Date</span>
                                    <span className="font-medium text-gray-800 text-xs sm:text-sm print:text-xs mt-0.5">{formattedDate}</span>
                                </div>
                                <div className="flex flex-col border-b border-gray-100 pb-1.5">
                                    <span className="text-[9.5px] print:text-[8.5px] uppercase font-bold text-gray-500 tracking-widest">Stipend</span>
                                    <span className="font-bold text-[#c5a059] text-xs sm:text-sm print:text-xs mt-0.5">{data.internship.stipend}</span>
                                </div>
                            </div>
                        </div>

                        <p className="font-bold mt-4 print:mt-1 mb-2 text-[#1a237e] uppercase tracking-wider text-xs print:text-[9px] break-after-avoid">Terms and Conditions:</p>
                        <ul className="list-disc pl-5 space-y-1.5 print:space-y-0.5 text-gray-700 text-xs print:text-[9.5px] leading-relaxed print:leading-tight">
                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Scope of Work:</span> During the internship, you will perform tasks, assignments, and projects assigned by your mentor or reporting manager. You are expected to complete your responsibilities with dedication and within the given timelines.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Confidentiality:</span> You may have access to confidential information related to the company, its clients, or projects. Such information must remain confidential and must not be shared with any third party during or after the internship without prior written permission.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Code of Conduct:</span> You are expected to maintain professional behavior, follow the company's policies, respect mentors and fellow interns, and uphold ethical standards throughout the internship.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Attendance & Performance:</span> Regular participation, timely submission of assigned tasks, and satisfactory performance are required throughout the internship.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Certificate Eligibility:</span> The Internship Certificate and any applicable Letter of Recommendation will be issued only upon successful completion of the internship and fulfillment of all assigned requirements.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Intellectual Property:</span> Any work, project, code, design, or content developed during the internship for the company shall remain the intellectual property of Webory Skills unless otherwise agreed in writing.
                            </li>

                            <li className="break-inside-avoid">
                                <span className="font-semibold text-gray-900">Termination:</span> Webory Skills reserves the right to discontinue the internship in cases of misconduct, violation of company policies, confidentiality breaches, prolonged inactivity, or unsatisfactory performance.
                            </li>
                        </ul>

                        <p className="pt-2 print:pt-1 font-medium text-gray-900 text-xs print:text-[9.5px] break-inside-avoid">
                            By accepting this offer, you acknowledge that you have read, understood, and agreed to the terms and conditions of this internship. We look forward to welcoming you to Webory Skills and wish you a successful learning experience.
                        </p>
                    </div>

                    {/* Signatures & Seals */}
                    <div className="mt-8 print:mt-2 flex justify-between items-end break-inside-avoid px-1">
                        
                        {/* 1. Signature (Left) */}
                        <div className="text-left w-1/3">
                            <p className="mb-2 print:mb-1 text-gray-600 font-medium text-xs print:text-[9.5px]">Sincerely,</p>
                            <div className="h-14 print:h-11 flex items-end mb-1 relative">
                                <img 
                                    src="/signatures/ceo-signature.png" 
                                    alt="CEO Signature" 
                                    className="max-h-14 print:max-h-11 w-auto object-contain transform -rotate-1 relative z-10 filter drop-shadow-sm" 
                                />
                            </div>
                            <div className="border-t border-gray-800 w-[170px] pt-1.5 mt-1">
                                <p className="text-gray-900 print:text-xs text-sm font-bold uppercase tracking-wider">Mohit Sinha</p>
                                <p className="text-xs text-gray-600 print:text-[10px] font-medium">Founder & CEO</p>
                                <p className="text-xs text-[#1a237e] font-bold print:text-[9px] mt-0.5 tracking-wide">WEBORY SKILLS</p>
                            </div>
                        </div>

                        {/* 2. Official Seal (Center) */}
                        <div className="flex flex-col items-center justify-end pb-1 w-1/3">
                            <img 
                                src="/assets/webory-official-seal.png" 
                                alt="Webory Official Seal" 
                                className="w-24 h-24 print:w-20 print:h-20 object-contain drop-shadow-md select-none pointer-events-none"
                            />
                        </div>

                        {/* 3. Official Logos (Right) */}
                        <div className="flex flex-col items-end justify-end pb-1 w-1/3">
                            <div className="flex gap-2 w-full max-w-[150px] print:max-w-[120px] justify-end">
                                <img 
                                    src="/assets/skill-india.svg" 
                                    alt="Skill India Logo" 
                                    className="w-1/2 h-auto object-contain bg-white rounded shadow-sm border border-gray-100 p-1"
                                />
                                <img 
                                    src="/assets/msme-logo.jpg" 
                                    alt="MSME Logo" 
                                    className="w-1/2 h-auto object-contain bg-white rounded shadow-sm border border-gray-100 p-1"
                                />
                            </div>
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="mt-10 print:mt-4 pt-3 border-t border-gray-200 text-center flex flex-col items-center avoid-break-inside">
                        <p className="text-[11px] print:text-[9px] text-gray-500 font-medium">This is a system-generated offer letter and does not require a physical signature.</p>
                        <p className="text-[9.5px] print:text-[7.5px] text-gray-400 mt-0.5 font-bold tracking-widest uppercase">Webory Skills • Empowering the Future • MSME Registered</p>
                    </div>
                </div>
            </div>

            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&family=Great+Vibes&display=swap');
                .font-serif {
                    font-family: 'Playfair Display', serif;
                }
                .font-cursive {
                    font-family: 'Great Vibes', cursive;
                }
                @media print {
                    @page {
                        size: A4 portrait;
                        margin: 0mm;
                    }
                    body {
                        background: white;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .avoid-break-inside {
                         break-inside: avoid;
                    }
                    /* Ensure background images/colors are printed */
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        color-adjust: exact !important;
                    }
                }
            `}</style>
        </div>
    );
}
