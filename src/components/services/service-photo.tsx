"use client";

import Image from "next/image";
import { useState } from "react";
import { cx } from "@/lib/cx";

/** Fills its parent, which sets the shape. A photo that doesn't load leaves the name instead. */
export function ServicePhoto({
  src,
  name,
  sizes,
  preload,
  className,
}: {
  src: string;
  name: string;
  sizes: string;
  preload?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span
        className={cx(
          "absolute inset-0 grid place-items-center bg-neutral-bg p-4 text-center text-sm text-neutral",
          className,
        )}
      >
        {name}
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={name}
      fill
      sizes={sizes}
      preload={preload}
      onError={() => setFailed(true)}
      className={cx("object-cover", className)}
    />
  );
}
