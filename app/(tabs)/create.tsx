import { router } from 'expo-router';
import { useEffect } from 'react';

export default function CreateTab() {
  useEffect(() => {
    router.replace('/create');
  }, []);
  return null;
}
