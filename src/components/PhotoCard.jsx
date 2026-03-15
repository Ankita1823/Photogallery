import React from 'react';

const PhotoCard = ({ photo, isFavourite, onToggleFavourite, onImageClick }) => {
  const handleDownload = (e) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = photo.download_url;
    link.download = `photo-${photo.id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShare = async (e) => {
    e.stopPropagation();
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Photo by ${photo.author}`,
          url: photo.url,
        });
      } catch (err) {
        console.error('Error sharing:', err);
      }
    }
  };

  return (
    <div className="group relative bg-slate-900 rounded-[2rem] overflow-hidden shadow-sm transition-all duration-500 card-glow border border-slate-800/60">
      {/* Category Badge */}
      <div className="absolute top-4 left-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <span className="bg-black/60 backdrop-blur-md text-[10px] font-black uppercase tracking-widest text-white px-3 py-1.5 rounded-full border border-white/10 shadow-xl">
          {photo.category}
        </span>
      </div>

      {/* Photo Image with Overlay */}
      <div 
        className="aspect-[4/3] md:aspect-[3/2] lg:aspect-[4/3] overflow-hidden cursor-zoom-in relative bg-slate-800"
        onClick={() => onImageClick(photo)}
      >
        <img
          src={photo.download_url}
          alt={`Photo by ${photo.author}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
        />
        
        {/* Quick Action Overlay */}
        <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-all duration-500 flex items-center justify-center gap-3 md:gap-4 backdrop-blur-[2px]">
          <button 
            onClick={handleDownload}
            className="p-3 md:p-4 bg-white/10 hover:bg-white/30 backdrop-blur-xl rounded-2xl text-white transition-all transform scale-90 group-hover:scale-100 border border-white/20 shadow-2xl active:scale-95 hover:shadow-blue-500/20"
            title="Download Image"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          </button>
          <button 
            onClick={handleShare}
            className="p-3 md:p-4 bg-white/10 hover:bg-white/30 backdrop-blur-xl rounded-2xl text-white transition-all transform scale-90 group-hover:scale-100 delay-75 border border-white/20 shadow-2xl active:scale-95 hover:shadow-indigo-500/20"
            title="Share Photo"
          >
            <svg className="h-5 w-5 md:h-6 md:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-6 md:p-7 flex items-center justify-between gap-4 bg-slate-900/50 backdrop-blur-sm transition-colors duration-700">
        <div className="flex-1 min-w-0">
          <p className="text-base md:text-lg font-black text-slate-100 truncate tracking-tight leading-tight group-hover:text-blue-400 transition-colors" title={photo.author}>
            {photo.author}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="text-[10px] text-slate-500 font-black uppercase tracking-[0.15em] bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-800 transition-colors duration-700">
              #{photo.id}
            </span>
            <span className="flex items-center gap-1 text-[10px] text-slate-500 font-black uppercase tracking-widest">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              {photo.views.toLocaleString()}
            </span>
          </div>
        </div>
        
        {/* Heart Icon Button */}
        <button
          onClick={(e) => { e.stopPropagation(); onToggleFavourite(photo); }}
          className={`focus:outline-none p-3 rounded-2xl transition-all duration-700 active:scale-75 ${
            isFavourite 
              ? 'text-red-500 bg-red-500/10 shadow-[0_0_20px_rgba(239,68,68,0.15)] scale-110' 
              : 'text-slate-700 hover:text-red-500 hover:bg-red-500/10'
          }`}
          aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-7 w-7 transition-all duration-700 ${isFavourite ? 'fill-current drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'fill-none stroke-2'}`}
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default React.memo(PhotoCard);
