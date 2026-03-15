import React, { useState, useReducer, useCallback, useMemo, useEffect } from 'react';
import useFetchPhotos from './hooks/useFetchPhotos';
import { favouritesReducer, ACTIONS } from './reducers/favouritesReducer';
import Gallery from './components/Gallery';
import './index.css';

// Initial state function for the reducer
const getInitialFavourites = () => {
  try {
    const saved = localStorage.getItem('favourites');
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error('Failed to parse favourites from localStorage', error);
    return [];
  }
};

function App() {
  // Randomize the initial page on first load (1-30)
  const [page, setPage] = useState(() => Math.floor(Math.random() * 30) + 1);
  const { photos, loading, error, refetch } = useFetchPhotos(page);
  const [shuffledSeed, setShuffledSeed] = useState(0); // For dynamic shuffling
  const [favourites, dispatch] = useReducer(favouritesReducer, [], getInitialFavourites);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFavouritesOnly, setShowFavouritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('none'); // 'none', 'asc', 'desc'
  const [selectedPhoto, setSelectedPhoto] = useState(null); // For Modal
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Historical', 'Portrait', 'Street', 'Abstract'];

  // Handle Scroll for Back to Top
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Persist favourites to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('favourites', JSON.stringify(favourites));
  }, [favourites]);

  // Handle pagination for different images - ensuring it's a NEW page
  const handleRefresh = useCallback(() => {
    setPage((prevPage) => {
      let nextPage;
      do {
        nextPage = Math.floor(Math.random() * 30) + 1;
      } while (nextPage === prevPage); // Keep picking until it's different
      return nextPage;
    });
    setShuffledSeed(0); // Reset shuffle when new photos are fetched
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Shuffle the current photo set
  const handleShuffle = useCallback(() => {
    setShuffledSeed(prev => prev + 1);
  }, []);

  // Performance Hook: useCallback for the search input handler
  const handleSearch = useCallback((e) => {
    setSearchTerm(e.target.value);
  }, []);

  // Performance Hook: useMemo to filter, sort, and shuffle photos
  const processedPhotos = useMemo(() => {
    // 1. Start with the current photo set from hook
    let result = Array.isArray(photos) ? [...photos] : [];

    // 1.5 Add persistent "Mock Stats" and CATEGORIES to ALL photos (including favorites)
    // This must happen BEFORE any filtering so that favorites also have categories
    const augmentPhoto = (photo) => {
      const photoIdNum = parseInt(photo.id) || 0;
      return {
        ...photo,
        views: photo.views || ((photoIdNum * 123) % 10000 + 500),
        downloads: photo.downloads || ((photoIdNum * 45) % 500 + 20),
        category: photo.category || categories[1 + (photoIdNum % (categories.length - 1))]
      };
    };

    result = result.map(augmentPhoto);
    
    // 2. Favorites filtering (if active)
    if (showFavouritesOnly) {
      // We also need to augment favorites if they weren't already
      result = (favourites || []).map(augmentPhoto);
    }

    // 2.5 Category Filtering - Apply to both main gallery and favorites for better utility
    if (activeCategory !== 'All') {
      result = result.filter(p => p.category === activeCategory);
    }

    // 3. Search filtering (if text entered)
    if (searchTerm) {
      const query = searchTerm.toLowerCase();
      result = result.filter((photo) => 
        (photo.author || '').toLowerCase().includes(query)
      );
    }

    // 4. Robust Final Deduplication (Ensure IDs and Authors are unique in the final view)
    const seenIds = new Set();
    const seenAuthors = new Set();
    result = result.filter(photo => {
      const id = photo.id;
      const authorName = (photo.author || '').trim().toLowerCase();
      if (seenIds.has(id) || seenAuthors.has(authorName)) return false;
      seenIds.add(id);
      seenAuthors.add(authorName);
      return true;
    });

    // 5. Sorting logic
    if (sortBy === 'asc') {
      result.sort((a, b) => (a.author || '').localeCompare(b.author || ''));
    } else if (sortBy === 'desc') {
      result.sort((b, a) => (a.author || '').localeCompare(b.author || ''));
    }

    // 6. Shuffle logic (if seed is set)
    if (shuffledSeed > 0) {
      result = [...result].sort(() => Math.random() - 0.5);
    }

    return result;
  }, [photos, favourites, searchTerm, showFavouritesOnly, sortBy, shuffledSeed, activeCategory]);

  // Handle toggling of favourite status
  const toggleFavourite = useCallback((photo) => {
    const isFavourite = favourites.some(fav => fav.id === photo.id);
    if (isFavourite) {
      dispatch({ type: ACTIONS.REMOVE_FAVOURITE, payload: { id: photo.id } });
    } else {
      dispatch({ type: ACTIONS.ADD_FAVOURITE, payload: photo });
    }
  }, [favourites]);

  // Clear all filters
  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setShowFavouritesOnly(false);
    setSortBy('none');
    setActiveCategory('All');
  }, []);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 pb-20 transition-all duration-700 ease-in-out relative overflow-hidden selection:bg-blue-500/30">
      {/* Background Glows */}
      <div className="bg-glow-blue opacity-20"></div>
      <div className="bg-glow-indigo opacity-20"></div>

      {/* Header & Controls Section */}
      <header className="glass sticky top-4 mx-4 md:mx-8 z-40 py-4 md:py-6 border border-slate-800/50 rounded-[2.5rem] mt-4">
        <div className="max-w-7xl mx-auto px-6 md:px-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6 md:gap-8">
            {/* Logo */}
            <div className="flex items-center justify-between w-full lg:w-auto">
              <div className="flex items-center gap-4 group cursor-pointer" onClick={() => { window.scrollTo({top: 0, behavior: 'smooth'}); clearFilters(); }}>
                <div className="bg-gradient-to-tr from-blue-600 to-indigo-600 p-3 rounded-2xl shadow-xl group-hover:shadow-blue-500/40 group-hover:-rotate-12 transition-all duration-700">
                  <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tighter uppercase group-hover:tracking-normal transition-all duration-700">
                  LENS<span className="text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]">SCAPE</span>
                </h1>
              </div>
            </div>
            
            {/* Search and Controls */}
            <div className="flex flex-col sm:flex-row w-full lg:max-w-4xl gap-4 items-center">
              {/* Search Input */}
              <div className="relative w-full group">
                <span className="absolute inset-y-0 left-0 flex items-center pl-5 text-slate-500 group-focus-within:text-blue-500 transition-colors">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </span>
                <input
                  type="text"
                  placeholder="Search visual artists..."
                  value={searchTerm}
                  onChange={handleSearch}
                  className="w-full pl-14 pr-4 py-4 md:py-4.5 bg-slate-800/20 border border-slate-700/50 focus:bg-[#020617] focus:border-blue-500/50 focus:ring-8 focus:ring-blue-500/5 rounded-[1.5rem] md:rounded-[2rem] transition-all duration-500 outline-none text-slate-200 font-bold shadow-inner"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="absolute inset-y-0 right-0 pr-5 flex items-center text-slate-400 hover:text-red-500 transition-colors"
                  >
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              {/* Controls Group */}
              <div className="flex gap-2 md:gap-3 w-full sm:w-auto shrink-0 justify-center">
                {/* Sort Dropdown */}
                <div className="relative group">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-slate-800/20 border border-slate-700/50 focus:ring-8 focus:ring-blue-500/5 rounded-2xl px-5 md:px-7 py-4 md:py-4.5 text-sm font-black text-slate-200 outline-none cursor-pointer shadow-sm appearance-none hover:bg-slate-700/50 transition-all pr-12"
                  >
                    <option value="none">Latest</option>
                    <option value="asc">A-Z</option>
                    <option value="desc">Z-A</option>
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 group-hover:text-blue-500 transition-colors">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
                  </div>
                </div>

                {/* Refresh Button */}
                <button
                  onClick={handleRefresh}
                  disabled={loading}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-2xl transition-all duration-300 shadow-xl shadow-blue-500/20 hover:shadow-blue-500/40 flex items-center justify-center disabled:opacity-50 group active:scale-90"
                  title="New Collection"
                >
                  <svg className={`h-6 w-6 transition-transform duration-1000 ${loading ? 'animate-spin' : 'group-hover:rotate-180'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>

                {/* Favorites Toggle */}
                <button
                  onClick={() => setShowFavouritesOnly(!showFavouritesOnly)}
                  className={`px-5 py-4 rounded-2xl transition-all duration-500 flex items-center gap-3 font-black text-xs md:text-sm shadow-md active:scale-95 border ${
                    showFavouritesOnly 
                      ? 'bg-red-500 text-white border-red-400 shadow-[0_10px_30px_rgba(239,68,68,0.3)]' 
                      : 'bg-slate-800/50 text-slate-200 hover:bg-slate-700 border-slate-700'
                  }`}
                >
                  <svg className={`h-5 w-5 transition-all duration-300 ${showFavouritesOnly ? 'fill-current scale-110' : 'fill-none stroke-2'}`} viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  <span className="hidden lg:inline">{showFavouritesOnly ? 'Your Gallery' : 'Favorites'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Category Chips - New Functional UI */}
          <div className="flex items-center gap-3 mt-8 overflow-x-auto pb-2 scrollbar-hide no-scrollbar">
            <div className="flex gap-3 px-1">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-black uppercase tracking-widest transition-all duration-500 border ${
                    activeCategory === cat 
                      ? 'bg-blue-600 text-white border-blue-500 shadow-lg shadow-blue-500/20 scale-105' 
                      : 'bg-slate-800/30 text-slate-400 border-slate-700/50 hover:bg-slate-700/50 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 pt-10 md:pt-16 min-h-[60vh]">
        {/* Loading Spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 md:py-32">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 md:h-20 md:w-20 border-8 border-blue-500 border-t-transparent"></div>
              <div className="absolute top-0 left-0 animate-ping rounded-full h-16 w-16 md:h-20 md:w-20 border-8 border-blue-200 opacity-20"></div>
            </div>
            <p className="mt-8 text-slate-400 font-black text-lg md:text-xl animate-pulse tracking-[0.2em] uppercase">Fetching Pixels</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-slate-900 border-2 border-red-900/30 text-red-400 px-8 py-10 md:px-12 md:py-16 rounded-[2.5rem] shadow-2xl max-w-2xl mx-auto my-12 text-center">
            <div className="bg-red-900/20 w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="h-8 w-8 md:h-10 md:w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-2xl md:text-3xl font-black mb-3">Oops! Connection Lost</h3>
            <p className="text-slate-400 mb-8 font-medium">{error}</p>
            <button 
              onClick={refetch}
              className="bg-red-500 hover:bg-red-600 text-white px-8 md:px-10 py-3 md:py-4 rounded-2xl transition-all duration-300 font-bold shadow-lg shadow-red-500/20 active:scale-95"
            >
              Try Reconnecting
            </button>
          </div>
        )}

        {/* Gallery Grid */}
        {!loading && !error && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Gallery 
              photos={processedPhotos} 
              favourites={favourites} 
              onToggleFavourite={toggleFavourite} 
              onImageClick={setSelectedPhoto}
              onClearFilters={clearFilters}
              isFiltered={!!searchTerm || showFavouritesOnly || sortBy !== 'none' || activeCategory !== 'All'}
              showFavouritesOnly={showFavouritesOnly}
              searchTerm={searchTerm}
              activeCategory={activeCategory}
            />
          </div>
        )}
      </main>

      {/* Lightbox Modal */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-10 bg-slate-950/95 backdrop-blur-xl animate-in fade-in duration-300"
          onClick={() => setSelectedPhoto(null)}
        >
          <button 
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-4 md:top-8 right-4 md:right-8 text-white hover:text-blue-500 transition-colors p-3 bg-white/10 hover:bg-white/20 rounded-full border border-white/10 z-10"
          >
            <svg className="h-6 w-6 md:h-8 md:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div 
            className="max-w-7xl w-full max-h-[90vh] relative animate-in zoom-in-95 duration-500 flex flex-col lg:flex-row bg-slate-900 rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.5)] border border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex-1 bg-black/40 flex items-center justify-center overflow-hidden min-h-[300px] relative group/image">
              <img 
                src={selectedPhoto.download_url} 
                alt={selectedPhoto.author} 
                className="w-full h-full object-contain transition-transform duration-1000 group-hover/image:scale-105"
              />
              <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.2)] pointer-events-none"></div>
            </div>
            <div className="w-full lg:w-[400px] p-8 md:p-12 bg-slate-900 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-white/10">
              <div>
                <h2 className="text-white text-3xl md:text-5xl font-black italic tracking-tighter leading-none">
                  {selectedPhoto.author}
                </h2>
                <div className="mt-8 md:mt-12 space-y-6 md:space-y-8">
                  <div className="flex items-center gap-5">
                    <div className="p-4 bg-slate-800/50 rounded-2xl text-blue-400 border border-slate-700/50 shadow-inner">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black tracking-[0.25em] text-slate-500 mb-1">Total Views</p>
                      <p className="font-bold text-slate-200 text-xl tracking-tight">{selectedPhoto.views.toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="p-4 bg-slate-800/50 rounded-2xl text-indigo-400 border border-slate-700/50 shadow-inner">
                      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-black tracking-[0.25em] text-slate-500 mb-1">Asset Info</p>
                      <p className="font-bold text-slate-200 text-xl tracking-tight">{selectedPhoto.width} × {selectedPhoto.height}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 md:mt-16 grid grid-cols-2 gap-4 md:gap-5">
                <a 
                  href={selectedPhoto.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white py-5 md:py-6 rounded-2xl text-center font-black tracking-widest uppercase text-xs transition-all shadow-[0_15px_30px_rgba(37,99,235,0.25)] active:scale-95"
                >
                  Source Details
                </a>
                <button 
                  onClick={() => toggleFavourite(selectedPhoto)}
                  className={`flex items-center justify-center gap-3 py-5 md:py-6 rounded-2xl font-black tracking-widest uppercase text-xs transition-all active:scale-95 ${
                    favourites.some(f => f.id === selectedPhoto.id) 
                      ? 'bg-red-500 text-white shadow-[0_15px_30px_rgba(239,68,68,0.3)]' 
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                  }`}
                >
                  <svg className={`h-5 w-5 ${favourites.some(f => f.id === selectedPhoto.id) ? 'fill-current drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]' : 'fill-none stroke-2'}`} viewBox="0 0 24 24" stroke="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                  {favourites.some(f => f.id === selectedPhoto.id) ? 'Saved' : 'Save'}
                </button>
                <button 
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = selectedPhoto.download_url;
                    link.download = `lenscape-${selectedPhoto.id}.jpg`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="bg-slate-800 text-slate-300 hover:bg-slate-700 py-5 md:py-6 rounded-2xl flex items-center justify-center gap-3 font-black tracking-widest uppercase text-xs transition-all border border-slate-700 active:scale-95"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  Get
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Back to Top Button */}
      {showBackToTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-28 right-8 bg-blue-600 text-white p-4 rounded-full shadow-2xl hover:bg-blue-700 transition-all duration-300 animate-in slide-in-from-bottom-10 fade-in z-20 hover:scale-110 active:scale-95"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
          </svg>
        </button>
      )}
      
      {/* Favourites Counter Floating Badge */}
      <div className="fixed bottom-8 right-8 bg-slate-900/80 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-3xl px-7 py-5 flex items-center space-x-5 border border-slate-800/50 z-20 group hover:scale-105 transition-all duration-700 hover:shadow-blue-500/20">
        <div className="relative">
          <svg className="h-9 w-9 text-red-500 fill-current animate-pulse group-hover:scale-125 transition-transform drop-shadow-[0_0_15px_rgba(239,68,68,0.5)]" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
          </svg>
          <span className="absolute -top-3 -right-3 bg-blue-600 text-white text-[11px] font-black rounded-full w-7 h-7 flex items-center justify-center border-4 border-slate-900 shadow-xl group-hover:rotate-12 transition-transform">
            {favourites.length}
          </span>
        </div>
        <div className="hidden sm:block">
          <p className="font-black text-white leading-none text-2xl tracking-tighter">{favourites.length}</p>
          <p className="text-slate-500 text-[10px] uppercase font-black tracking-[0.2em] mt-1">Saved Pixels</p>
        </div>
      </div>
    </div>
  );
}

export default App;
