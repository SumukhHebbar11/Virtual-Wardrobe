import { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { clothesAPI } from '../utils/api';
import WardrobeGrid from '../components/WardrobeGrid';
import AddClothingForm from '../components/AddClothingForm';
import ItemDetailModal from '../components/ItemDetailModal';
import { Plus, Search, Filter, Grid, List } from 'lucide-react';

const WardrobePage = () => {
  // Add flow moved to its own page
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  // edit handled on separate page
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [favouriteFilter, setFavouriteFilter] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  
  const queryClient = useQueryClient();

  // Build query parameters
  const queryParams = useMemo(() => {
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (selectedCategory) params.category = selectedCategory;
    if (selectedStatus) params.status = selectedStatus;
    if (favouriteFilter) params.favourite = favouriteFilter === 'true';
    return params;
  }, [searchTerm, selectedCategory, selectedStatus, favouriteFilter]);

  // Fetch clothing items
  const {
    data: clothesData,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['clothes', queryParams],
    queryFn: () => clothesAPI.getClothes(queryParams),
    refetchOnWindowFocus: false,
  });

  // Fetch selected item details
  const {
    data: selectedItemData,
    isLoading: isLoadingItem
  } = useQuery({
    queryKey: ['clothes', selectedItemId],
    queryFn: () => clothesAPI.getClothing(selectedItemId),
    enabled: !!selectedItemId,
    refetchOnWindowFocus: false,
  });

  // Mutations
  const createClothingMutation = useMutation({
    mutationFn: clothesAPI.createClothing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
  setShowAddForm(false);
    },
  });

  const navigate = useNavigate();

  const markWornMutation = useMutation({
    mutationFn: (id) => clothesAPI.logWear(id, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      if (selectedItemId) {
        queryClient.invalidateQueries({ queryKey: ['clothes', selectedItemId] });
      }
    },
  });

  const markCleanMutation = useMutation({
    mutationFn: (id) => clothesAPI.markLaundryStatus(id, 'wardrobe'),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      if (selectedItemId) {
        queryClient.invalidateQueries({ queryKey: ['clothes', selectedItemId] });
      }
    },
  });

  const toggleFavouriteMutation = useMutation({
    mutationFn: ({ id, favourite }) => clothesAPI.updateClothing(id, { favourite }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      if (selectedItemId) {
        queryClient.invalidateQueries({ queryKey: ['clothes', selectedItemId] });
      }
    },
  });

  const deleteClothingMutation = useMutation({
    mutationFn: clothesAPI.deleteClothing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      setSelectedItemId(null);
    },
  });

  // Handlers
  const handleCreateClothing = useCallback(async (formData) => {
    await createClothingMutation.mutateAsync(formData);
  }, [createClothingMutation]);

  const handleSelectItem = useCallback((itemId) => {
    setSelectedItemId(itemId);
  }, []);

  const handleEditItem = useCallback((itemOrId) => {
    if (!itemOrId) return;
    const id = typeof itemOrId === 'object' ? itemOrId._id : itemOrId;
    // Close modal, navigate to edit page
    setSelectedItemId(null);
    navigate(`/wardrobe/edit/${id}`);
  }, [navigate]);

  const handleMarkWorn = useCallback(async (itemId) => {
    await markWornMutation.mutateAsync(itemId);
  }, [markWornMutation]);

  const handleMarkClean = useCallback(async (itemId) => {
    await markCleanMutation.mutateAsync(itemId);
  }, [markCleanMutation]);

  const handleToggleFavourite = useCallback(async (itemId, favourite) => {
    await toggleFavouriteMutation.mutateAsync({ id: itemId, favourite });
  }, [toggleFavouriteMutation]);

  const handleDeleteItem = useCallback(async (itemId) => {
    if (window.confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
      await deleteClothingMutation.mutateAsync(itemId);
    }
  }, [deleteClothingMutation]);

  const clearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedStatus('');
    setFavouriteFilter('');
  }, []);

  const items = clothesData?.data || [];
  const selectedItem = selectedItemData?.data;

  // Note: AddClothingForm is rendered in the main return so it can receive initialData when editing

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Wardrobe</h1>
          <p className="text-gray-600 mt-1">
            {items.length} items • {clothesData?.pagination?.totalItems || 0} total
          </p>
        </div>
        
        <button
          onClick={() => navigate('/wardrobe/add')}
          className="form-button btn-inline flex items-center gap-2"
        >
          <Plus size={16} />
          Add Item
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-input pl-10 placeholder-gray-400"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="form-input"
          >
            <option value="">All Categories</option>
            <option value="top">Tops</option>
            <option value="bottom">Bottoms</option>
            <option value="outer">Outerwear</option>
            <option value="accessory">Accessories</option>
            <option value="footwear">Footwear</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="form-input"
          >
            <option value="">All Status</option>
            <option value="wardrobe">In Wardrobe</option>
            <option value="laundry">In Laundry</option>
            <option value="disposed">Disposed</option>
          </select>

          {/* Favourite Filter */}
          <select
            value={favouriteFilter}
            onChange={(e) => setFavouriteFilter(e.target.value)}
            className="form-input"
          >
            <option value="">All Items</option>
            <option value="true">Favourites Only</option>
            <option value="false">Non-Favourites</option>
          </select>

          {/* Clear Filters */}
          <div className="flex items-center gap-2">
            <button
              onClick={clearFilters}
              className="form-button-secondary btn-small flex-1"
            >
              Clear Filters
            </button>
            
            {/* View Mode Toggle */}
            <div className="flex border border-gray-300 rounded">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                title="Grid view"
              >
                <Grid size={16} />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-blue-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                title="List view"
              >
                <List size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Loading wardrobe...</span>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="text-center py-12">
          <div className="text-red-600 mb-4">Error loading wardrobe items</div>
          <button 
            onClick={() => refetch()}
            className="form-button btn-inline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Wardrobe Grid */}
      {!isLoading && !error && (
        <WardrobeGrid 
          items={items} 
          onSelect={handleSelectItem}
          viewMode={viewMode}
          onToggleFavourite={handleToggleFavourite}
        />
      )}

      {/* Item Detail Modal */}
      {selectedItem && (
        <ItemDetailModal
          clothingItem={selectedItem}
          onClose={() => setSelectedItemId(null)}
          onMarkWorn={handleMarkWorn}
          onMarkClean={handleMarkClean}
          onToggleFavourite={handleToggleFavourite}
          onEdit={(itemId) => handleEditItem(itemId)}
          onDelete={handleDeleteItem}
        />
      )}

  {/* Add form is now on its own page at /wardrobe/add */}
    </div>
  );
};

export default WardrobePage;
