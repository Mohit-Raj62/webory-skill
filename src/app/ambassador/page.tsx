"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Calendar,
  Check,
  Clock,
  Code2,
  Compass,
  Gift,
  GraduationCap,
  Layers,
  MessageSquare,
  Sparkles,
  Users,
} from "lucide-react";

const CAMPUSES = [
  "JBIT College",
  "IIT Bombay",
  "BITS Pilani",
  "IIT Delhi",
  "NIT Trichy",
  "DTU",
  "VIT Vellore",
  "SRM University",
  "Manipal",
  "IIIT Hyderabad",
  "Anna University",
  "Jadavpur University",
  "Thapar University",
  "NIT Warangal",
  "IIT Kharagpur",
  "IIIT Delhi",
  "NSUT",
];

const POINT_ACTIONS = [
  { action: "Student sign-up using your referral code", points: "+10 pts" },
  { action: "Course or workshop enrollment via your code", points: "+100 pts" },
  { action: "Social post, reel, or LinkedIn story tagging Webory", points: "+50 pts" },
  { action: "Organizing a campus seminar or tech session", points: "+500 pts" },
  { action: "Monthly Top 5 leaderboard bonus", points: "+300 pts" },
];

const REWARD_TIERS = [
  {
    rank: "Tier 01",
    name: "Starter",
    points: "500 pts",
    reward: "Official Campus Ambassador Certificate & Webory Sticker Pack",
  },
  {
    rank: "Tier 02",
    name: "Rising Star",
    points: "1,500 pts",
    reward: "Webory T-Shirt + ₹500 Amazon Voucher",
  },
  {
    rank: "Tier 03",
    name: "Campus Leader",
    points: "3,000 pts",
    reward: "Webory Hoodie + 1 Free Premium Course + ₹1,500 Voucher",
  },
  {
    rank: "Tier 04",
    name: "Elite",
    points: "5,000+ pts",
    reward: "Letter of Recommendation + Paid Internship Interview + ₹5,000 Voucher",
  },
];

const FAQS = [
  {
    q: "Is there any fee to join the program?",
    a: "No. Applying and participating in the Webory Campus Ambassador Program is completely free.",
  },
  {
    q: "Who is eligible to apply?",
    a: "Any undergraduate or postgraduate student currently enrolled in a college in India. You can be from any branch or degree—tech or non-tech.",
  },
  {
    q: "How much time do I need to give each week?",
    a: "Around 2 to 4 hours a week. It is fully remote and flexible, and you can pause during your college exams.",
  },
  {
    q: "How do I track my referrals and points?",
    a: "Once selected, you get access to your own Ambassador Dashboard with a unique referral code, live point tracking, and reward redemption.",
  },
  {
    q: "Will I get a certificate and Letter of Recommendation?",
    a: "Every active ambassador receives an official completion certificate. Top performers who hit the Elite tier or lead campus events also receive a personalized LOR and priority internship interviews.",
  },
  {
    q: "How long does the application review take?",
    a: "We review applications within 2 to 5 business days and notify you by email.",
  },
];

