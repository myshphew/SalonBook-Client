import { Check } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { cx } from "@/lib/cx";
import type { Slots } from "@/lib/appointments";

type TimeSlotsProps = {
  /** Undefined while loading, and empty when the date can't be used. */
  slots: Slots["slots"] | undefined;
  failed: boolean;
  onRetry: () => void;
  error?: string;
  inputProps: ComponentProps<"input">;
};

const gridClass = "grid grid-cols-3 gap-2 sm:grid-cols-5";

/** Radio buttons underneath, so the arrow keys move between the free slots. */
export function TimeSlots({ slots, failed, onRetry, error, inputProps }: TimeSlotsProps) {
  const isFull = slots && slots.length > 0 && slots.every((slot) => slot.status !== "free");

  return (
    <fieldset aria-describedby={error ? "timeSlot-error" : "timeSlot-hint"}>
      <legend className="mb-2 text-sm font-medium">Time slot</legend>
      {failed && !slots ? (
        <div className="flex flex-wrap items-center justify-between gap-4 border border-line px-4 py-2">
          <p>The time slots didn&apos;t load.</p>
          <Button variant="quiet" size="table" onClick={onRetry}>
            Try again
          </Button>
        </div>
      ) : !slots ? (
        <Loading label="Loading the time slots">
          <div className={gridClass}>
            {Array.from({ length: 5 }, (_, index) => (
              <Skeleton key={index} className="h-14" />
            ))}
          </div>
        </Loading>
      ) : (
        <div className={gridClass}>
          {slots.map(({ time, status }) => {
            const isFree = status === "free";
            return (
              <label
                key={time}
                className={cx(
                  "group relative grid h-14 place-content-center border text-center tabular-nums transition-colors duration-150",
                  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aubergine",
                  isFree
                    ? "cursor-pointer border-control-line font-medium hover:bg-mist has-checked:border-coral has-checked:bg-coral"
                    : "cursor-not-allowed border-line bg-mist leading-5 text-plum-grey",
                )}
              >
                <input type="radio" value={time} disabled={!isFree} className="sr-only" {...inputProps} />
                <span className={cx(!isFree && "line-through")}>{time}</span>
                {isFree ? (
                  <Check
                    size={16}
                    aria-hidden
                    className="absolute top-1.5 right-1.5 hidden group-has-checked:block"
                  />
                ) : (
                  <span className="text-sm/5">{status === "booked" ? "Booked" : "Passed"}</span>
                )}
              </label>
            );
          })}
        </div>
      )}
      {error ? (
        <FieldError id="timeSlot-error">{error}</FieldError>
      ) : (
        <p id="timeSlot-hint" className="mt-2 text-sm text-plum-grey">
          {isFull ? "No time slots are left on this date. Choose another one." : "Start times, on the salon's clock."}
        </p>
      )}
    </fieldset>
  );
}
