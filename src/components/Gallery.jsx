import React from 'react';
import PhotoCard from './PhotoCard';

const Gallery = ({ photos, favourites, onToggleFavourite, onImageClick, onClearFilters, isFiltered, showFavouritesOnly, searchTerm, activeCategory }) => {
  // If no photos found (either after filtering or initial load)
  if (photos.length === 0) {
    let title = "No visuals found";
    let message = "We couldn't find any photos matching your criteria.";
    let icon = (
      <svg className="h-20 w-20 md:h-24 md:w-24 text-slate-700 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    );

    if (showFavouritesOnly && favourites.length === 0) {
      title = "Your collection is empty";
      message = "You haven't saved any favorites yet. Heart some photos to see them here!";
      icon = (
        <svg className="h-20 w-20 md:h-24 md:w-24 text-red-900/30 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      );
    } else if (showFavouritesOnly && activeCategory !== 'All') {
      title = `No ${activeCategory} pieces saved`;
      message = `None of your favorites are categorized as "${activeCategory}". Try viewing another category.`;
    } else if (searchTerm) {
      title = "No matches found";
      message = `We couldn't find any artists matching "${searchTerm}". Try a different search.`;
    } else if (activeCategory !== 'All') {
      title = `No ${activeCategory} visuals`;
      message = `The current collection doesn't have any pieces in the "${activeCategory}" category.`;
    }

    return (
      <div className="text-center py-20 md:py-32 flex flex-col items-center justify-center animate-in fade-in zoom-in-95 duration-700">
        <div className="bg-slate-900/50 backdrop-blur-xl p-12 md:p-16 rounded-[3rem] mb-10 shadow-2xl border border-slate-800/50 relative group overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 to-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
          <div className="relative z-10 animate-float">
            {icon}
          </div>
        </div>
        <h3 className="text-3xl md:text-4xl font-black text-white mb-6 tracking-tighter italic">
          {title}
        </h3>
        <p className="text-slate-400 max-w-md mx-auto font-bold text-lg md:text-xl leading-relaxed px-6 mb-12">
          {message}
        </p>
        {isFiltered ? (
          <button 
            onClick={onClearFilters}
            className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-5 rounded-[2rem] font-black tracking-[0.2em] uppercase text-xs transition-all shadow-[0_20px_40px_rgba(37,99,235,0.3)] active:scale-95 flex items-center gap-4 group"
          >
            <svg className="h-5 w-5 transition-transform group-hover:rotate-180 duration-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset Everything
          </button>
        ) : (
          <button 
            onClick={() => window.location.reload()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-12 py-5 rounded-[2rem] font-black tracking-[0.2em] uppercase text-xs transition-all shadow-[0_20px_40px_rgba(79,70,229,0.3)] active:scale-95 flex items-center gap-4 group"
          >
            <svg className="h-5 w-5 transition-transform group-hover:rotate-180 duration-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh Collection
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8 lg:gap-10 min-h-[400px]">
      {photos.map((photo) => (
        <PhotoCard
          key={photo.id}
          photo={photo}
          // Check if this photo is in the favourites list
          isFavourite={favourites.some(fav => fav.id === photo.id)}
          onToggleFavourite={onToggleFavourite}
          onImageClick={onImageClick}
        />
      ))}
    </div>
  );
};

export default Gallery;
