import { useState, useEffect, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clothesAPI } from '../utils/api';
import { Check, Loader2, Shirt, Droplets } from 'lucide-react';

const LaundryQueuePage = () => {
  const [selectedItems, setSelectedItems] = useState(new Set());
  const [isMarkingClean, setIsMarkingClean] = useState(false);
  const queryClient = useQueryClient();

  // Fetch laundry items
  const {
    data: laundryData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['clothes', { status: 'laundry' }],
    queryFn: () => clothesAPI.getClothes({ status: 'laundry', limit: 100 }),
    refetchOnWindowFocus: false,
  });

  const laundryItems = laundryData?.data || [];

  // Mutation for marking items as clean
  const markCleanMutation = useMutation({
    mutationFn: async (itemIds) => {
      const promises = itemIds.map(id => 
        clothesAPI.markLaundryStatus(id, 'wardrobe')
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      setSelectedItems(new Set());
    },
  });

  const handleSelectAll = useCallback((checked) => {
    if (checked) {
      setSelectedItems(new Set(laundryItems.map(item => item._id)));
    } else {
      setSelectedItems(new Set());
    }
  }, [laundryItems]);

  const handleSelectItem = useCallback((itemId, checked) => {
    setSelectedItems(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(itemId);
      } else {
        newSet.delete(itemId);
      }
      return newSet;
    });
  }, []);

  const handleMarkClean = useCallback(async () => {
    if (selectedItems.size === 0) return;

    setIsMarkingClean(true);
    try {
      await markCleanMutation.mutateAsync(Array.from(selectedItems));
    } catch (error) {
      console.error('Error marking items as clean:', error);
    } finally {
      setIsMarkingClean(false);
    }
  }, [selectedItems, markCleanMutation]);

  const isAllSelected = useMemo(() => {
    return laundryItems.length > 0 && selectedItems.size === laundryItems.length;
  }, [laundryItems.length, selectedItems.size]);

  const isIndeterminate = useMemo(() => {
    return selectedItems.size > 0 && selectedItems.size < laundryItems.length;
  }, [selectedItems.size, laundryItems.length]);

  const formatDate = useCallback((date) => {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Loading laundry queue...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">Error loading laundry items</div>
          <button 
            onClick={() => refetch()}
            className="form-button btn-inline"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Droplets className="w-8 h-8 text-blue-600" />
          <h1 className="text-3xl font-bold text-gray-900">Laundry Queue</h1>
        </div>
        <p className="text-gray-600">
          Items that need to be washed and returned to your wardrobe
        </p>
      </div>

      {laundryItems.length === 0 ? (
        <div className="text-center py-12">
          <Shirt className="mx-auto h-16 w-16 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No items in laundry</h3>
          <p className="text-gray-500">
            All your clothes are clean and in your wardrobe!
          </p>
        </div>
      ) : (
        <>
          {/* Controls */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    ref={(input) => {
                      if (input) input.indeterminate = isIndeterminate;
                    }}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Select All ({laundryItems.length} items)
                  </span>
                </label>
                
                {selectedItems.size > 0 && (
                  <span className="text-sm text-gray-500">
                    {selectedItems.size} selected
                  </span>
                )}
              </div>

              <button
                onClick={handleMarkClean}
                disabled={selectedItems.size === 0 || isMarkingClean}
                className={`form-button btn-inline flex items-center gap-2 ${
                  selectedItems.size === 0 ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isMarkingClean ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Mark Cleaned ({selectedItems.size})
              </button>
            </div>
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {laundryItems.map((item) => {
              const isSelected = selectedItems.has(item._id);
              const firstImage = item.images?.[0];

              return (
                <div
                  key={item._id}
                  className={`bg-white rounded-lg shadow-sm border transition-all duration-200 overflow-hidden ${
                    isSelected 
                      ? 'border-blue-500 ring-2 ring-blue-100' 
                      : 'border-gray-200 hover:shadow-md'
                  }`}
                >
                  {/* Checkbox overlay */}
                  <div className="relative">
                    <label className="absolute top-3 left-3 z-10 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => handleSelectItem(item._id, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 shadow-sm"
                      />
                    </label>

                    {/* Image */}
                    <div className="aspect-square bg-gray-100 relative">
                      {firstImage ? (
                        <img
                          src={firstImage.url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          <Shirt size={48} />
                        </div>
                      )}
                      
                      {/* Laundry overlay */}
                      <div className="absolute inset-0 bg-blue-600 bg-opacity-20 flex items-center justify-center">
                        <div className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-medium">
                          In Laundry
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Item details */}
                  <div className="p-4">
                    <h3 className="font-medium text-gray-900 truncate mb-1">
                      {item.name}
                    </h3>
                    
                    {item.brand && (
                      <p className="text-sm text-gray-500 truncate mb-2">
                        {item.brand}
                      </p>
                    )}

                    <div className="space-y-1 text-xs text-gray-500">
                      <div className="flex justify-between">
                        <span>Category:</span>
                        <span className="capitalize">{item.category}</span>
                      </div>
                      
                      {item.lastWornAt && (
                        <div className="flex justify-between">
                          <span>Last worn:</span>
                          <span>{formatDate(item.lastWornAt)}</span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span>Wear count:</span>
                        <span>{item.wearCount} times</span>
                      </div>
                    </div>

                    {item.needsRepair && (
                      <div className="mt-2 px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full text-center">
                        Needs Repair
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="mt-8 text-center text-sm text-gray-500">
            Total items in laundry: {laundryItems.length}
          </div>
        </>
      )}
    </div>
  );
};

export default LaundryQueuePage;
