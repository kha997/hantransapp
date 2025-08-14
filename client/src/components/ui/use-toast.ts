import { useToast as useToastHook } from "@/hooks/useToast";

// Re-export the toast functionality from hooks for compatibility
export const useToast = useToastHook;

// Export toast function for direct usage
export const toast = (props: Parameters<typeof useToastHook>[0]['toast']) => {
  const { toast } = useToastHook();
  return toast(props);
};