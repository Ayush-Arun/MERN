import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const HeroCarousel = ({ movies }) => {
    // Filter movies with valid posters
    const validMovies = (movies || []).filter(m => {
        const p = m.poster_url || m.posterUrl;
        return p && typeof p === 'string' && p.startsWith('http');
    });

    const [currentIndex, setCurrentIndex] = useState(0);
    const [isTransitioning, setIsTransitioning] = useState(false);
    const [imgFailed, setImgFailed] = useState(false);

    useEffect(() => {
        if (!validMovies || validMovies.length <= 1) return;

        const interval = setInterval(() => {
            advance();
        }, 6000);

        return () => clearInterval(interval);
    }, [validMovies, currentIndex]);

    const advance = () => {
        setIsTransitioning(true);
        setTimeout(() => {
            setCurrentIndex((prev) => (prev + 1) % validMovies.length);
            setIsTransitioning(false);
            setImgFailed(false);
        }, 500);
    };

    if (!validMovies || validMovies.length === 0) return null;

    const currentMovie = validMovies[currentIndex] || validMovies[0];
    const poster = currentMovie.poster_url || currentMovie.posterUrl;

    return (
        <div className="lg:col-span-4 bg-primary-container p-8 md:p-12 flex flex-col md:flex-row items-center gap-12 group cursor-pointer overflow-hidden relative shadow-[0_0_50px_rgba(202,253,0,0.1)] hover:shadow-[0_0_80px_rgba(202,253,0,0.2)] transition-all duration-700 min-h-[500px]">
            {/* Background Text Decor */}
            <div className="absolute right-0 top-0 text-[8rem] md:text-[12rem] font-black text-on-primary-container/5 leading-none translate-x-12 translate-y-[-2rem] pointer-events-none uppercase font-headline select-none">
                {currentMovie.original_language === 'hi' ? 'BOLLYWOOD' : 'ANOMALY'}
            </div>

            <div className={`flex-1 z-10 transition-all duration-500 ${isTransitioning ? 'opacity-0 translate-x-[-20px]' : 'opacity-100 translate-x-0'}`}>
                <div className="flex items-center gap-3 mb-4">
                    {currentMovie.ageCertificate && (
                        <span className={`text-[10px] font-bold px-2 py-1 border rounded ${
                            currentMovie.ageCertificate === 'A' || currentMovie.ageCertificate === 'R' ? 'border-red-500 text-red-500' :
                            currentMovie.ageCertificate === 'UA' || currentMovie.ageCertificate === 'PG-13' ? 'border-amber-500 text-amber-500' :
                            'border-green-500 text-green-500'
                        }`}>
                            {currentMovie.ageCertificate}
                        </span>
                    )}
                    <div className="font-headline uppercase tracking-[0.5em] text-on-primary-container text-[10px] font-black">
                        CRITICAL_RECOMMENDATION // V{currentIndex + 1}.0
                    </div>
                </div>
                
                <h3 className="text-on-primary-container text-5xl md:text-6xl font-black uppercase tracking-tighter leading-tight font-headline">
                    {currentMovie.title}
                </h3>
                
                <p className="text-on-primary-container/80 max-w-xl mt-6 font-medium italic font-body line-clamp-3">
                    {currentMovie.synopsis || currentMovie.overview || "A masterful documentation of reality distortion."}
                </p>
                
                <div className="flex items-center gap-6 mt-8">
                    <Link to={`/movie/${currentMovie.id}`} className="inline-block border-2 border-on-primary-container px-8 py-3 font-headline font-bold uppercase tracking-widest text-xs hover:bg-on-primary-container hover:text-primary-container transition-all">
                        ACCESS_DATA_RECORDS
                    </Link>
                    
                    {/* Navigation Dots */}
                    <div className="flex gap-2">
                        {validMovies.slice(0, 8).map((_, idx) => (
                            <button 
                                key={idx}
                                onClick={(e) => { e.stopPropagation(); setCurrentIndex(idx); setImgFailed(false); }}
                                className={`h-1 transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-on-primary-container' : 'w-2 bg-on-primary-container/20'}`}
                            />
                        ))}
                    </div>
                </div>
            </div>

            <div className={`w-full md:w-1/3 aspect-[4/5] bg-black overflow-hidden relative z-10 shadow-2xl skew-x-[-2deg] group-hover:skew-x-0 transition-all duration-700 ${isTransitioning ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
                {poster && !imgFailed ? (
                    <img 
                        className="w-full h-full object-cover grayscale contrast-150 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-700" 
                        src={poster} 
                        alt={currentMovie.title}
                        onError={() => setImgFailed(true)}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#111] p-6 text-center text-primary">
                        <span className="material-symbols-outlined text-5xl mb-2">movie</span>
                        <span className="font-headline text-sm font-bold uppercase">{currentMovie.title}</span>
                    </div>
                )}
                <div className="absolute inset-0 bg-primary-container/10 mix-blend-overlay"></div>
            </div>

            {/* Progress Bar */}
            <div className="absolute bottom-0 left-0 h-1 bg-on-primary-container/30 w-full">
                <div 
                    key={currentIndex} 
                    className="h-full bg-on-primary-container animate-progress-grow"
                    style={{ animationDuration: '6000ms' }}
                />
            </div>

            <style>{`
                @keyframes progress-grow {
                    from { width: 0%; }
                    to { width: 100%; }
                }
                .animate-progress-grow {
                    animation: progress-grow linear infinite;
                }
            `}</style>
        </div>
    );
};

export default HeroCarousel;
