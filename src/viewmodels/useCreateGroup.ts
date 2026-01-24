import { useState } from 'react';
import { CreateGroupPayload, GroupType } from '@/domain/models/Group';
import { useGroupStore } from '@/services/store/group.store';

export function useCreateGroupViewModel() {
  const { createGroup } = useGroupStore();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: '',
    description: '',
    group_type: 'trip' as GroupType,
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

    const payload: CreateGroupPayload = {
      ...form,
      temp_members: members.filter((m) => m.trim() !== ''),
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
    members,
    setMembers,
    loading,
    addMember,
    submit,
  };
}
