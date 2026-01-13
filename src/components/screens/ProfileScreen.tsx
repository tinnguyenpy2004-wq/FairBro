import React from 'react';
import ProfileTemplate from '../templates/ProfileTemplate';
import { useProfile } from '@/viewmodels/useProfile';

export default function ProfileScreen() {
  const props = useProfile();
  return <ProfileTemplate {...props} />;
}
