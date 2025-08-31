import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Upload, X, Image as ImageIcon } from 'lucide-react';

const createClothingSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  brand: z.string().max(50, 'Brand too long').optional(),
  // Validate category as a non-empty string and ensure it matches allowed values.
  category: z.string().min(1, 'Category is required').refine((val) => ['top', 'bottom', 'outer', 'accessory', 'footwear'].includes(val), {
    message: 'Invalid category selected',
  }),
  fabric: z.string().max(50, 'Fabric too long').optional(),
  color: z.string().max(30, 'Color too long').optional(),
  size: z.string().max(10, 'Size too long').optional(),
  condition: z.enum(['new', 'good', 'worn', 'damaged']).default('good'),
  needsRepair: z.boolean().default(false),
  keepOrDispose: z.enum(['keep', 'dispose']).default('keep'),
  favourite: z.boolean().default(false),
  purchaseDate: z.string().optional(),
  price: z.union([z.string(), z.number()]).optional().transform((val) => {
    if (val === '' || val === undefined) return undefined;
    const num = typeof val === 'string' ? parseFloat(val) : val;
    return isNaN(num) ? undefined : num;
  }).refine((val) => val === undefined || (typeof val === 'number' && val >= 0), {
    message: 'Price must be a positive number',
  }),
  currency: z.string().optional(),
  notes: z.string().max(500, 'Notes too long').optional(),
}).refine((data) => {
  // If price is provided, currency must be provided too
  if (data.price !== undefined && data.price !== null) {
    return !!data.currency && data.currency.trim() !== '';
  }
  return true;
}, {
  message: 'Currency is required when price is set',
  path: ['currency'],
});

