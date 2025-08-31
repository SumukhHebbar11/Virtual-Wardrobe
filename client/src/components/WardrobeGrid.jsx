import { useState, useCallback, useMemo } from 'react';
import { Star, Heart, Shirt } from 'lucide-react';

const WardrobeGrid = ({ items = [], onSelect, viewMode = 'grid', onToggleFavourite }) => {
  const [loadingImages, setLoadingImages] = useState(new Set());

  const handleImageLoad = useCallback((itemId) => {
    setLoadingImages(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  }, []);

  const handleImageError = useCallback((itemId) => {
    setLoadingImages(prev => {
      const newSet = new Set(prev);
      newSet.delete(itemId);
      return newSet;
    });
  }, []);

  const getStatusBadgeColor = useCallback((status) => {
    switch (status) {
      case 'wardrobe':
        return 'bg-green-100 text-green-800';
      case 'laundry':
        return 'bg-yellow-100 text-yellow-800';
      case 'disposed':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const handleKeyDown = useCallback((event, itemId) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onSelect?.(itemId);
    }
  }, [onSelect]);

  const gridItems = useMemo(() => {
    return items.map((item) => {
      const firstImage = item.images?.[0];
      const isImageLoading = loadingImages.has(item._id);

      return (
        <div
          key={item._id}
          className="group relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          onClick={() => onSelect?.(item._id)}
          onKeyDown={(e) => handleKeyDown(e, item._id)}
          tabIndex={0}
          role="button"
          aria-label={`View details for ${item.name}`}
        >
          {/* Image Container */}
          <div className="aspect-square relative bg-gray-100">
            {firstImage ? (
              <>
                {isImageLoading && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                  </div>
                )}
                <img
                  src={firstImage.url}
                  alt={item.name}
                  className={`w-full h-full object-cover ${isImageLoading ? 'opacity-0' : 'opacity-100'} transition-opacity duration-200`}
                  onLoad={() => handleImageLoad(item._id)}
                  onError={() => handleImageError(item._id)}
                  loading="lazy"
                />
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <Shirt size={48} />
              </div>
            )}
            
            {/* Favourite Star (clickable) */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavourite?.(item._id, !item.favourite);
              }}
              aria-pressed={!!item.favourite}
              aria-label={item.favourite ? 'Unfavourite' : 'Favourite'}
              className="absolute top-2 right-2 p-1 rounded-full bg-white bg-opacity-80 hover:bg-opacity-100 focus:outline-none"
            >
              <Star size={20} fill={item.favourite ? 'currentColor' : undefined} className={item.favourite ? 'text-yellow-500' : 'text-gray-300'} />
            </button>

            {/* Status Badge */}
            <div className={`absolute bottom-2 left-2 px-2 py-1 rounded-full text-xs font-medium capitalize ${getStatusBadgeColor(item.status)}`}>
              {item.status}
            </div>
          </div>

          {/* Item Details */}
          <div className="p-3">
            <h3 className="font-medium text-gray-900 truncate group-hover:text-blue-600 transition-colors">
              {item.name}
            </h3>
            
            {item.brand && (
              <p className="text-sm text-gray-500 truncate mt-1">
                {item.brand}
              </p>
            )}

            <div className="flex items-center justify-between mt-2">
              <span className="text-xs text-gray-400 capitalize">
                {item.category}
              </span>
              
              {item.wearCount > 0 && (
                <span className="text-xs text-gray-500">
                  Worn {item.wearCount} times
                </span>
              )}
            </div>

            {/* Color and size info */}
            <div className="flex items-center gap-2 mt-2">
              {item.color && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {item.color}
                </span>
              )}
              {item.size && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                  {item.size}
                </span>
              )}
            </div>
          </div>

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all duration-200 pointer-events-none"></div>
        </div>
      );
    });
  }, [items, loadingImages, onSelect, getStatusBadgeColor, handleKeyDown, handleImageLoad, handleImageError]);

  if (!items || items.length === 0) {
    return (
      <div className="text-center py-12">
        <Shirt className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No clothing items</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by adding your first clothing item.
        </p>
      </div>
    );
  }
  // Render list view
  if (viewMode === 'list') {
    return (
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 flex items-center gap-4">
            <div className="w-24 h-24 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
              {item.images?.[0] ? (
                <img src={item.images[0].url} alt={item.name} className="w-full h-full object-cover" />
              ) : (
                <Shirt size={36} className="text-gray-400" />
              )}
            </div>

            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900 truncate">{item.name}</h3>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavourite?.(item._id, !item.favourite);
                  }}
                  aria-pressed={!!item.favourite}
                  aria-label={item.favourite ? 'Unfavourite' : 'Favourite'}
                  className="p-1 rounded focus:outline-none"
                >
                  <Star size={18} fill={item.favourite ? 'currentColor' : undefined} className={item.favourite ? 'text-yellow-500' : 'text-gray-300'} />
                </button>
              </div>
              <p className="text-sm text-gray-500 mt-1">{item.brand}</p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs text-gray-400 capitalize">{item.category}</span>
                {item.wearCount > 0 && <span className="text-xs text-gray-500">Worn {item.wearCount} times</span>}
              </div>
            </div>

            <div className="flex flex-col items-end gap-2">
              <button onClick={() => onSelect?.(item._id)} className="text-sm text-blue-600">View</button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {gridItems}
    </div>
  );
};

export default WardrobeGrid;
