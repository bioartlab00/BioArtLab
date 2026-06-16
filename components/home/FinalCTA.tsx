"use client";

import Image from "next/image";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function FinalCTA() {
  return (
    <section className="py-8 md:py-20 bg-[var(--bg-base)] flex items-center justify-center px-4 md:px-8">
      <ScrollReveal className="w-full max-w-6xl">
        <div className="relative w-full rounded-[30px] md:rounded-[40px] overflow-hidden shadow-xl flex flex-col md:flex-row items-stretch justify-start aspect-[3/4] min-h-[480px] md:aspect-auto md:min-h-[600px] bg-[#EAF2ED] dark:bg-[#111A15] border border-[var(--border-subtle)]">

          {/* Background Images */}
          <div className="absolute inset-0 z-0">
            {/* Light Mode */}
            <div className="absolute inset-0 show-on-light">
              {/* Mobile (Portrait) */}
              <div className="absolute inset-0 block md:hidden">
                <Image
                  src="/icons/potrait.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 100vw"
                  className="object-cover object-bottom"
                  priority
                />
              </div>
              {/* Desktop (Landscape) */}
              <div className="absolute inset-0 hidden md:block">
                <Image
                  src="/icons/landscape.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 1152px"
                  className="object-cover object-right"
                  priority
                />
              </div>
            </div>

            {/* Dark Mode */}
            <div className="absolute inset-0 show-on-dark">
              {/* Mobile (Portrait) */}
              <div className="absolute inset-0 block md:hidden">
                <Image
                  src="/icons/potrait-dark.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 100vw"
                  className="object-cover object-bottom"
                  priority
                />
              </div>
              {/* Desktop (Landscape) */}
              <div className="absolute inset-0 hidden md:block">
                <Image
                  src="/icons/landscape-dark.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 1152px"
                  className="object-cover object-right"
                  priority
                />
              </div>
            </div>
          </div>

          {/* Content Layer */}
          <div className="relative z-10 flex flex-col items-start text-left md:w-3/4 pt-8 md:pt-16 px-8 md:px-16 w-full max-w-[280px] md:max-w-none">
            <h2 className="font-heading font-extrabold text-[1.35rem] md:text-4xl lg:text-5xl max-md:leading-6 mb-3 md:mb-4 tracking-tight uppercase">
              <span className="show-on-light text-[var(--green-900)]">
                Ready to see
                <br />
                real progress?
              </span>
              <span className="show-on-dark  text-white">
                Ready to see
                <br />
                real progress?
              </span>
            </h2>

            <p className="font-medium text-xs md:text-base mb-6 md:mb-8 max-w-[260px] md:max-w-sm">
              <span className="show-on-light text-[var(--text-secondary)]">
                One session is enough to understand if BioArtLab is the right fit. No commitment required.
              </span>
              <span className="show-on-dark text-neutral-300">
                One session is enough to understand if BioArtLab is the right fit. No commitment required.
              </span>
            </p>
            <Link
              href="/studio"
              className="bg-[#1DD260] hover:bg-[#18A94C] text-white font-bold py-3 md:py-4 px-10 md:px-12 text-sm md:text-base rounded-full w-[80%] md:w-auto shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 text-center"
            >
              Get Started
            </Link>
          </div>

        </div>
      </ScrollReveal>
    </section>
  );
}
