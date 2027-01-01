"use client";

import { useState } from "react";
import { cx } from "@/lib/cx";

/** A square profile photo, or the person's initials if there's no photo or it won't load. */
export function Avatar({
  name,
  image,
  className = "size-10",
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  const [failed, setFailed] = useState<string>();

  if (image && image !== failed) {
    return (
      // A pasted address can come from any site, so next/image can't be used here.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={image}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setFailed(image)}
        className={cx("shrink-0 object-cover", className)}
      />
    );
  }

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .filter((_, index, all) => index === 0 || index === all.length - 1)
    .join("")
    .toUpperCase();

  return (
    <span
      aria-hidden
      className={cx(
        "grid shrink-0 place-items-center bg-neutral-bg text-sm font-medium text-neutral",
        className,
      )}
    >
      {initials}
    </span>
  );
}
