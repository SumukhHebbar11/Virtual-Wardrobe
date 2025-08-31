import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import { clothesAPI } from '../utils/api';
import AddClothingForm from '../components/AddClothingForm';

const EditClothingPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [item, setItem] = useState(null);

  useEffect(() => {
    let mounted = true;
    const fetchItem = async () => {
      try {
        const res = await clothesAPI.getClothing(id);
        if (mounted) setItem(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchItem();
    return () => { mounted = false };
  }, [id]);

  const updateMutation = useMutation({
    mutationFn: ({ id, formData }) => clothesAPI.updateClothingMultipart(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clothes'] });
      navigate('/wardrobe');
    }
  });

  const handleSubmit = useCallback(async (formData) => {
    await updateMutation.mutateAsync({ id, formData });
  }, [updateMutation, id]);

  if (!item) return <div className="p-6">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <AddClothingForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} loading={updateMutation.isPending} initialData={item} />
    </div>
  );
};

export default EditClothingPage;
