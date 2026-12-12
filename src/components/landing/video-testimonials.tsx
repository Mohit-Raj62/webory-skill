"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";

interface VideoTestimonial {
    _id: string;
    studentName: string;
    roleOrCourse: string;
    videoUrl: string;
    thumbnailUrl: string;
}

// Helper to get YouTube ID and Thumbnail if missing
const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
};

const getThumbnail = (t: VideoTestimonial) => {
    if (t.thumbnailUrl) return t.thumbnailUrl;
    const ytId = getYouTubeId(t.videoUrl);
    if (ytId) return `https://img.youtube.com/vi/${ytId}/maxresdefault.jpg`;
    return "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=800&auto=format&fit=crop"; // Fallback placeholder
};

const getEmbedUrl = (url: string, mute: boolean = false, controls: boolean = true) => {
    const ytId = getYouTubeId(url);
    if (ytId) {
        return `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=${mute ? 1 : 0}&controls=${controls ? 1 : 0}&loop=1&playlist=${ytId}&rel=0`;
    }
    return url;
};

function TestimonialCard({ testimonial, isActive, setActive }: { testimonial: VideoTestimonial, isActive: boolean, setActive: (id: string | null) => void }) {
    const isNativeVideo = testimonial.videoUrl.match(/\.(mp4|webm|ogg)$/i) || testimonial.videoUrl.includes("/video/upload");
    const videoRef = useRef<HTMLVideoElement>(null);
    const [isPlayingNative, setIsPlayingNative] = useState(false);

    useEffect(() => {
        if (isNativeVideo && videoRef.current) {
            const playPromise = videoRef.current.play();
            
            if (isActive) {
                videoRef.current.muted = false;
                videoRef.current.controls = true;
                videoRef.current.currentTime = 0;
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        if (e.name !== 'AbortError') console.error(e);
                    });
                }
                setIsPlayingNative(true);
            } else {
                videoRef.current.muted = true;
                videoRef.current.controls = false;
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        if (e.name !== 'AbortError') console.error(e);
                    });
                }
                setIsPlayingNative(false);
            }
        }
    }, [isActive, isNativeVideo]);

    const handleCardClick = () => {
        if (!isActive) {
            setActive(testimonial._id);
        }
    };

    return (
        <div className="w-full h-full relative group cursor-pointer bg-black" onClick={handleCardClick}>
            {/* Close Button for Active State */}
            {isActive && (
                <button 
                    className="absolute top-2 right-2 z-50 p-1.5 bg-black/60 hover:bg-black/90 rounded-full text-white transition-colors"
                    onClick={(e) => { e.stopPropagation(); setActive(null); }}
                >
                    <X className="w-4 h-4" />
                </button>
            )}

            {/* Native Video Handling */}
            {isNativeVideo ? (
                <video 
                    ref={videoRef}
                    src={testimonial.videoUrl} 
                    poster={testimonial.videoUrl.includes('res.cloudinary.com') ? testimonial.videoUrl.replace('/video/upload/', '/video/upload/so_0,f_auto,q_auto,w_480/').replace(/\.(mp4|webm|mov)$/i, '.jpg') : undefined}
                    preload="none"
                    autoPlay={isActive}
                    muted 
                    loop 
                    playsInline
                    aria-hidden="true"
                    className={`w-full h-full ${isActive ? 'object-contain' : 'object-cover pointer-events-none'}`}
                />
            ) : (
                /* YouTube Video Handling */
                <>
                    {isActive ? (
                        <iframe 
                            src={getEmbedUrl(testimonial.videoUrl, false, true)}
                            className="w-full h-full border-0 absolute inset-0 z-40"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    ) : (
                        <img 
                            src={getThumbnail(testimonial)} 
                            alt={testimonial.studentName}
                            className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                        />
                    )}
                </>
            )}

            {/* Overlays for Inactive State */}
            {!isActive && (
                <>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent pointer-events-none z-10" />
                    
                    <div className="absolute inset-0 flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all z-20">
                        <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-blue-600/90 backdrop-blur flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.6)]">
                            <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white ml-0.5" fill="currentColor" />
                        </div>
                    </div>

                    <div className="absolute bottom-0 left-0 w-full p-2.5 sm:p-3 text-left z-20 pointer-events-none">
                        <h3 className="text-xs sm:text-sm font-bold text-white leading-tight truncate">{testimonial.studentName}</h3>
                        <p className="text-emerald-400 text-[10px] sm:text-xs font-medium mt-0.5 truncate">{testimonial.roleOrCourse}</p>
                    </div>
                </>
            )}
        </div>
    );
}

export function VideoTestimonialsSection() {
    const [testimonials, setTestimonials] = useState<VideoTestimonial[]>([]);
    const [activeVideo, setActiveVideo] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const carouselRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const fetchVideos = async () => {
            try {
                const res = await fetch("/api/video-testimonials");
                if (res.ok) {
                    const data = await res.json();
                    setTestimonials(data);
                }
            } catch (error) {
                console.error("Failed to fetch video testimonials", error);
            } finally {
                setLoading(false);
            }
        };
        fetchVideos();
    }, []);

    if (!loading && testimonials.length === 0) return null;

    return (
        <section className="py-12 sm:py-16 md:py-20 relative overflow-hidden bg-[#020308]">
            {/* Background Effects */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-64 bg-blue-600/15 blur-[100px] rounded-full pointer-events-none" />

            <div className="max-w-5xl xl:max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
                <div className="text-center mb-8 sm:mb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-block py-0.5 px-2.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-bold uppercase tracking-wider mb-2"
                    >
                        Success Stories
                    </motion.div>
                    <motion.h2 
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white mb-2"
                    >
                        Hear From Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Achievers</span>
                    </motion.h2>
                    <motion.p 
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-xs sm:text-sm text-gray-400 max-w-lg mx-auto leading-relaxed"
                    >
                        Real stories from students who transformed their careers through our hands-on AI-powered platform.
                    </motion.p>
                </div>

                {/* Video Carousel Grid */}
                <div 
                    ref={carouselRef}
                    className="flex overflow-x-auto gap-3 sm:gap-4 pb-6 px-2 sm:px-4 snap-x snap-mandatory scrollbar-hide justify-center"
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                >
                    {loading ? (
                        [...Array(6)].map((_, idx) => (
                            <div key={idx} className="snap-center shrink-0 w-[120px] h-[210px] sm:w-[140px] sm:h-[245px] relative rounded-2xl overflow-hidden bg-white/5 border border-white/10 animate-pulse" />
                        ))
                    ) : testimonials.map((testimonial, idx) => (
                        <motion.div
                            key={testimonial._id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: "-40px" }}
                            transition={{ delay: idx * 0.04 }}
                            className={`snap-center shrink-0 w-[120px] h-[210px] sm:w-[140px] sm:h-[245px] relative group rounded-2xl overflow-hidden bg-black border border-white/10 transition-all shadow-xl ${activeVideo === testimonial._id ? 'w-[240px] sm:w-[280px] ring-2 ring-blue-500' : 'hover:border-blue-500/50'}`}
                        >
                            <TestimonialCard 
                                testimonial={testimonial} 
                                isActive={activeVideo === testimonial._id} 
                                setActive={setActiveVideo} 
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
