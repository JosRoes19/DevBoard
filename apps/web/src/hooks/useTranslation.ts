import { useLocaleStore } from '@/store/locale.store';

export function useTranslation() {
  return useLocaleStore();
}
