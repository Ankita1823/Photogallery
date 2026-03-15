import { useState, useEffect, useCallback } from 'react';

const useFetchPhotos = (initialPage = 1) => {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch with a high limit (100) to ensure plenty of unique items
        const response = await fetch(`https://picsum.photos/v2/list?page=${initialPage}&limit=100`);
        
        if (!response.ok) {
          throw new Error('Failed to load visuals from server');
        }
        
        const data = await response.json();
        
        if (!data || !Array.isArray(data) || data.length === 0) {
          throw new Error('No visuals available in this collection');
        }
        
        if (isMounted) {
          // Robust Deduplication: No duplicate IDs and no duplicate Authors
          const seenIds = new Set();
          const seenAuthors = new Set();
          
          const uniquePhotos = data.filter(photo => {
            const id = photo.id;
            const author = (photo.author || '').trim().toLowerCase();
            
            if (seenIds.has(id) || seenAuthors.has(author)) {
              return false;
            }
            
            seenIds.add(id);
            seenAuthors.add(author);
            return true;
          });

          // If we filtered out too many, relax the author constraint and use what we have
          let finalSet = uniquePhotos;
          if (finalSet.length < 12 && data.length > 0) {
            const seenIdsBackup = new Set();
            finalSet = data.filter(p => {
              if (seenIdsBackup.has(p.id)) return false;
              seenIdsBackup.add(p.id);
              return true;
            });
          }

          // Take up to 30 items
          const finalPhotos = finalSet.slice(0, 30);
          
          if (finalPhotos.length === 0) {
            throw new Error('Gallery processing failed to yield results');
          }

          // Apply a final shuffle for variety
          const shuffled = [...finalPhotos].sort(() => Math.random() - 0.5);
          setPhotos(shuffled);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();
    
    return () => {
      isMounted = false;
    };
  }, [initialPage, refreshCount]);

  const refetch = useCallback(() => {
    // Increment refreshCount to force useEffect to re-run even if initialPage is same
    setRefreshCount(prev => prev + 1);
  }, []);

  return { photos, loading, error, refetch };
};

export default useFetchPhotos;
