import Image from "next/image";

// Temporary. Replace with the Home page.
export default function Page() {
  return (
    <main className="page py-24">
      <h1>
        <Image
          src="/logo/salonbook-logo.svg"
          alt="SalonBook"
          width={529}
          height={80}
          className="h-auto w-full max-w-[529px]"
          priority
        />
      </h1>
      <p className="lead mt-8">The project is set up. Pages come next.</p>
    </main>
  );
}