const AddClothingForm = ({ onSubmit, onCancel, loading = false, initialData = null }) => {
  const [selectedImages, setSelectedImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [removedExistingImages, setRemovedExistingImages] = useState([]);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef(null);

  const formConfig = useMemo(() => ({
    resolver: zodResolver(createClothingSchema),
    defaultValues: {
      name: '',
      brand: '',
      category: '',
      fabric: '',
      color: '',
      size: '',
      condition: 'good',
      needsRepair: false,  // Default to false - most items don't need repair
      keepOrDispose: 'keep',
      favourite: false,    // Default to false - user can mark favorites
      purchaseDate: '',
  price: '',
  currency: 'INR',
      notes: '',
    }
  }), []);

  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm(formConfig);

  // Reset form when initialData (edit mode) changes
  useEffect(() => {
    if (!initialData) return;

    const mapped = {
      name: initialData.name || '',
      brand: initialData.brand || '',
      category: initialData.category || '',
      fabric: initialData.fabric || '',
      color: initialData.color || '',
      size: initialData.size || '',
      condition: initialData.condition || 'good',
      needsRepair: !!initialData.needsRepair,
      keepOrDispose: initialData.keepOrDispose || 'keep',
      favourite: !!initialData.favourite,
      purchaseDate: initialData.purchaseDate ? initialData.purchaseDate.split('T')[0] : '',
      price: initialData.price ?? '',
      currency: initialData.currency || 'INR',
      notes: initialData.notes || '',
    };

    reset(mapped);
    // Populate existing images for edit mode
    const imgs = (initialData.images || []).map((img, idx) => ({
      id: img.public_id || img.publicId || img._id || idx,
      url: img.url || img,
    }));
    setExistingImages(imgs);
  }, [initialData, reset]);

  const categoryOptions = useMemo(() => [
    { value: '', label: 'Select category' },
    { value: 'top', label: 'Top' },
    { value: 'bottom', label: 'Bottom' },
    { value: 'outer', label: 'Outer' },
    { value: 'accessory', label: 'Accessory' },
    { value: 'footwear', label: 'Footwear' },
  ], []);

  const conditionOptions = useMemo(() => [
    { value: 'new', label: 'New' },
    { value: 'good', label: 'Good' },
    { value: 'worn', label: 'Worn' },
    { value: 'damaged', label: 'Damaged' },
  ], []);

  const currencyOptions = useMemo(() => [
    { value: 'INR', symbol: '₹' },
    { value: 'USD', symbol: '$' },
    { value: 'EUR', symbol: '€' },
    { value: 'GBP', symbol: '£' },
    { value: 'JPY', symbol: '¥' },
  ], []);

  const handleImageSelect = useCallback((event) => {
    const files = Array.from(event.target.files);
    setUploadError('');

    // Validate files
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        setUploadError('Only image files are allowed');
        return false;
      }
      if (file.size > 50 * 1024 * 1024) { // 50MB limit to match server
        setUploadError('File size must be less than 50MB');
        return false;
      }
      return true;
    });

    if (validFiles.length + selectedImages.length > 5) {
      setUploadError('Maximum 5 images allowed');
      return;
    }

    // Create preview objects
    const newImages = validFiles.map(file => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random().toString(36).substr(2, 9),
    }));

  setSelectedImages(prev => [...prev, ...newImages]);
  }, [selectedImages]);

  const removeImage = useCallback((imageId) => {
    setSelectedImages(prev => {
      const updated = prev.filter(img => img.id !== imageId);
      // Clean up URL objects
      const removed = prev.find(img => img.id === imageId);
      if (removed?.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  }, []);

  const removeExistingImage = useCallback((imageId) => {
    setExistingImages(prev => {
      const removed = prev.find(img => img.id === imageId);
      const updated = prev.filter(img => img.id !== imageId);
      if (removed) {
        setRemovedExistingImages(r => [...r, removed]);
      }
      return updated;
    });
  }, []);

  const onFormSubmit = useCallback(async (data) => {
    try {
      setUploadError('');
      
      console.log('📄 Form submission started');
      console.log('   Form data:', data);
      console.log('   Selected images:', selectedImages.length);
      
      // Create FormData for file upload
      const formData = new FormData();
      
      // Add text fields with proper type conversion
      // Always append keys (except undefined) so clearing a field is sent to the server
      Object.keys(data).forEach(key => {
        const value = data[key];
        if (value === undefined) return; // skip truly undefined

        switch (key) {
          case 'needsRepair':
          case 'favourite':
            // Always send booleans as strings 'true'/'false'
            formData.append(key, value ? 'true' : 'false');
            break;
          case 'price':
            // Explicitly send empty string to indicate clearing price
            if (value === '' || value === null) {
              formData.append(key, '');
            } else if (!isNaN(value)) {
              formData.append(key, parseFloat(value).toString());
            }
            break;
          case 'tags':
            formData.append(key, JSON.stringify(Array.isArray(value) ? value : []));
            break;
          default:
            // Convert everything else to string (including empty string)
            formData.append(key, value === null ? '' : String(value));
        }
      });

      // Add empty tags array if not provided
      if (!data.tags) {
        formData.append('tags', JSON.stringify([]));
      }

      // Add images
      console.log('   Adding images to FormData...');
      selectedImages.forEach((img, index) => {
        console.log(`   Image ${index + 1}:`, img.file.name, img.file.type, img.file.size);
        formData.append('images', img.file);
      });
      // Inform server about removed existing images (by id)
      if (removedExistingImages.length > 0) {
        formData.append('removedImages', JSON.stringify(removedExistingImages.map(i => i.id)));
      }
      // Optionally send existing images list so server can keep track
      if (existingImages.length > 0) {
        formData.append('existingImages', JSON.stringify(existingImages.map(i => i.id)));
      }
      
      // Debug FormData contents
      console.log('   FormData entries:');
      for (let [key, value] of formData.entries()) {
        if (value instanceof File) {
          console.log(`   ${key}: [File] ${value.name} (${value.type}, ${value.size} bytes)`);
        } else {
          console.log(`   ${key}: ${value}`);
        }
      }

      await onSubmit(formData);
      
      // Clean up on success
      selectedImages.forEach(img => {
        if (img.preview) {
          URL.revokeObjectURL(img.preview);
        }
      });
      setSelectedImages([]);
      reset();
    } catch (error) {
      setUploadError(error.message || 'Failed to create clothing item');
    }
  }, [selectedImages, onSubmit, reset]);

  const handleCancel = useCallback(() => {
    // Clean up URL objects
    selectedImages.forEach(img => {
      if (img.preview) {
        URL.revokeObjectURL(img.preview);
      }
    });
    setSelectedImages([]);
    reset();
    onCancel?.();
  }, [selectedImages, reset, onCancel]);

  return (
    <div className="form-container max-w-2xl">
      <div className="form-card bg-white rounded-lg shadow-sm border">
        <div className="p-6">
          <div className="form-header">
            <h2 className="form-title">{initialData ? 'Edit Clothing Item' : 'Add New Clothing Item'}</h2>
            <p className="form-subtitle">Fill in the details for your new clothing item</p>
          </div>

          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
            {(uploadError || Object.keys(errors).length > 0) && (
              <div className="form-message">
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <div className="text-sm text-red-600">
                    {uploadError || 'Please fix the errors below'}
                  </div>
                </div>
              </div>
            )}

            {/* Image Upload Section */}
            <div className="form-field">
              <label className="form-label">Images (Optional)</label>
              <div className="space-y-3">
                <div
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="mx-auto h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-sm text-gray-500">
                    Click to upload images or drag and drop
                  </p>
                  <p className="text-xs text-gray-400">All image formats up to 50MB each (max 5 images) - automatically optimized</p>
                </div>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageSelect}
                  className="hidden"
                />

                {/* Image Previews */}
                {(existingImages.length > 0 || selectedImages.length > 0) && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {existingImages.map((image) => (
                      <div key={`existing-${image.id}`} className="relative group">
                        <img
                          src={image.url}
                          alt="Existing"
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeExistingImage(image.id)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          aria-label="Remove image"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}

                    {selectedImages.map((image) => (
                      <div key={image.id} className="relative group">
                        <img
                          src={image.preview}
                          alt="Preview"
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(image.id)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                          aria-label="Remove image"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-field">
                <label htmlFor="name" className="form-label">Name *</label>
                <Controller
                  name="name"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      id="name"
                      type="text"
                      placeholder="e.g., Blue Denim Jeans"
                      className="form-input"
                    />
                  )}
                />
                {errors.name && (
                  <span className="form-error">{errors.name.message}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="brand" className="form-label">Brand</label>
                <Controller
                  name="brand"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      id="brand"
                      type="text"
                      placeholder="e.g., Levi's"
                      className="form-input"
                    />
                  )}
                />
                {errors.brand && (
                  <span className="form-error">{errors.brand.message}</span>
                )}
              </div>
            </div>

            {/* Category & Condition */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-field">
                <label htmlFor="category" className="form-label">Category *</label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <select {...field} id="category" className="form-input">
                      {categoryOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                />
                {errors.category && (
                  <span className="form-error">{errors.category.message}</span>
                )}
              </div>

              <div className="form-field">
                <label htmlFor="condition" className="form-label">Condition</label>
                <Controller
                  name="condition"
                  control={control}
                  render={({ field }) => (
                    <select {...field} id="condition" className="form-input">
                      {conditionOptions.map(option => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                />
                {errors.condition && (
                  <span className="form-error">{errors.condition.message}</span>
                )}
              </div>
            </div>

            {/* Physical Properties */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="form-field">
                <label htmlFor="fabric" className="form-label">Fabric</label>
                <Controller
                  name="fabric"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      id="fabric"
                      type="text"
                      placeholder="e.g., Cotton"
                      className="form-input"
                    />
                  )}
                />
              </div>

              <div className="form-field">
                <label htmlFor="color" className="form-label">Color</label>
                <Controller
                  name="color"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      id="color"
                      type="text"
                      placeholder="e.g., Blue"
                      className="form-input"
                    />
                  )}
                />
              </div>

              <div className="form-field">
                <label htmlFor="size" className="form-label">Size</label>
                <Controller
                  name="size"
                  control={control}
                  render={({ field }) => (
                    <input
                      {...field}
                      id="size"
                      type="text"
                      placeholder="e.g., M, 32, L"
                      className="form-input"
                    />
                  )}
                />
              </div>
            </div>

      {/* Purchase information (Purchase Date & Price) intentionally hidden.
        To re-enable, restore the original JSX here. */}

            {/* Checkboxes and Radio */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="form-field">
                <Controller
                  name="needsRepair"
                  control={control}
                  render={({ field: { onChange, value, ...field } }) => (
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        {...field}
                        type="checkbox"
                        checked={value}
                        onChange={(e) => onChange(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Needs Repair</span>
                    </label>
                  )}
                />
              </div>

              <div className="form-field">
                <Controller
                  name="favourite"
                  control={control}
                  render={({ field: { onChange, value, ...field } }) => (
                    <label className="flex items-center space-x-2 cursor-pointer">
                      <input
                        {...field}
                        type="checkbox"
                        checked={value}
                        onChange={(e) => onChange(e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm font-medium text-gray-700">Favourite</span>
                    </label>
                  )}
                />
              </div>

              <div className="form-field">
                <label className="form-label">Keep or Dispose</label>
                <Controller
                  name="keepOrDispose"
                  control={control}
                  render={({ field }) => (
                    <div className="space-y-2">
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          {...field}
                          type="radio"
                          value="keep"
                          checked={field.value === 'keep'}
                          className="border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Keep</span>
                      </label>
                      <label className="flex items-center space-x-2 cursor-pointer">
                        <input
                          {...field}
                          type="radio"
                          value="dispose"
                          checked={field.value === 'dispose'}
                          className="border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">Dispose</span>
                      </label>
                    </div>
                  )}
                />
              </div>
            </div>

            {/* Notes */}
            <div className="form-field">
              <label htmlFor="notes" className="form-label">Notes</label>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <textarea
                    {...field}
                    id="notes"
                    rows={3}
                    placeholder="Any additional notes about this item..."
                    className="form-input"
                    style={{ height: 'auto' }}
                  />
                )}
              />
              {errors.notes && (
                <span className="form-error">{errors.notes.message}</span>
              )}
            </div>

            {/* Form Actions */}
            <div className="form-actions form-actions-multiple">
              <button
                type="button"
                onClick={handleCancel}
                disabled={loading}
                className="form-button-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="form-button"
              >
                {loading ? 'Adding...' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddClothingForm;