export default function AmbassadorPage() {
  const [topAmbassadors, setTopAmbassadors] = useState<any[]>([]);
  const [loadingAmbassadors, setLoadingAmbassadors] = useState(true);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);

  useEffect(() => {
    async function fetchTopAmbassadors() {
      try {
        const res = await fetch("/api/ambassador/top");
        const json = await res.json();
        if (json.success) {
          setTopAmbassadors(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch top ambassadors:", error);
      } finally {
        setLoadingAmbassadors(false);
      }
    }

    async function fetchTestimonials() {
      try {
        const res = await fetch("/api/ambassador/testimonials");
        const json = await res.json();
        if (json.success) {
          setTestimonials(json.data);
        }
      } catch (error) {
        console.error("Failed to fetch testimonials:", error);
      } finally {
        setLoadingTestimonials(false);
      }
    }

    fetchTopAmbassadors();
    fetchTestimonials();
  }, []);

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-blue-500/30 overflow-x-hidden font-sans">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-28 pb-16 md:pt-36 md:pb-24 border-b border-zinc-800/80 overflow-hidden bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/35 via-[#09090b] to-[#09090b]">
        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-300 mb-6">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Applications Open • 2026 Cohort
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white leading-[1.08] mb-6">
                Represent Webory{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-300">
                  at your campus.
                </span>
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-zinc-400 leading-relaxed mb-8 max-w-2xl">
                Build a tech community in your college, host hands-on sessions, and earn verified experience, merch, and cash vouchers along the way.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-10">
                <Button
                  asChild
                  size="lg"
                  className="h-12 px-7 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-base transition-all shadow-lg shadow-white/10"
                >
                  <Link href="/ambassador/register">
                    Apply Now <ArrowRight className="ml-2 w-4 h-4" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="h-12 px-7 rounded-lg border-zinc-800 bg-zinc-900/60 hover:bg-zinc-900 text-zinc-200 font-medium text-base"
                >
                  <Link href="#program-details">Program Details</Link>
                </Button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-zinc-800/80 text-sm">
                <div>
                  <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Fee</div>
                  <div className="font-medium text-zinc-200">100% Free</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Commitment</div>
                  <div className="font-medium text-zinc-200">2–4 hrs / week</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Tenure</div>
                  <div className="font-medium text-zinc-200">3–6 Months</div>
                </div>
                <div>
                  <div className="text-zinc-500 text-xs uppercase tracking-wider mb-1">Perks</div>
                  <div className="font-medium text-zinc-200">Cert, LOR &amp; Vouchers</div>
                </div>
              </div>
            </div>

            {/* Right Side: Ambassador Pass Preview */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950/90 p-6 shadow-2xl shadow-blue-950/20">
                <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-800/80">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-zinc-500">
                      Ambassador Dashboard
                    </div>
                    <div className="text-base font-semibold text-white mt-0.5">
                      Campus Lead Pass
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Active
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-5">
                  <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
                    <div className="text-xs text-zinc-500 mb-1">Current Points</div>
                    <div className="text-xl font-bold text-white font-mono">3,250</div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-zinc-900/70 border border-zinc-800/80">
                    <div className="text-xs text-zinc-500 mb-1">Current Tier</div>
                    <div className="text-xl font-bold text-blue-400">Campus Leader</div>
                  </div>
                </div>

                <div className="space-y-2.5 mb-5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Next Milestone: Elite (5,000 pts)</span>
                    <span className="text-zinc-300 font-mono">65%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden">
                    <div className="h-full w-[65%] rounded-full bg-gradient-to-r from-blue-500 to-cyan-400"></div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <div className="text-xs text-zinc-500">Unlocked Perks</div>
                    <div className="text-sm font-medium text-zinc-200 mt-0.5">
                      Hoodie + Free Course + ₹1,500 Voucher
                    </div>
                  </div>
                  <Award className="w-5 h-5 text-amber-400 shrink-0" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="py-10 border-b border-zinc-800/80 bg-zinc-950/60">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <StatItem number="50+" label="Partner Colleges" />
            <StatItem number="500+" label="Active Ambassadors" />
            <StatItem number="10,000+" label="Students Reached" />
            <StatItem number="₹5L+" label="Rewards Distributed" />
          </div>
        </div>
      </section>

      {/* Partner Campuses Marquee */}
      <section className="py-6 border-b border-zinc-800/80 bg-[#09090b] overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-[#09090b] to-transparent z-10"></div>
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-[#09090b] to-transparent z-10"></div>
        <div className="flex gap-10 animate-scroll w-max items-center">
          {[...CAMPUSES, ...CAMPUSES].map((campus, index) => (
            <span
              key={index}
              className="text-sm md:text-base font-medium text-zinc-600 whitespace-nowrap tracking-wide uppercase hover:text-zinc-400 transition-colors cursor-default"
            >
              {campus}
            </span>
          ))}
        </div>
      </section>

      {/* Why Join / Student ROI Section */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80 bg-[#09090b]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                Why Join Webory
              </span>
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mt-2">
                What you actually get out of it
              </h2>
            </div>
            <p className="text-zinc-400 text-sm md:text-base max-w-md">
              Built to give you real financial rewards, free upskilling, and resume-worthy proof—for just 2–4 hours a week.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-7 rounded-xl border border-zinc-800 border-t-2 border-t-emerald-500/70 bg-zinc-950/80 flex flex-col justify-between hover:border-zinc-700 transition-colors">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-white mb-2">
                  ₹5,000+ <span className="text-sm font-normal text-zinc-500">in vouchers &amp; merch</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-200 mb-2">
                  Tangible Financial Rewards
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Earn points on every referral and campus event. Redeem them for Amazon vouchers, Webory hoodies, T-shirts, and tech accessories.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-zinc-800/80 text-xs text-emerald-400/90">
                Plus 5% instant discount for your friends
              </div>
            </div>

            <div className="p-7 rounded-xl border border-zinc-800 border-t-2 border-t-blue-500/70 bg-zinc-950/80 flex flex-col justify-between hover:border-zinc-700 transition-colors">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-white mb-2">
                  ₹15,000+ <span className="text-sm font-normal text-zinc-500">worth of courses</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-200 mb-2">
                  Free Upskilling &amp; Mentorship
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Unlock premium Webory courses for free as you hit milestones, and get 1:1 career guidance from IIT alumni and industry engineers.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-zinc-800/80 text-xs text-blue-400/90">
                Direct access to mentors &amp; doubt sessions
              </div>
            </div>

            <div className="p-7 rounded-xl border border-zinc-800 border-t-2 border-t-amber-500/70 bg-zinc-950/80 flex flex-col justify-between hover:border-zinc-700 transition-colors">
              <div>
                <div className="text-2xl md:text-3xl font-bold text-white mb-2">
                  PPI &amp; LOR <span className="text-sm font-normal text-zinc-500">career advantage</span>
                </div>
                <h3 className="text-base font-semibold text-zinc-200 mb-2">
                  Stand Out in Placements
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Graduate with an official certificate, a personalized Letter of Recommendation, and priority internship interviews at Webory.
                </p>
              </div>
              <div className="mt-6 pt-4 border-t border-zinc-800/80 text-xs text-amber-400/90">
                Real leadership metrics for your resume
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Program Details & Eligibility */}
      <section id="program-details" className="py-16 md:py-24 border-b border-zinc-800/80">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Program Details &amp; Eligibility
            </h2>
            <p className="text-zinc-400 text-base md:text-lg max-w-2xl">
              Clear expectations before you apply. Designed to fit around your college schedule.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <DetailCard
              icon={<GraduationCap className="w-5 h-5 text-blue-400" />}
              title="Who can apply"
              items={[
                "Any UG or PG student in India",
                "Open to all branches (Tech & Non-Tech)",
                "Active in college clubs or communities",
              ]}
            />
            <DetailCard
              icon={<Calendar className="w-5 h-5 text-emerald-400" />}
              title="Tenure & schedule"
              items={[
                "3 to 6 months flexible tenure",
                "2–4 hours per week commitment",
                "Exam-friendly, 100% remote",
              ]}
            />
            <DetailCard
              icon={<Clock className="w-5 h-5 text-amber-400" />}
              title="Selection process"
              items={[
                "2-minute online application form",
                "Profile review in 2–5 business days",
                "Short onboarding call & dashboard access",
              ]}
            />
            <DetailCard
              icon={<Award className="w-5 h-5 text-purple-400" />}
              title="What you graduate with"
              items={[
                "Official Ambassador Certificate",
                "Letter of Recommendation (top performers)",
                "Priority internship interviews at Webory",
              ]}
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3">
              How it works
            </h2>
            <p className="text-zinc-400 text-base md:text-lg">
              From application to leading your campus in four straightforward steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: "01",
                title: "Submit application",
                desc: "Fill out the short form with your college details and why you want to lead.",
              },
              {
                step: "02",
                title: "Profile review",
                desc: "Our team reviews your application within 2–5 days. We value initiative over prior experience.",
              },
              {
                step: "03",
                title: "Onboarding call",
                desc: "Meet your coordinator, get your unique referral code, and unlock the ambassador dashboard.",
              },
              {
                step: "04",
                title: "Lead & earn",
                desc: "Host workshops, share resources with peers, climb the leaderboard, and redeem rewards.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="p-6 rounded-xl border border-zinc-800 bg-[#09090b] flex flex-col justify-between"
              >
                <div>
                  <span className="text-xs font-mono font-semibold text-blue-400 tracking-wider">
                    STEP {item.step}
                  </span>
                  <h3 className="text-lg font-semibold text-white mt-2 mb-2">{item.title}</h3>
                  <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Points & Reward Tiers */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Points &amp; Reward Tiers
            </h2>
            <p className="text-zinc-400 text-base md:text-lg max-w-2xl">
              Every action you take adds points to your dashboard. Hit milestones to unlock merch, vouchers, and career perks.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Point Breakdown */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-semibold text-white">How you earn points</h3>
                <span className="text-xs text-zinc-500">Tracked live</span>
              </div>
              <div className="divide-y divide-zinc-800/80">
                {POINT_ACTIONS.map((item, idx) => (
                  <div key={idx} className="px-6 py-4 flex items-center justify-between gap-4">
                    <span className="text-sm text-zinc-300">{item.action}</span>
                    <span className="text-xs font-mono font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-md whitespace-nowrap">
                      {item.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Reward Tiers */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 overflow-hidden">
              <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <h3 className="font-semibold text-white">Milestone rewards</h3>
                <span className="text-xs text-zinc-500">Cumulative</span>
              </div>
              <div className="divide-y divide-zinc-800/80">
                {REWARD_TIERS.map((tier) => (
                  <div key={tier.rank} className="px-6 py-4 flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono text-zinc-500">{tier.rank}</span>
                        <span className="text-sm font-semibold text-white">{tier.name}</span>
                      </div>
                      <p className="text-sm text-zinc-400 mt-1">{tier.reward}</p>
                    </div>
                    <span className="text-xs font-mono font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md whitespace-nowrap">
                      {tier.points}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits & Responsibilities */}
      <section id="benefits" className="py-16 md:py-24 border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-4">
                Your role on campus
              </h2>
              <p className="text-zinc-400 text-base leading-relaxed mb-8">
                As a Campus Ambassador, you act as the bridge between Webory and your college—helping students discover practical skills, workshops, and internship opportunities.
              </p>

              <div className="space-y-5">
                <RoleItem
                  title="Represent Webory"
                  description="Be the primary point of contact for Webory Skills initiatives in your college."
                />
                <RoleItem
                  title="Organize workshops & sessions"
                  description="Host tech talks, coding sessions, or career webinars with full support from our team."
                />
                <RoleItem
                  title="Share opportunities"
                  description="Keep your campus updated on new courses, hackathons, and student discounts."
                />
                <RoleItem
                  title="Build a peer community"
                  description="Connect motivated students in your college and grow your own leadership network."
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BenefitCard
                icon={<Award className="w-5 h-5 text-amber-400" />}
                title="Verified Certificate & LOR"
                description="Receive an official certificate on completion, plus a Letter of Recommendation for top performers."
              />
              <BenefitCard
                icon={<Gift className="w-5 h-5 text-pink-400" />}
                title="Merch & Amazon Vouchers"
                description="Redeem your earned points for Webory hoodies, T-shirts, notebooks, and Amazon gift vouchers."
              />
              <BenefitCard
                icon={<Users className="w-5 h-5 text-blue-400" />}
                title="1:1 Mentorship"
                description="Get direct career and project guidance from mentors at IITs and top tech companies."
              />
              <BenefitCard
                icon={<Code2 className="w-5 h-5 text-emerald-400" />}
                title="Free Premium Courses"
                description="Unlock paid Webory courses for free as you hit milestones, plus a 5% discount for your peers."
              />
              <BenefitCard
                icon={<Compass className="w-5 h-5 text-purple-400" />}
                title="Real Leadership Experience"
                description="Manage events, public speaking, and campus outreach—great for your resume and interviews."
              />
              <BenefitCard
                icon={<Layers className="w-5 h-5 text-cyan-400" />}
                title="National Student Network"
                description="Collaborate with 500+ student leaders across 50+ colleges in India."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Leaderboard Preview */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
            <div>
              <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-2">
                Top Ambassadors
              </h2>
              <p className="text-zinc-400 text-base">
                Live leaderboard of our highest-performing campus leaders.
              </p>
            </div>
            <Link
              href="/ambassador/register"
              className="inline-flex items-center text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              Join the leaderboard <ArrowUpRight className="ml-1 w-4 h-4" />
            </Link>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 overflow-hidden max-w-3xl">
            {loadingAmbassadors ? (
              <div className="p-8 text-center text-sm text-zinc-500">
                Loading leaderboard...
              </div>
            ) : topAmbassadors.length > 0 ? (
              <div className="divide-y divide-zinc-800/80">
                {topAmbassadors.map((ambassador: any, index: number) => {
                  const name = ambassador.userId
                    ? `${ambassador.userId.firstName} ${ambassador.userId.lastName || ""}`.trim()
                    : "Anonymous Ambassador";
                  return (
                    <LeaderboardRow
                      key={ambassador._id || index}
                      rank={index + 1}
                      name={name}
                      college={ambassador.college}
                      points={Math.max((ambassador.totalSignups || 0) * 10, ambassador.points || 0)}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-zinc-800/80">
                <LeaderboardRow rank={1} name="Karan Patel" college="IIT Bombay" points={4820} />
                <LeaderboardRow rank={2} name="Sneha Reddy" college="BITS Pilani" points={4210} />
                <LeaderboardRow rank={3} name="Arjun Kumar" college="NIT Warangal" points={3950} />
                <LeaderboardRow rank={4} name="Priya Sharma" college="VIT Vellore" points={3540} />
                <LeaderboardRow rank={5} name="Ananya Singh" college="NIT Trichy" points={3120} />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-12">
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3">
              From our ambassadors
            </h2>
            <p className="text-zinc-400 text-base md:text-lg">
              What students across India say about their experience with Webory.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {loadingTestimonials ? (
              <div className="col-span-full text-center text-sm text-zinc-500 py-8">
                Loading testimonials...
              </div>
            ) : testimonials.length > 0 ? (
              testimonials.map((t: any, index: number) => {
                const name = t.userId
                  ? `${t.userId.firstName} ${t.userId.lastName || ""}`.trim()
                  : "Anonymous";
                const avatar =
                  t.userId && t.userId.firstName
                    ? t.userId.firstName.substring(0, 1) +
                      (t.userId.lastName ? t.userId.lastName.substring(0, 1) : "")
                    : "A";

                return (
                  <TestimonialCard
                    key={t._id || index}
                    name={name}
                    college={t.college}
                    avatar={avatar}
                    quote={t.testimonial}
                  />
                );
              })
            ) : (
              <>
                <TestimonialCard
                  name="Shubham Singh"
                  college="JBIT College"
                  avatar="SS"
                  quote="Being a Webory Ambassador has been one of the best parts of my college life. I hosted 4 events on campus and earned great rewards."
                />
                <TestimonialCard
                  name="Mohit Sinha"
                  college="JBIT College"
                  avatar="MS"
                  quote="The mentorship sessions are genuinely helpful. Getting direct guidance from IIT alumni helped me crack my internship."
                />
                <TestimonialCard
                  name="Ananya Singh"
                  college="IIT Patna"
                  avatar="AS"
                  quote="I referred 20+ friends to workshops and earned ₹10,000 in Amazon vouchers. The dashboard makes tracking everything super easy."
                />
              </>
            )}
          </div>
        </div>
      </section>

      {/* Community Strip */}
      <section className="py-16 md:py-20 border-b border-zinc-800/80">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400 mb-3">
                <MessageSquare className="w-4 h-4" /> Student Community
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">
                Join the Webory Ambassador Community
              </h2>
              <p className="text-zinc-400 text-sm md:text-base">
                Connect with 500+ student leaders, get early updates on events, and ask questions before you apply.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto shrink-0">
              <Button
                asChild
                className="h-11 px-6 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
              >
                <a
                  href="https://chat.whatsapp.com/D2YAvT1a6rsEZjBgktRwyC"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  WhatsApp Group
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-11 px-6 rounded-lg border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 font-medium"
              >
                <a href="https://discord.gg/" target="_blank" rel="noopener noreferrer">
                  Discord Server
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24 border-b border-zinc-800/80 bg-zinc-950/40">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="mb-10">
            <h2 className="text-2xl md:text-4xl font-bold text-white tracking-tight mb-3">
              Frequently Asked Questions
            </h2>
            <p className="text-zinc-400 text-base">
              Quick answers to common questions about the program.
            </p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq, idx) => (
              <FaqItem key={idx} question={faq.q} answer={faq.a} />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 max-w-4xl text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-4">
            Ready to lead at your campus?
          </h2>
          <p className="text-zinc-400 text-base md:text-lg mb-8 max-w-xl mx-auto">
            Takes 2 minutes to apply. No prior experience required—just initiative and consistency.
          </p>
          <Button
            asChild
            size="lg"
            className="h-12 px-8 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-base"
          >
            <Link href="/ambassador/register">
              Apply for Free <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>

      <Footer />
    </main>
  );
}

function StatItem({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-1">
        {number}
      </div>
      <div className="text-xs md:text-sm text-zinc-500 font-medium">{label}</div>
    </div>
  );
}

function DetailCard({
  icon,
  title,
  items,
}: {
  icon: React.ReactNode;
  title: string;
  items: string[];
}) {
  return (
    <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-950/60">
      <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white mb-3">{title}</h3>
      <ul className="space-y-2.5">
        {items.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2 text-sm text-zinc-400">
            <Check className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function BenefitCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="p-6 rounded-xl border border-zinc-800 bg-[#09090b] hover:border-zinc-700 transition-colors">
      <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
    </div>
  );
}

function RoleItem({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex gap-3.5 items-start">
      <div className="mt-1 w-5 h-5 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center shrink-0">
        <Check className="w-3 h-3 text-blue-400" />
      </div>
      <div>
        <h4 className="text-base font-semibold text-white mb-1">{title}</h4>
        <p className="text-sm text-zinc-400 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function TestimonialCard({
  name,
  college,
  avatar,
  quote,
}: {
  name: string;
  college: string;
  avatar: string;
  quote: string;
}) {
  return (
    <div className="p-6 rounded-xl border border-zinc-800 bg-[#09090b] flex flex-col justify-between">
      <p className="text-sm md:text-base text-zinc-300 leading-relaxed mb-6">
        &ldquo;{quote}&rdquo;
      </p>
      <div className="flex items-center gap-3 pt-4 border-t border-zinc-800/80">
        <div className="w-9 h-9 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-200 font-semibold text-xs shrink-0">
          {avatar}
        </div>
        <div>
          <div className="font-medium text-white text-sm">{name}</div>
          <div className="text-zinc-500 text-xs">{college}</div>
        </div>
      </div>
    </div>
  );
}

function LeaderboardRow({
  rank,
  name,
  college,
  points,
}: {
  rank: number;
  name: string;
  college: string;
  points: number;
}) {
  const isTop3 = rank <= 3;
  return (
    <div className="flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-900/40 transition-colors">
      <span
        className={`font-mono text-xs font-semibold w-6 text-center shrink-0 ${
          isTop3 ? "text-amber-400" : "text-zinc-500"
        }`}
      >
        #{rank}
      </span>
      <div className="flex-1 min-w-0">
        <div className="font-medium text-white text-sm truncate">{name}</div>
        <div className="text-zinc-500 text-xs truncate">{college}</div>
      </div>
      <div
        className={`font-mono text-sm font-semibold whitespace-nowrap ${
          isTop3 ? "text-white" : "text-zinc-400"
        }`}
      >
        {points.toLocaleString()} pts
      </div>
    </div>
  );
}

function FaqItem({ question, answer }: { question: string; answer: string }) {
  return (
    <details className="group border border-zinc-800 rounded-xl bg-[#09090b] hover:border-zinc-700 transition-colors">
      <summary className="flex items-center justify-between p-5 cursor-pointer font-medium text-white text-sm md:text-base list-none gap-4">
        {question}
        <span className="text-zinc-500 group-open:rotate-45 transition-transform duration-200 text-xl leading-none shrink-0">
          +
        </span>
      </summary>
      <p className="px-5 pb-5 text-zinc-400 text-sm leading-relaxed">{answer}</p>
    </details>
  );
}
