"use client";

import { Search } from "lucide-react";
import { useRef, useState } from "react";
import { setFilter } from "@/lib/address";
import { Field, Input } from "./field";

/** Searches shortly after the last letter, and follows the address when it changes elsewhere. */
export function SearchBox({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Back, Forward and "Clear filters" change the address, so the box follows.
  if (value !== previous) {
    setPrevious(value);
    if (value !== sent) {
      setText(value);
      setSent(value);
    }
  }

  function send(next: string) {
    clearTimeout(timer.current);
    setSent(next.trim());
    setFilter({ search: next.trim() }, { replace: true });
  }

  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        send(text);
      }}
    >
      <Field id="search" label={label}>
        <div className="relative">
          <Search
            size={20}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-plum-grey"
          />
          <Input
            id="search"
            type="search"
            value={text}
            maxLength={80}
            autoComplete="off"
            className="pl-12 [&::-webkit-search-cancel-button]:appearance-none"
            onChange={(event) => {
              const next = event.target.value;
              setText(next);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => send(next), 300);
            }}
          />
        </div>
      </Field>
    </form>
  );
}
