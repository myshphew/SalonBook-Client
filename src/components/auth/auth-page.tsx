import Image from "next/image";
import type { ReactNode } from "react";

/** The form on the left and one salon photo on the right. Form only on phones. */
export function AuthPage({
  title,
  intro,
  photo,
  children,
}: {
  title: string;
  intro: string;
  photo: string;
  children: ReactNode;
}) {
  return (
    <div className="lg:grid lg:grid-cols-2">
      {/* On wide screens the form starts where the logo does. */}
      <div className="page max-w-none py-12 sm:py-18 lg:pr-16 lg:pl-[max(var(--page-margin),calc((100vw-75rem)/2))]">
        <div className="mx-auto w-full max-w-md lg:mx-0">
          <h1>{title}</h1>
          <p className="mt-3 text-plum-grey">{intro}</p>
          {children}
        </div>
      </div>
      <div className="relative hidden lg:block">
        <Image src={photo} alt="" fill sizes="50vw" className="object-cover" priority />
      </div>
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-6 flex items-center gap-4 text-sm text-plum-grey">
      <span className="h-px grow bg-line" />
      or
      <span className="h-px grow bg-line" />
    </div>
  );
}
