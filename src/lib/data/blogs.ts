export function formatBlogDate(
    dateInput?: string | Date | null,
    includeYear = true
): string {
    if (!dateInput) return "--";
    const d = new Date(dateInput);
    if (isNaN(d.getTime())) return "--";
    return d.toLocaleDateString("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        ...(includeYear ? { year: "numeric" } : {}),
    });
}

export interface BlogPostData {
    _id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    coverImage: string | null;
    category: string;
    tags: string[];
    isFeatured: boolean;
    readTime: number;
    likesCount?: number;
    viewsCount?: number;
    publishedAt: string;
    keyTakeaways?: string[];
    faqs?: { q: string; a: string }[];
    author: {
        firstName: string;
        lastName: string;
        avatar: string | null;
        bio?: string;
        expertise?: string;
    };
}

export const EDITORIAL_BLOGS: BlogPostData[] = [
    {
        _id: "editorial-webory-skills-internships-msme",
        title: "Why Webory Skills Is Redefining Practical Tech Internships & Skill Education in India",
        slug: "webory-skills-verified-internships-msme-guide",
        excerpt:
            "Discover how Webory Skills (Govt. MSME Recognized UDYAM-BR-26-0208472) bridges college theory and real software engineering through live projects, verified certificates, and official NOCs.",
        coverImage: null,
        category: "Career",
        tags: ["Webory Skills", "Tech Internships India", "MSME Certified", "Mohit Sinha", "Engineering Careers"],
        isFeatured: true,
        readTime: 6,
        publishedAt: "2026-11-28T10:00:00.000Z",
        keyTakeaways: [
            "Webory Skills is a Govt. of India recognized MSME EdTech platform (UDYAM-BR-26-0208472) founded by Mohit Sinha.",
            "Every internship includes an official Offer Letter, a downloadable Company NOC Letter for college TPOs, and QR-verified completion certificates.",
            "Students build production-grade full-stack, AI, and backend projects instead of submitting copy-paste theoretical reports.",
        ],
        faqs: [
            {
                q: "Is Webory Skills government recognized?",
                a: "Yes. Webory Skills is officially registered under MSME (Govt. of India) with registration number UDYAM-BR-26-0208472, and its internship letters and certificates include verifiable institutional details.",
            },
            {
                q: "Does Webory Skills provide an Offer Letter and NOC for college submission?",
                a: "Yes. Selected interns receive an instant digital Offer Letter, an official Webory Company NOC Letter addressed to their college Principal/TPO, and can also download their stamped College Approval Letter.",
            },
        ],
        author: {
            firstName: "Mohit",
            lastName: "Sinha",
            avatar: "/mohit-sinha.jpg",
            bio: "Founder & CEO at Webory Skills. Focused on practical software engineering education, DevLab tooling, and campus-to-industry readiness across India.",
            expertise: "Founder & CEO • Webory Skills",
        },
        content: `
            <p>Across India, lakhs of B.Tech, BCA, MCA, and diploma students graduate every year after spending four years memorizing syntax and writing exam definitions—only to face rejection in technical interviews because they have never shipped real software. <strong>Webory Skills</strong> was founded in Patna, Bihar to solve this exact skill gap.</p>

            <h2>What Makes Webory Skills Different From Traditional Platforms?</h2>
            <p>Most online learning platforms sell pre-recorded video playlists that leave students stuck in "tutorial hell." Webory Skills combines structured industry cohorts, interactive <strong>AI DevLab</strong> practice environments, real-world virtual internships, and 1:1 engineering mentorship under one unified ecosystem.</p>
            <ul>
                <li><strong>Govt. of India MSME Recognized:</strong> Officially registered under MSME (<code>UDYAM-BR-26-0208472</code>), giving colleges, Training &amp; Placement Officers (TPOs), and recruiters transparent institutional credibility.</li>
                <li><strong>Production-Grade Internships:</strong> Interns work on real architecture tasks—authentication flows, REST APIs, database schemas, and responsive UI systems—instead of static toy templates.</li>
                <li><strong>Complete College Documentation:</strong> Every intern gets an official Offer Letter, a formal Company No Objection Certificate (NOC) addressed to their university, and a QR-verified Certificate of Completion.</li>
            </ul>

            <h2>Built for Tier-2, Tier-3 &amp; Metro Engineering Students Alike</h2>
            <p>Talent is distributed everywhere across India, even when campus exposure isn&apos;t. Whether a student is studying in Patna, Dehradun, Jaipur, Pune, or Bengaluru, Webory Skills provides flexible virtual internships designed around university semester timetables and lab exams.</p>

            <h2>Verified Credentials Recruiters Can Trust</h2>
            <p>Fake certificates hurt genuine students. Every certificate and internship credential issued on Webory Skills includes a unique Certificate ID and instant QR verification portal so HRs and college faculty can validate authenticity in seconds.</p>

            <h2>How to Start Your Journey on Webory Skills</h2>
            <p>Students can explore structured <a href="/courses">engineering courses</a>, apply directly to domain-specific <a href="/internships">verified internships</a> (such as Full-Stack MERN, Backend Engineering, Python/AI, or Frontend Development), or book <a href="/mentorship">1:1 engineering mentorship</a> for personalized code reviews and mock interviews.</p>
        `,
    },
    {
        _id: "editorial-mern-nextjs-roadmap-2026",
        title: "Complete Full-Stack MERN & Next.js Roadmap for Engineering Students in 2026",
        slug: "full-stack-mern-nextjs-roadmap-india-2026",
        excerpt:
            "A practical, week-by-week Full-Stack Web Development roadmap covering TypeScript, React, Next.js App Router, Node.js, MongoDB indexing, and real projects recruiters shortlist.",
        coverImage: null,
        category: "Development",
        tags: ["MERN Stack", "Next.js", "Web Development Roadmap", "Full Stack", "Webory Skills"],
        isFeatured: false,
        readTime: 7,
        publishedAt: "2026-11-24T09:30:00.000Z",
        keyTakeaways: [
            "Master JavaScript internals, async/await, and TypeScript types before jumping into frameworks.",
            "Learn React Server Components, Next.js App Router, and clean REST API validation with MongoDB & Mongoose.",
            "Build 2 deep production-level projects with authentication, role-based access, and cloud deployment rather than 10 small clones.",
        ],
        faqs: [
            {
                q: "Should beginners learn MERN stack or Next.js in 2026?",
                a: "Start with core JavaScript, Node.js, Express/API design, MongoDB, and React fundamentals, then adopt Next.js App Router and TypeScript for full-stack production apps.",
            },
        ],
        author: {
            firstName: "Webory",
            lastName: "Editorial",
            avatar: null,
            bio: "Technical curriculum and engineering team at Webory Skills.",
            expertise: "Full-Stack & Systems Engineering",
        },
        content: `
            <p>Full-Stack Web Development remains one of the fastest paths for Indian engineering students to land internships and software engineer roles—provided you focus on architecture rather than memorizing boilerplate.</p>

            <h2>Phase 1: Web Foundations &amp; Modern JavaScript (Weeks 1–3)</h2>
            <p>Before installing any framework, get fluent with semantic HTML, Flexbox/CSS Grid, Tailwind CSS responsiveness, closures, Promises, <code>async/await</code>, and HTTP status codes. Add <strong>TypeScript</strong> early so you catch data-shape bugs at compile time.</p>

            <h2>Phase 2: Frontend Architecture with React &amp; Next.js (Weeks 4–7)</h2>
            <ul>
                <li>Component composition, controlled forms, and state management without unnecessary re-renders.</li>
                <li>Next.js App Router: Server Components vs Client Components, dynamic routes, SEO metadata, and API route handlers.</li>
                <li>Accessibility, loading skeletons, and responsive design across 320px mobile to desktop screens.</li>
            </ul>

            <h2>Phase 3: Backend Engineering &amp; MongoDB (Weeks 8–11)</h2>
            <p>Recruiters test whether you can protect data and handle edge cases:</p>
            <ul>
                <li><strong>Authentication &amp; Security:</strong> JWT cookies, password hashing with bcrypt, OAuth flows, and role-based route protection.</li>
                <li><strong>Database Design:</strong> Designing normalized vs embedded MongoDB schemas, compound indexes for fast queries, and pagination.</li>
                <li><strong>File &amp; PDF Pipelines:</strong> Handling media uploads, server-side PDF generation, and clean error logging.</li>
            </ul>

            <h2>Phase 4: Deployment &amp; Proof of Work (Week 12+)</h2>
            <p>Ship your code to production with proper environment variables, write a clear README with architecture diagrams, and showcase live demos. Ready to build alongside experienced mentors? Apply for our <a href="/internships">Full-Stack MERN Internship</a> or explore guided <a href="/courses">Webory Skills courses</a>.</p>
        `,
    },
    {
        _id: "editorial-college-noc-approval-guide",
        title: "College Approval Letter vs Company NOC: Complete Internship Documentation Guide",
        slug: "college-noc-internship-approval-letter-guide",
        excerpt:
            "Confused between a College Approval Letter, Offer Letter, and Company NOC for your semester internship? Understand every document required by Indian university TPO cells.",
        coverImage: null,
        category: "Career",
        tags: ["Internship NOC", "College Approval Letter", "TPO Guide", "Offer Letter", "Webory Skills"],
        isFeatured: false,
        readTime: 5,
        publishedAt: "2026-11-20T11:00:00.000Z",
        keyTakeaways: [
            "An Offer Letter confirms your internship role, start date, duration, and stipend/terms.",
            "A Company NOC & Acceptance Letter assures your college Principal/HOD/TPO that the internship will not clash with regular university classes or exams.",
            "A Stamped College Approval Letter returns the college's own letter bearing Webory Skills' official seal and authorized CEO signature.",
        ],
        faqs: [
            {
                q: "What is the difference between a College Approval Letter and a Company NOC?",
                a: "A College Approval Letter is issued or signed by your college and stamped/approved by the company, whereas a Company NOC (No Objection Certificate) is issued on the company letterhead confirming internship acceptance and flexible academic timing.",
            },
        ],
        author: {
            firstName: "Piyush",
            lastName: "Kashyap",
            avatar: "/piyush-kashyap.jpg",
            bio: "Chief Operating Officer (COO) at Webory Skills, overseeing university partnerships, internship operations, and student verification.",
            expertise: "COO • Campus & Internship Operations",
        },
        content: `
            <p>Every semester, thousands of B.Tech, BCA, and MCA students secure a tech internship—only to get stuck at their college Training &amp; Placement (TPO) desk because of missing documentation. Here is a clear breakdown of the three key internship documents in Indian universities.</p>

            <h2>1. Official Internship Offer Letter</h2>
            <p>Issued by the hiring organization after selection, the Offer Letter states your allotted role, commencement date, internship duration, work mode (virtual/hybrid), and terms of conduct. At Webory Skills, selected interns can print or download their signed Offer Letter directly from their student dashboard.</p>

            <h2>2. Company NOC &amp; Acceptance Letter</h2>
            <p>Many autonomous colleges, state technical universities (like AKTU, RGPV, BEU, RTU, VMSB UTU), and AICTE-affiliated institutes ask for a <strong>No Objection Certificate (NOC) &amp; Acceptance Letter</strong> from the company. On Webory Skills, our automated Company NOC includes:</p>
            <ul>
                <li>Formal addressing to the Principal / HOD / TPO with your exact college name, course, branch, and roll number.</li>
                <li>Explicit academic flexibility assurance so regular lectures and semester exams are never hindered.</li>
                <li>Official Webory Skills seal, MSME registration number, Skill India alignment, and authorized signatory verification.</li>
            </ul>

            <h2>3. Stamped &amp; Approved College Letter</h2>
            <p>Some colleges give students their own pre-formatted university internship letter to be countersigned and stamped by the company. On Webory Skills, you can upload your college&apos;s letter during application and download the <strong>officially stamped and CEO-signed copy</strong> directly from your Offer Letter portal.</p>

            <p>Need verified internship experience with zero campus paperwork hassle? Browse active openings on our <a href="/internships">Internships Portal</a>.</p>
        `,
    },
    {
        _id: "editorial-code-reviews-mentorship",
        title: "Why 1:1 Code Reviews Beat Endless Video Tutorials for Landing Your First SDE Role",
        slug: "system-design-code-review-mentorship-guide",
        excerpt:
            "Watching 40 hours of tutorials won't prepare you for technical interviews. Learn how live GitHub PR reviews, debugging sessions, and mock interviews accelerate real engineering readiness.",
        coverImage: null,
        category: "Development",
        tags: ["1:1 Mentorship", "Code Review", "SDE Preparation", "DSA", "System Design"],
        isFeatured: false,
        readTime: 5,
        publishedAt: "2026-11-15T14:00:00.000Z",
        keyTakeaways: [
            "Passive video watching creates the illusion of competence until you face a blank editor or live coding round.",
            "Line-by-line PR reviews expose hidden bugs, poor error handling, N+1 queries, and naming weaknesses.",
            "Weekly 1:1 accountability keeps your GitHub streak and interview preparation consistent.",
        ],
        author: {
            firstName: "Vijay",
            lastName: "Kumar",
            avatar: null,
            bio: "Director of Education at Webory Skills & alumnus of IIT Mandi, mentoring engineers in core CS, algorithms, and scalable systems.",
            expertise: "Director of Education • IIT Mandi Alumnus",
        },
        content: `
            <p>Have you ever finished a 15-hour YouTube clone project, opened a fresh repository the next day, and felt completely blank? That gap happens because watching someone else write clean code is completely different from designing and debugging it yourself.</p>

            <h2>The Missing Feedback Loop in Self-Learning</h2>
            <p>In real software companies, junior engineers grow rapidly because every pull request is reviewed by a senior developer. They immediately catch edge cases you wouldn&apos;t notice alone:</p>
            <ul>
                <li>Unindexed database queries that break when data grows beyond 10,000 rows.</li>
                <li>Missing authentication checks or leaked error stack traces on API routes.</li>
                <li>Hard-to-maintain component coupling and duplicate state logic.</li>
            </ul>

            <h2>What Happens in a Webory Skills 1:1 Mentorship Session?</h2>
            <p>During a 45-minute live session on <a href="/mentorship">Webory Skills Mentorship</a>, mentors audit your recent commits, walk through system design tradeoffs, and run realistic DSA or backend mock interviews with concrete next-week deliverables.</p>

            <p>Combine structured <a href="/mentorship">1:1 engineering mentorship</a> with hands-on projects in our <a href="/courses">course tracks</a> to move from beginner syntax to job-ready engineering confidence.</p>
        `,
    },
    {
        _id: "editorial-qr-verified-certificates",
        title: "How QR-Verified Certificates Protect Your Resume During Campus & Off-Campus Hiring",
        slug: "qr-verified-internship-certificates-importance",
        excerpt:
            "Recruiters and university TPOs increasingly reject unverifiable PDF certificates. Learn how cryptographic IDs and instant QR verification establish immediate trust.",
        coverImage: null,
        category: "Technology",
        tags: ["Certificate Verification", "QR Code", "Campus Placements", "Webory Skills", "EdTech India"],
        isFeatured: false,
        readTime: 4,
        publishedAt: "2026-11-10T10:15:00.000Z",
        keyTakeaways: [
            "Static PDFs without public verification URLs are often ignored by technical recruiters.",
            "Every Webory Skills course and internship certificate includes a unique Certificate ID and scannable QR code.",
            "Employers, LinkedIn visitors, and college faculty can verify credentials instantly at /verify-certificate.",
        ],
        author: {
            firstName: "Mohit",
            lastName: "Sinha",
            avatar: "/mohit-sinha.jpg",
            bio: "Founder & CEO at Webory Skills.",
            expertise: "Founder & CEO • Webory Skills",
        },
        content: `
            <p>In an era where anyone can edit a certificate template in five minutes, hiring managers and college placement cells no longer take unverified PDFs at face value. Verifiability is what turns a credential into real career proof.</p>

            <h2>What Employers Look For When Checking Credentials</h2>
            <ul>
                <li><strong>Public Verification Portal:</strong> Can an HR manager click a LinkedIn credential link or scan a QR code to confirm student name, domain, completion date, and issuing organization?</li>
                <li><strong>Recognized Organization Details:</strong> Clear company identity, MSME registration, and authentic signatory details.</li>
                <li><strong>Backing Proof of Work:</strong> A certificate paired with live GitHub repositories and deployed apps makes shortlisting effortless.</li>
            </ul>

            <h2>How Webory Skills Verification Works</h2>
            <p>Every graduate of a <a href="/courses">Webory Skills course</a> or <a href="/internships">internship program</a> receives an official certificate linked to our live database. Anyone can enter the Certificate ID or scan the embedded QR code to confirm authenticity in real time.</p>

            <p>Have a Webory certificate? Test it anytime on our <a href="/verify-certificate">Certificate Verification Portal</a> or learn more on our <a href="/about">About Webory Skills</a> page.</p>
        `,
    },
];
