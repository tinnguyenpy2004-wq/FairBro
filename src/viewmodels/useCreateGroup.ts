import { useState } from 'react';
import { CreateGroupPayload } from '@/domain/models/Group';
import { useGroupStore } from '@/services/store/group.store';
import { getCategoriesApi } from '@/services/api/category';
import { useEffect } from 'react';

export function useCreateGroupViewModel() {
  const { createGroup } = useGroupStore();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await getCategoriesApi({ scope: 'GROUP', page: 1, limit: 100 });
      setCategories(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch categories', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [form, setForm] = useState({
    name: '',
    description: '',
    selectedCategoryId: null as string | null,
    customType: '',
    currency: 'VND',
  });

  const [members, setMembers] = useState<string[]>(['']);

  const addMember = () => {
    setMembers((prev) => [...prev, '']);
  };

  const submit = async () => {
    if (!form.name.trim()) {
      throw new Error('GROUP_NAME_REQUIRED');
    }

    if (!form.selectedCategoryId && !form.customType.trim()) {
       throw new Error('CATEGORY_REQUIRED'); // Or handle UI validation
    }

    const payload: CreateGroupPayload = {
      name: form.name,
      description: form.description,
      currency: form.currency,
      temp_members: members.filter((m) => m.trim() !== ''),
      ...(form.selectedCategoryId === 'OTHER' 
          ? { custom_group_type: form.customType } 
          : { category_id: form.selectedCategoryId! })
    };

    try {
      setLoading(true);
      await createGroup(payload);
    } finally {
      setLoading(false);
    }
  };

  return {
    form,
    setForm,
    categories,
    loadingCategories,
    members,
    setMembers,
    loading,
    addMember,
    submit,
  };
}
