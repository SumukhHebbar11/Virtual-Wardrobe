import { useState, useCallback, useMemo } from 'react';
import { X, Star, Heart, Calendar, DollarSign, Package, Shirt, Edit, Trash2 } from 'lucide-react';

const ItemDetailModal = ({ clothingItem, onClose, onMarkWorn, onMarkClean, onToggleFavourite, onEdit, onDelete }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleBackdropClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  const nextImage = useCallback(() => {
    if (clothingItem?.images?.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === clothingItem.images.length - 1 ? 0 : prev + 1
      );
    }
  }, [clothingItem?.images?.length]);

  const prevImage = useCallback(() => {
    if (clothingItem?.images?.length > 1) {
      setCurrentImageIndex((prev) => 
        prev === 0 ? clothingItem.images.length - 1 : prev - 1
      );
    }
  }, [clothingItem?.images?.length]);

  const handleAction = useCallback(async (action, ...args) => {
    setIsLoading(true);
    try {
      await action(...args);
    } catch (error) {
      console.error('Action failed:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const formatDate = useCallback((date) => {
    if (!date) return 'Never';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, []);

  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'wardrobe':
        return 'text-green-600 bg-green-100';
      case 'laundry':
        return 'text-yellow-600 bg-yellow-100';
      case 'disposed':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }, []);

  const getConditionColor = useCallback((condition) => {
    switch (condition) {
      case 'new':
        return 'text-blue-600 bg-blue-100';
      case 'good':
        return 'text-green-600 bg-green-100';
      case 'worn':
        return 'text-yellow-600 bg-yellow-100';
      case 'damaged':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  }, []);

  const actionButtons = useMemo(() => [
    {
      label: 'Mark Worn',
      onClick: () => handleAction(onMarkWorn, clothingItem._id),
      className: 'form-button btn-small',
      disabled: clothingItem?.status === 'disposed',
    },
    {
      label: 'Mark Clean',
      onClick: () => handleAction(onMarkClean, clothingItem._id),
      className: 'form-button-secondary btn-small',
      disabled: clothingItem?.status !== 'laundry',
    },
    {
      label: clothingItem?.favourite ? 'Unfavourite' : 'Favourite',
      onClick: () => handleAction(onToggleFavourite, clothingItem._id, !clothingItem?.favourite),
      className: clothingItem?.favourite ? 'bg-yellow-500 text-white btn-small' : 'form-button-secondary btn-small',
    },
    {
      label: 'Edit',
      onClick: () => onEdit?.(clothingItem),
      className: 'form-button-secondary btn-small',
      icon: Edit,
    },
    {
      label: 'Delete',
      onClick: () => handleAction(onDelete, clothingItem._id),
      className: 'bg-red-600 text-white btn-small hover:bg-red-700',
      icon: Trash2,
    },
  ], [clothingItem, handleAction, onMarkWorn, onMarkClean, onToggleFavourite, onEdit, onDelete]);

  if (!clothingItem) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
            {clothingItem.name}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Image Section */}
            <div className="space-y-4">
              {clothingItem.images?.length > 0 ? (
                <>
                  {/* Main Image */}
                  <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={clothingItem.images[currentImageIndex]?.url}
                      alt={clothingItem.name}
                      className="w-full h-full object-cover"
                    />
                    
                    {clothingItem.favourite && (
                      <div className="absolute top-3 right-3">
                        <Star className="w-6 h-6 text-yellow-500 fill-current" />
                      </div>
                    )}

                    {/* Navigation arrows for multiple images */}
                    {clothingItem.images.length > 1 && (
                      <>
                        <button
                          onClick={prevImage}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                          aria-label="Previous image"
                        >
                          ←
                        </button>
                        <button
                          onClick={nextImage}
                          className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70 transition-all"
                          aria-label="Next image"
                        >
                          →
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail Images */}
                  {clothingItem.images.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {clothingItem.images.map((image, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                            index === currentImageIndex 
                              ? 'border-blue-500 ring-2 ring-blue-200' 
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <img
                            src={image.url}
                            alt={`${clothingItem.name} ${index + 1}`}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                  <Shirt className="w-16 h-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Details Section */}
            <div className="space-y-6">
              {/* Basic Info */}
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(clothingItem.status)}`}>
                    {clothingItem.status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getConditionColor(clothingItem.condition)}`}>
                    {clothingItem.condition}
                  </span>
                </div>

                <div className="space-y-3">
                  {clothingItem.brand && (
                    <div className="flex items-center gap-2">
                      <strong className="text-gray-700">Brand:</strong>
                      <span className="text-gray-900">{clothingItem.brand}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <strong className="text-gray-700">Category:</strong>
                    <span className="text-gray-900 capitalize">{clothingItem.category}</span>
                  </div>

                  {clothingItem.fabric && (
                    <div className="flex items-center gap-2">
                      <strong className="text-gray-700">Fabric:</strong>
                      <span className="text-gray-900">{clothingItem.fabric}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    {clothingItem.color && (
                      <div className="flex items-center gap-2">
                        <strong className="text-gray-700">Color:</strong>
                        <span className="text-gray-900">{clothingItem.color}</span>
                      </div>
                    )}
                    
                    {clothingItem.size && (
                      <div className="flex items-center gap-2">
                        <strong className="text-gray-700">Size:</strong>
                        <span className="text-gray-900">{clothingItem.size}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <h3 className="font-medium text-gray-900">Usage Statistics</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Wear Count:</span>
                    <div className="font-medium text-gray-900">{clothingItem.wearCount} times</div>
                  </div>
                  <div>
                    <span className="text-gray-600">Last Worn:</span>
                    <div className="font-medium text-gray-900">{formatDate(clothingItem.lastWornAt)}</div>
                  </div>
                </div>
              </div>

              {/* Purchase Information intentionally hidden. To re-enable, restore the original block that showed purchaseDate and price. */}

              {/* Additional Flags */}
              <div className="space-y-2">
                {clothingItem.needsRepair && (
                  <div className="flex items-center gap-2 text-orange-600">
                    <Package size={16} />
                    <span className="text-sm font-medium">Needs Repair</span>
                  </div>
                )}
                {clothingItem.keepOrDispose === 'dispose' && (
                  <div className="flex items-center gap-2 text-red-600">
                    <Trash2 size={16} />
                    <span className="text-sm font-medium">Marked for Disposal</span>
                  </div>
                )}
              </div>

              {/* Notes */}
              {clothingItem.notes && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Notes</h3>
                  <p className="text-gray-700 text-sm bg-gray-50 rounded-lg p-3">
                    {clothingItem.notes}
                  </p>
                </div>
              )}

              {/* Tags */}
              {clothingItem.tags?.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {clothingItem.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex flex-wrap gap-3 justify-center">
            {actionButtons.map((button, index) => (
              <button
                key={index}
                onClick={button.onClick}
                disabled={isLoading || button.disabled}
                className={`${button.className} flex items-center gap-2 ${
                  button.disabled ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {button.icon && <button.icon size={16} />}
                {button.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ItemDetailModal;
