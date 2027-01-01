import Image from "next/image";
import { FeaturedServices } from "@/components/home/featured-services";
import { ServiceCategories } from "@/components/home/service-categories";
import { ServicesByDuration } from "@/components/home/services-by-duration";
import { ButtonLink } from "@/components/ui/button";

export default function HomePage() {
  return (
    <>
      <section className="cut relative flex min-h-[32rem] items-center overflow-hidden bg-aubergine lg:min-h-[44rem]">
        <Image
          src="/photos/home.jpg"
          alt=""
          fill
          sizes="100vw"
          preload
          fetchPriority="high"
          className="object-cover object-[70%_center]"
        />
        {/* At least 65%, so white text stays readable on any photo. */}
        <div className="absolute inset-0 bg-aubergine/70" />
        <div className="page relative py-18 text-white lg:py-24">
          <h1 className="display max-w-3xl">
            <span className="block">Book an hour. </span>
            Feel confident all week.
          </h1>
          <p className="lead mt-6 max-w-xl">
            Choose a salon service, see its price and duration, and request a time that fits your
            day. You pay once the salon confirms.
          </p>
          <ButtonLink href="/services" variant="inverse" className="mt-10">
            Explore salon services
          </ButtonLink>
        </div>
      </section>
      <FeaturedServices />
      <ServiceCategories />
      <ServicesByDuration />
    </>
  );
}
