import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clothesAPI } from '../utils/api';
import AddClothingForm from '../components/AddClothingForm';

const AddClothingPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const createClothingMutation = useMutation({
    mutationFn: clothesAPI.createClothing,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      navigate('/wardrobe');
    },
  });

  const handleSubmit = useCallback(async (formData) => {
    await createClothingMutation.mutateAsync(formData);
  }, [createClothingMutation]);

  return (
    <div className="max-w-3xl mx-auto p-6">
      <AddClothingForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} loading={createClothingMutation.isLoading} />
    </div>
  );
};

export default AddClothingPage;
