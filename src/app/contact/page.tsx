"use client";

import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, Send, Clock, Building2, MessageCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);

  // Check if support is currently open (Mon-Sat, 10 AM - 6 PM IST)
  const isSupportOpen = (() => {
    const now = new Date();
    const ist = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    const day = ist.getDay(); // 0 = Sun
    const hour = ist.getHours();
    return day >= 1 && day <= 6 && hour >= 10 && hour < 18;
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success(data.message || "Message sent successfully!");
        setForm({ name: "", email: "", subject: "", message: "" });
      } else {
        toast.error(data.error || "Failed to send message");
      }
    } catch (error) {
      console.error("Contact form error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-blue-500/30 font-sans">
      <Navbar />

      {/* Header */}
      <section className="pt-28 pb-12 md:pt-36 md:pb-16 border-b border-zinc-800/80 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/25 via-[#09090b] to-[#09090b]">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-xs font-medium text-zinc-300 mb-5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Support &amp; Inquiries
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight mb-4">
              Contact Webory{" "}
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 to-emerald-500">
                Skills
              </span>
            </h1>
            <p className="text-zinc-400 text-base sm:text-lg leading-relaxed">
              Questions about courses, certificates, campus partnerships, or technical support? Reach out and our team will respond within 24 hours.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left Column: Contact Details & Map */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 divide-y divide-zinc-800/80">
                {/* Email */}
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-blue-400 shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="space-y-3 min-w-0">
                    <h2 className="text-sm font-semibold text-white">Email</h2>
                    <div>
                      <div className="text-xs text-zinc-500 mb-0.5">Student &amp; Course Support</div>
                      <a
                        href="mailto:support@weboryskills.in"
                        className="text-sm font-mono text-zinc-200 hover:text-blue-400 transition-colors break-all"
                      >
                        support@weboryskills.in
                      </a>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-500 mb-0.5">General &amp; Partnerships</div>
                      <a
                        href="mailto:info@weboryskills.in"
                        className="text-sm font-mono text-zinc-200 hover:text-blue-400 transition-colors break-all"
                      >
                        info@weboryskills.in
                      </a>
                    </div>
                  </div>
                </div>

                {/* Phone */}
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="text-sm font-semibold text-white">Phone</h2>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          isSupportOpen
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                            : "bg-zinc-800/80 text-zinc-400 border-zinc-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSupportOpen ? "bg-emerald-400" : "bg-zinc-500"
                          }`}
                        />
                        {isSupportOpen ? "Available now" : "Offline"}
                      </span>
                    </div>
                    <a
                      href="tel:+919473471153"
                      className="text-sm font-mono text-zinc-200 hover:text-emerald-400 transition-colors block"
                    >
                      +91 94734 71153
                    </a>
                    <div className="flex items-center gap-1.5 text-xs text-zinc-500 mt-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Mon – Sat, 10:00 AM – 6:00 PM IST
                    </div>
                  </div>
                </div>

                {/* Locations */}
                <div className="p-6 flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-amber-400 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="space-y-3 text-sm">
                    <h2 className="text-sm font-semibold text-white">Offices</h2>
                    <div>
                      <div className="text-zinc-200 font-medium">Dehradun, Uttarakhand</div>
                      <div className="text-xs text-zinc-500">Near JBIT College, 248197</div>
                    </div>
                    <div>
                      <div className="text-zinc-200 font-medium">Janpara, Patna</div>
                      <div className="text-xs text-zinc-500">Bihar, 801112</div>
                    </div>
                  </div>
                </div>

                {/* Registered Entity */}
                <div className="p-5 flex items-center justify-between gap-4 bg-zinc-900/30">
                  <div className="flex items-center gap-3">
                    <Building2 className="w-4 h-4 text-zinc-500 shrink-0" />
                    <span className="text-xs text-zinc-400">Registered MSME</span>
                  </div>
                  <span className="text-xs font-mono text-zinc-300">UDYAM-BR-26-0208472</span>
                </div>
              </div>

              {/* Map */}
              <div className="h-56 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
                <iframe
                  src="https://maps.google.com/maps?q=Janpara%20Bihar%20patna%20801112&t=&z=13&ie=UTF8&iwloc=&output=embed"
                  width="100%"
                  height="100%"
                  style={{ border: 0, filter: "grayscale(100%) invert(92%) contrast(85%)" }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="Webory Office Location"
                />
              </div>
            </div>

            {/* Right Column: Contact Form */}
            <div className="lg:col-span-7">
              <div className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-6 sm:p-8 md:p-10">
                <div className="mb-6">
                  <h2 className="text-xl sm:text-2xl font-bold text-white mb-1.5">
                    Send a message
                  </h2>
                  <p className="text-sm text-zinc-400 mb-4">
                    Pick a topic or write your own message—we&apos;ll get back to you shortly.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Course Inquiry",
                      "Certificate Help",
                      "Campus Partnership",
                      "Technical Support",
                    ].map((topic) => (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => setForm({ ...form, subject: topic })}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                          form.subject === topic
                            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
                            : "bg-zinc-900/70 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="space-y-1.5">
                      <label htmlFor="contact-name" className="text-xs font-medium text-zinc-400">
                        Name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="contact-email" className="text-xs font-medium text-zinc-400">
                        Email
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="you@example.com"
                        className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-subject" className="text-xs font-medium text-zinc-400">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      required
                      value={form.subject}
                      onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="What is this regarding?"
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-message" className="text-xs font-medium text-zinc-400">
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Write your message here..."
                      className="w-full rounded-lg border border-zinc-800 bg-zinc-900/70 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors resize-none leading-relaxed"
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 font-semibold text-sm transition-colors"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-zinc-400 border-t-zinc-950 rounded-full animate-spin"></span>
                        Sending...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Message <Send className="w-4 h-4" />
                      </span>
                    )}
                  </Button>
                </form>

                <div className="mt-6 pt-5 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-500">
                  <span>Typical response time: under 24 hours</span>
                  <a
                    href="https://wa.me/919473471153"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Support FAQ */}
      <section className="py-12 md:py-16 border-t border-zinc-800/80 bg-zinc-950/40">
        <div className="container mx-auto px-4 max-w-6xl">
          <h2 className="text-lg font-semibold text-white mb-6">Common questions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-xl border border-zinc-800 bg-[#09090b]">
              <h3 className="text-sm font-semibold text-white mb-1.5">How fast do you reply?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Most support emails and form messages are answered within 24 hours on business days (Mon–Sat).
              </p>
            </div>
            <div className="p-5 rounded-xl border border-zinc-800 bg-[#09090b]">
              <h3 className="text-sm font-semibold text-white mb-1.5">Certificate or enrollment help?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Email <span className="font-mono text-zinc-300">support@weboryskills.in</span> with your registered email ID for quick resolution.
              </p>
            </div>
            <div className="p-5 rounded-xl border border-zinc-800 bg-[#09090b]">
              <h3 className="text-sm font-semibold text-white mb-1.5">College workshops &amp; partnerships?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Reach out to <span className="font-mono text-zinc-300">info@weboryskills.in</span> or apply via our Campus Ambassador program.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
