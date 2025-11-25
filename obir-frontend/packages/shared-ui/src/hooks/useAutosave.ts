/**
 * useAutosave Hook
 * Purpose: Automatically save form data at intervals
 */
import { useEffect, useRef } from 'react';
import { useDebounce } from './useDebounce';

export interface UseAutosaveOptions<T> {
  data: T;
  onSave: (data: T) => void | Promise<void>;
  interval?: number;
  enabled?: boolean;
}

export function useAutosave<T>({
  data,
  onSave,
  interval = 30000, // 30 seconds default
  enabled = true,
}: UseAutosaveOptions<T>) {
  const debouncedData = useDebounce(data, interval);
  const isFirstRender = useRef(true);
  const lastSavedData = useRef<T>(data);

  useEffect(() => {
    // Skip first render to avoid saving initial/empty state
    if (isFirstRender.current) {
      isFirstRender.current = false;
      lastSavedData.current = data;
      return;
    }

    // Only save if enabled and data has changed
    if (enabled && JSON.stringify(debouncedData) !== JSON.stringify(lastSavedData.current)) {
      onSave(debouncedData);
      lastSavedData.current = debouncedData;
    }
  }, [debouncedData, enabled, onSave]);

  // Manual save function
  const saveNow = () => {
    if (enabled) {
      onSave(data);
      lastSavedData.current = data;
    }
  };

  return { saveNow };
}
