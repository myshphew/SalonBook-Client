import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/components/ui/toast";
import type { Appointment } from "@/lib/appointments";

/** Changes an appointment, says how it went, and refreshes every list that shows it. */
export function useAppointmentAction(
  action: (appointment: Appointment) => Promise<Appointment>,
  done: string,
  onSettled?: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: action,
    onSuccess: () => notify.success(done),
    onError: (error) => notify.error(error),
    onSettled: async () => {
      // After a refusal too, because the list on screen was out of date.
      await queryClient.invalidateQueries({ queryKey: ["appointments"] });
      onSettled?.();
    },
  });
}
