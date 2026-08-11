"use client";

import Image from "next/image";
import Link from "next/link";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

export function FinalCTA() {
  return (
    <section className="py-8 md:py-20 bg-[var(--bg-base)] flex items-center justify-center px-4 md:px-8">
      <ScrollReveal className="w-full max-w-6xl">
        <div className="relative w-full rounded-[30px] md:rounded-[40px] overflow-hidden flex flex-col md:flex-row items-stretch justify-start aspect-[3/4] min-h-[480px] md:aspect-auto md:min-h-[600px] bg-[var(--bg-panel)] border border-[var(--border-muted)] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] transition-all duration-700 hover:shadow-[0_20px_80px_-15px_rgba(82,183,136,0.15)] hover:border-[var(--green-800)]">

          {/* Background Images */}
          <div className="absolute inset-0 z-0 overflow-hidden" data-scroll data-scroll-speed="-0.15">
            {/* Light Mode */}
            <div className="absolute inset-[-10%] show-on-light scale-110">
              {/* Mobile (Portrait) */}
              <div className="absolute inset-0 block md:hidden">
                <Image
                  src="/icons/potrait.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 100vw"
                  className="object-cover object-bottom"
                  priority
                  unoptimized={true}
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
                  unoptimized={true}
                />
              </div>
            </div>

            {/* Dark Mode */}
            <div className="absolute inset-[-10%] show-on-dark scale-110">
              {/* Mobile (Portrait) */}
              <div className="absolute inset-0 block md:hidden">
                <Image
                  src="/icons/potrait-dark.png"
                  alt="Background"
                  fill
                  sizes="(max-width: 768px) 100vw, 100vw"
                  className="object-cover object-bottom"
                  priority
                  unoptimized={true}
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
                  unoptimized={true}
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
              href="/dashboard"
              className="group flex items-center justify-center gap-2 md:gap-3 py-2.5 md:py-3 px-6 md:px-8 bg-[var(--green-600)] border-[4px] md:border-[5px] border-[var(--green-200)] hover:bg-[var(--green-800)] hover:border-[var(--green-400)] active:border-[3px] md:active:border-[4px] text-white rounded-full transition-all duration-300 w-auto shadow-lg hover:shadow-xl self-start"
            >
              <span className="text-base md:text-xl font-bold tracking-wide">
                Get Started
              </span>
              <span className="pt-0.5 flex items-center justify-center">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="40"
                  height="24"
                  viewBox="0 0 38 15"
                  fill="none"
                  className="w-8 h-5 md:w-[40px] md:h-[24px] group-hover:animate-jello-vertical"
                >
                  <path fill="white" d="M10 7.519l-.939-.344h0l.939.344zm14.386-1.205l-.981-.192.981.192zm1.276 5.509l.537.843.148-.094.107-.139-.792-.611zm4.819-4.304l-.385-.923h0l.385.923zm7.227.707a1 1 0 0 0 0-1.414L31.343.448a1 1 0 0 0-1.414 0 1 1 0 0 0 0 1.414l5.657 5.657-5.657 5.657a1 1 0 0 0 1.414 1.414l6.364-6.364zM1 7.519l.554.833.029-.019.094-.061.361-.23 1.277-.77c1.054-.609 2.397-1.32 3.629-1.787.617-.234 1.17-.392 1.623-.455.477-.066.707-.008.788.034.025.013.031.021.039.034a.56.56 0 0 1 .058.235c.029.327-.047.906-.39 1.842l1.878.689c.383-1.044.571-1.949.505-2.705-.072-.815-.45-1.493-1.16-1.865-.627-.329-1.358-.332-1.993-.244-.659.092-1.367.305-2.056.566-1.381.523-2.833 1.297-3.921 1.925l-1.341.808-.385.245-.104.068-.028.018c-.011.007-.011.007.543.84zm8.061-.344c-.198.54-.328 1.038-.36 1.484-.032.441.024.94.325 1.364.319.45.786.64 1.21.697.403.054.824-.001 1.21-.09.775-.179 1.694-.566 2.633-1.014l3.023-1.554c2.115-1.122 4.107-2.168 5.476-2.524.329-.086.573-.117.742-.115s.195.038.161.014c-.15-.105.085-.139-.076.685l1.963.384c.192-.98.152-2.083-.74-2.707-.405-.283-.868-.37-1.28-.376s-.849.069-1.274.179c-1.65.43-3.888 1.621-5.909 2.693l-2.948 1.517c-.92.439-1.673.743-2.221.87-.276.064-.429.065-.492.057-.043-.006.066.003.155.127.07.099.024.131.038-.063.014-.187.078-.49.243-.94l-1.878-.689zm14.343-1.053c-.361 1.844-.474 3.185-.413 4.161.059.95.294 1.72.811 2.215.567.544 1.242.546 1.664.459a2.34 2.34 0 0 0 .502-.167l.15-.076.049-.028.018-.011c.013-.008.013-.008-.524-.852l-.536-.844.019-.012c-.038.018-.064.027-.084.032-.037.008.053-.013.125.056.021.02-.151-.135-.198-.895-.046-.734.034-1.887.38-3.652l-1.963-.384zm2.257 5.701l.791.611.024-.031.08-.101.311-.377 1.093-1.213c.922-.954 2.005-1.894 2.904-2.27l-.771-1.846c-1.31.547-2.637 1.758-3.572 2.725l-1.184 1.314-.341.414-.093.117-.025.032c-.01.013-.01.013.781.624zm5.204-3.381c.989-.413 1.791-.42 2.697-.307.871.108 2.083.385 3.437.385v-2c-1.197 0-2.041-.226-3.19-.369-1.114-.139-2.297-.146-3.715.447l.771 1.846z"></path>
                </svg>
              </span>
            </Link>
          </div>

        </div>
      </ScrollReveal>
    </section>
  );
}
