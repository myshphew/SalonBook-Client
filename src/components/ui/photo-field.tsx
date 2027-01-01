"use client";

import { ImageUp, X } from "lucide-react";
import { useEffect, useId, useState, type ReactNode } from "react";
import { PHOTO_TYPES, photoProblem } from "@/lib/uploads";
import { Button } from "./button";
import { FieldError } from "./field";

/** Chooses a photo and shows it straight away. The form uploads it when it's sent. */
export function PhotoField({
  label,
  file,
  onChange,
  current,
  onRemoveCurrent,
  hint = "JPG, PNG or WebP, up to 4 MB.",
  error,
  previewClassName = "size-20",
}: {
  label: string;
  file: File | undefined;
  onChange: (file: File | undefined) => void;
  /** Shown until a new photo is chosen. */
  current?: ReactNode;
  /** Adds a Remove button for the photo that's already saved. */
  onRemoveCurrent?: () => void;
  hint?: ReactNode;
  error?: string;
  previewClassName?: string;
}) {
  const id = useId();
  const [problem, setProblem] = useState<string>();
  const [preview, setPreview] = useState<string>();

  // Free the preview when the photo changes or the page closes.
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  function choose(next: File | undefined) {
    const issue = next && photoProblem(next);
    setProblem(issue);
    if (issue) return;
    setPreview(next && URL.createObjectURL(next));
    onChange(next);
  }

  const message = problem ?? error;

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium">
        {label}
      </label>
      <div className="flex items-center gap-4">
        {file && preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Your chosen photo" className={`${previewClassName} shrink-0 object-cover`} />
        ) : (
          current
        )}
        <div className="relative flex flex-wrap gap-3">
          <label
            htmlFor={id}
            className="inline-flex h-12 items-center gap-2 border border-aubergine px-5 font-semibold text-aubergine transition-colors duration-150 hover:bg-mist has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-aubergine"
          >
            <ImageUp size={20} aria-hidden />
            {file ? "Change photo" : "Choose photo"}
            <input
              id={id}
              type="file"
              accept={PHOTO_TYPES.join(",")}
              aria-invalid={message ? true : undefined}
              aria-describedby={`${id}-${message ? "error" : "hint"}`}
              className="sr-only"
              onChange={(event) => {
                choose(event.target.files?.[0]);
                // Lets the same file be chosen again after it was removed.
                event.target.value = "";
              }}
            />
          </label>
          {(file || onRemoveCurrent) && (
            <Button variant="quiet" onClick={() => (file ? choose(undefined) : onRemoveCurrent?.())}>
              <X size={20} aria-hidden />
              Remove
            </Button>
          )}
        </div>
      </div>
      {!message && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-plum-grey">
          {hint}
        </p>
      )}
      <FieldError id={`${id}-error`}>{message}</FieldError>
    </div>
  );
}
