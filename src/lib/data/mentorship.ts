export interface MentorshipPlan {
    id: string;
    name: string;
    price: number;
    tagline: string;
    cadence: string;
    popular?: boolean;
    features: string[];
}

export const MENTORSHIP_PLANS: MentorshipPlan[] = [
    {
        id: "standard",
        name: "Standard",
        price: 999,
        tagline: "Focused guidance for beginners and college projects",
        cadence: "1 Live Session / Month",
        features: [
            "1 dedicated 1:1 mentor video session (45 min)",
            "Personalized monthly skill roadmap",
            "GitHub & portfolio project review",
            "Peer developer community access",
            "Curated practice sheets & resources",
        ],
    },
    {
        id: "pro",
        name: "Pro",
        price: 2999,
        tagline: "Structured weekly accountability for rapid growth",
        cadence: "4 Live Sessions / Month",
        popular: true,
        features: [
            "4 weekly 1:1 mentor sessions (45 min each)",
            "Line-by-line PR & architecture code reviews",
            "Resume, LinkedIn & GitHub optimization",
            "Mock technical & DSA interviews",
            "Priority community & Q&A support",
        ],
    },
    {
        id: "elite",
        name: "Elite",
        price: 5999,
        tagline: "End-to-end career acceleration & interview prep",
        cadence: "Weekly 1:1 + Direct Chat",
        features: [
            "Weekly 1:1 deep-dive sessions + on-demand check-ins",
            "Direct WhatsApp mentor support for blockers",
            "System design & production deployment coaching",
            "Unlimited mock interviews & referral readiness",
            "Custom capstone project architecture guidance",
        ],
    },
];

export const MENTORSHIP_FAQS = [
    {
        q: "How does Webory Skills 1:1 mentorship work?",
        a: "Once you select a plan (Standard, Pro, or Elite), we match you with an experienced software engineer aligned with your tech stack and career goal. You get scheduled 45-minute 1:1 video calls, live GitHub code reviews, a personalized learning roadmap, and actionable weekly assignments.",
    },
    {
        q: "Who is this mentorship program built for?",
        a: "It is designed for B.Tech, BCA, MCA, and diploma students as well as fresh graduates and early-career developers across India who want structured guidance for full-stack development, internships, campus placements, and off-campus software engineering roles.",
    },
    {
        q: "What is the difference between Standard, Pro, and Elite plans?",
        a: "Standard (₹999/month) includes 1 monthly 1:1 session and a personalized roadmap. Pro (₹2,999/month) adds weekly 1:1 sessions, line-by-line PR reviews, resume optimization, and mock interviews. Elite (₹5,999/month) includes weekly deep-dives, direct WhatsApp mentor access, unlimited mock interviews, and custom system design coaching.",
    },
    {
        q: "Can mentorship help me get ready for internships and placements?",
        a: "Yes. Mentors review your live projects, fix weak GitHub repositories, conduct realistic DSA and system design mock interviews, and help refine your resume and interview storytelling for tech internships and full-time SDE interviews.",
    },
    {
        q: "What if I have college exams and need to reschedule a session?",
        a: "Sessions are flexible around university exams and semester schedules. You can reschedule your 1:1 call in advance with your mentor so you never lose a paid session.",
    },
    {
        q: "Is Webory Skills a recognized EdTech platform, and can I cancel anytime?",
        a: "Yes, Webory Skills is a Government of India recognized MSME EdTech startup (UDYAM-BR-26-0208472). Mentorship plans have transparent monthly pricing with zero lock-in contracts—you can pause or cancel anytime.",
    },
];
