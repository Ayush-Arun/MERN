import React, { useEffect, useState, useRef } from 'react';
import api from '../api/axios';
import { Link, useLocation } from 'react-router-dom';
import Carousel from '../components/Carousel';
import HeroCarousel from '../components/HeroCarousel';

const GlitchMovieCard = ({ m }) => {
    const poster = m.poster_url || m.posterUrl;
    const [imgFailed, setImgFailed] = useState(false);

    return (
        <div className="group bg-surface-container-low poster-glow transition-all rounded-sm overflow-hidden select-none border border-white/5 hover:border-primary/40">
            <Link to={`/movie/${m.id}`} className="block aspect-[2/3] overflow-hidden bg-black relative">
                {poster && !imgFailed ? (
                    <img 
                        src={poster} 
                        className="w-full h-full object-cover grayscale contrast-125 brightness-75 group-hover:brightness-100 group-hover:grayscale-0 transition-all duration-500" 
                        alt={m.title}
                        onError={() => setImgFailed(true)}
                    />
                ) : (
                    <div className="w-full h-full flex flex-col justify-center items-center opacity-40 text-white font-headline p-4 text-center bg-[#111]">
                        <span className="material-symbols-outlined text-4xl mb-2 text-primary">movie</span>
                        <span className="text-[10px] tracking-widest uppercase font-bold truncate max-w-full">{m.title}</span>
                        <span className="text-[8px] text-white/40 tracking-widest mt-1">DATA_ARCHIVED</span>
                    </div>
                )}
                {m.isMasterpiece && (
                    <div className="absolute top-2 left-2 bg-primary/90 text-black text-[8px] font-headline font-black px-2 py-0.5 tracking-widest uppercase">
                        MASTERPIECE
                    </div>
                )}
            </Link>
            <div className="p-4 md:p-6 border-t border-white/5 relative bg-gradient-to-t from-surface-container-lowest to-transparent">
                <span className="font-headline text-[10px] tracking-widest text-secondary block mb-2 font-bold italic uppercase truncate">
                    {m.genres && Array.isArray(m.genres) && m.genres.length > 0 
                      ? m.genres.slice(0, 3).map(g => g.name || g).join(' / ') 
                      : (typeof m.genres === 'string' ? m.genres.split(',').slice(0, 3).join(' / ') : 'CURATED ANOMALY')}
                </span>
                <Link to={`/movie/${m.id}`} className="text-xl font-bold uppercase tracking-tight mb-2 block hover:text-primary transition-colors font-headline truncate">
                    {m.title}
                </Link>
                <p className="text-[10px] text-white/40 uppercase tracking-widest font-headline flex items-center gap-2">
                    {(m.releaseDate || m.release_date || '0000').substring(0, 4)} // RATING: {((m.aggregateRating || m.aggregate_rating || 0)).toFixed(1)}
                    {m.ageCertificate && (
                        <span className={`px-1.5 py-0.5 border rounded-sm text-[8px] font-black ${
                            m.ageCertificate === 'A' || m.ageCertificate === 'R' ? 'border-red-500 text-red-500' :
                            m.ageCertificate === 'UA' || m.ageCertificate === 'PG-13' ? 'border-amber-500 text-amber-500' :
                            'border-green-500 text-green-500'
                        }`}>
                            {m.ageCertificate}
                        </span>
                    )}
                </p>
                
                <div className="mt-4 flex gap-1 h-1">
                    {Array(5).fill(0).map((_, i) => (
                        <div key={i} className={`flex-1 ${i < Math.round((m.aggregateRating || m.aggregate_rating || 0) / 2) ? 'bg-primary' : 'bg-surface-variant'}`}></div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export const Home = () => {
    const [featuredMovies, setFeaturedMovies] = useState([]);
    const [decadeMovies, setDecadeMovies] = useState([]);
    const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
    const [topRatedMovies, setTopRatedMovies] = useState([]);

    useEffect(() => {
        api.get('/movies/featured').then(res => setFeaturedMovies(res.data || [])).catch(() => {});
        api.get('/movies/decade').then(res => setDecadeMovies(res.data || [])).catch(() => {});
        api.get('/movies/now-playing').then(res => setNowPlayingMovies(res.data || [])).catch(() => {});
        api.get('/movies/top-rated').then(res => setTopRatedMovies(res.data || [])).catch(() => {});
    }, []);

    return (
        <div className="px-2 md:px-6 py-8 max-w-7xl mx-auto space-y-16">
            
            {/* Hero / featured */}
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 bg-primary animate-pulse"></span>
                        <span className="font-headline uppercase tracking-[0.3em] text-[10px] text-primary font-bold">DIRECTORY: /SYSTEM/CORE/MANIFESTO</span>
                    </div>
                    <h2 className="text-6xl md:text-8xl font-black uppercase tracking-tighter leading-[0.9] italic font-headline mb-4">FILM IS<br/><span className="text-primary italic">SURVEILLANCE</span></h2>
                    <p className="text-white/60 font-body text-sm md:text-base max-w-lg leading-relaxed">An exploration into the digital decay of the cinematic medium. We curate anomalies, analyze glitches, and document the slow death of celluloid.</p>
                </div>
            </div>

            <HeroCarousel movies={featuredMovies} />

            {/* Moving Carousels */}
            <section className="space-y-4">
                <Carousel title="ALL-TIME MASTERPIECES" movies={topRatedMovies} />
                <Carousel title="IN CINEMAS NOW" movies={nowPlayingMovies} />
                <Carousel title="NEWLY FEATURED ANOMALIES" movies={featuredMovies} />
                <Carousel title="BEST OF THE DECADE" movies={decadeMovies} />
            </section>
        </div>
    );
};

export const Browse = () => {
    const location = useLocation();
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState(() => new URLSearchParams(window.location.search).get('search') || '');
    const [genre, setGenre] = useState(() => new URLSearchParams(window.location.search).get('genre') || '');
    const [sortMode, setSortMode] = useState('acclaim');
    const debounceTimer = useRef(null);

    // Sync search and genre with URL parameter changes (e.g. from Navbar)
    useEffect(() => {
        const urlParams = new URLSearchParams(location.search);
        const urlSearch = urlParams.get('search');
        const urlGenre = urlParams.get('genre');
        if (urlSearch !== null && urlSearch !== search) {
            setSearch(urlSearch);
        }
        if (urlGenre !== null && urlGenre !== genre) {
            setGenre(urlGenre);
        }
    }, [location.search]);

    useEffect(() => {
        if (debounceTimer.current) clearTimeout(debounceTimer.current);

        debounceTimer.current = setTimeout(() => {
            setLoading(true);
            let fetchUrl = `/movies/browse?sort=${sortMode}`;
            if (search && !genre) fetchUrl = `/movies/search?q=${encodeURIComponent(search)}`;
            else if (genre && !search) fetchUrl = `/movies/browse?genre=${encodeURIComponent(genre)}&sort=${sortMode}`;
            else if (genre && search) fetchUrl = `/movies/search?q=${encodeURIComponent(search)}&genre=${encodeURIComponent(genre)}`;

            api.get(fetchUrl)
                .then(res => {
                    setMovies(res.data || []);
                    setLoading(false);
                })
                .catch(() => {
                    setMovies([]);
                    setLoading(false);
                });
        }, 150);

        return () => {
            if (debounceTimer.current) clearTimeout(debounceTimer.current);
        };
    }, [search, genre, sortMode]);

    const ALL_GENRES = ["Action", "Adventure", "Animation", "Comedy", "Crime", "Documentary", "Drama", "Family", "Fantasy", "History", "Horror", "Music", "Mystery", "Romance", "Science Fiction", "Thriller", "War", "Western"];

    return (
        <div className="px-2 md:px-6 py-8 max-w-7xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="w-3 h-3 bg-secondary"></span>
                        <span className="font-headline uppercase tracking-[0.3em] text-[10px] text-secondary font-bold">DIRECTORY: /SYSTEM/INDEX/CRITICISM</span>
                    </div>
                    <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none italic font-headline">CRITICISM_</h2>
                    <p className="text-white/40 font-headline uppercase tracking-[0.1em] text-xs">
                        {loading ? 'ANALYZING VAULT RECORDS...' : `CRITICALLY ACCLAIMED ARCHIVE: ${movies.length} ENTRIES LOADED.`}
                    </p>
                </div>
                
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0 items-stretch md:items-center">
                    {/* Sort Order Selector */}
                    <select
                        value={sortMode}
                        onChange={(e) => setSortMode(e.target.value)}
                        className="bg-surface-container border border-white/10 text-white font-headline text-xs p-3 uppercase focus:outline-none focus:border-primary"
                    >
                        <option value="acclaim">CRITIC ACCLAIM (MASTERPIECES)</option>
                        <option value="rating">HIGHEST RATING</option>
                        <option value="latest">LATEST RELEASES</option>
                    </select>

                    <select 
                        value={genre} 
                        onChange={(e) => setGenre(e.target.value)}
                        className="bg-surface-container border border-white/10 text-white font-headline text-xs p-3 uppercase focus:outline-none focus:border-primary"
                    >
                        <option value="">ALL_GENRES</option>
                        {ALL_GENRES.map(g => (
                            <option key={g} value={g}>{g}</option>
                        ))}
                    </select>

                    <div className="flex bg-surface-container-highest px-4 py-3 gap-3 border-b-2 border-primary items-center min-w-[280px]">
                        <span className="material-symbols-outlined text-primary text-sm">search</span>
                        <input 
                            type="text" 
                            placeholder="SEARCH MOVIE TITLE..." 
                            className="bg-transparent border-none focus:ring-0 text-xs font-headline uppercase tracking-widest text-on-surface p-0 w-full focus:outline-none"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                        {search && (
                            <button 
                                onClick={() => setSearch('')}
                                className="text-white/40 hover:text-white text-xs material-symbols-outlined"
                            >
                                close
                            </button>
                        )}
                     </div>
                 </div>
            </div>
            
            {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {Array(8).fill(0).map((_, i) => (
                        <div key={i} className="aspect-[2/3] bg-surface-container-low animate-pulse border border-white/5 rounded-sm" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {movies.map(m => <GlitchMovieCard key={m.id} m={m} />)}
                </div>
            )}

            {/* Empty State */}
            {!loading && movies.length === 0 && (
                <div className="py-24 text-center border-2 border-dashed border-white/10 rounded-sm p-8 max-w-2xl mx-auto space-y-4">
                    <span className="material-symbols-outlined text-primary text-6xl">search_off</span>
                    <h3 className="font-headline text-lg uppercase tracking-widest text-white font-bold">
                        {search ? `NO RECORDS FOUND FOR "${search}"` : 'NO ARCHIVED RECORDS FOUND'}
                    </h3>
                    <p className="text-white/50 text-xs font-headline uppercase tracking-wider leading-relaxed">
                        Try checking your spelling, removing filters, or clicking one of the popular titles above.
                    </p>
                    <div className="pt-4 flex justify-center gap-4">
                        {search && (
                            <button 
                                onClick={() => setSearch('')}
                                className="px-6 py-2 bg-primary text-black font-headline text-xs font-bold uppercase tracking-widest hover:bg-white transition-colors"
                            >
                                CLEAR SEARCH
                            </button>
                        )}
                        {genre && (
                            <button 
                                onClick={() => setGenre('')}
                                className="px-6 py-2 border border-white/20 text-white font-headline text-xs font-bold uppercase tracking-widest hover:border-primary hover:text-primary transition-colors"
                            >
                                CLEAR GENRE
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
