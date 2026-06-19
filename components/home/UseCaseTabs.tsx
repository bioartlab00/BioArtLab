"use client";

import { useState } from "react";
import Image from "next/image";
import { FileText, Presentation, BookOpen } from "lucide-react";

const USE_CASES = [
  {
    id: "lab-reports",
    title: "For Lab Reports",
    description: "Export high-resolution, perfectly labeled figure diagrams that make your practical reports stand out and score higher.",
    icon: FileText,
    image: "/showcase/cell-diagram-white.png",
  },
  {
    id: "study-notes",
    title: "For Study Notes",
    description: "Embed interactive diagrams directly into your digital notes for better retention, revision, and active recall.",
    icon: BookOpen,
    image: "/showcase/notion-notes-white.png",
  },
  {
    id: "presentations",
    title: "For Presentations",
    description: "Create stunning, transparent-background SVGs that look incredibly professional on any PowerPoint or Keynote slide.",
    icon: Presentation,
    image: "/showcase/presentation-slide-white.png",
  }
];

export function UseCaseTabs() {
  const [activeTab, setActiveTab] = useState(USE_CASES[0].id);

  return (
    <section className="py-10 md:py-16 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] overflow-hidden">
      <div className="container-base max-w-5xl mx-auto px-6">
        
        {/* Header */}
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--green-600)] mb-3">
            Built For Your Workflow
          </p>
          <h2 className="text-3xl md:text-5xl font-serif max-w-2xl mx-auto text-[var(--green-900)] leading-tight">
            Stop wrestling with generic design tools. Build figures <span className="text-[var(--green-600)] italic">made for biology</span>.
          </h2>
        </div>

        {/* Responsive Accordion Container */}
        <div className="flex flex-col lg:flex-row lg:h-[400px] w-full gap-4">
          {USE_CASES.map((useCase) => {
            const isActive = activeTab === useCase.id;
            const Icon = useCase.icon;

            return (
              <div
                key={useCase.id}
                onMouseEnter={() => setActiveTab(useCase.id)}
                onClick={() => setActiveTab(useCase.id)}
                className={`relative rounded-[24px] border bg-[var(--bg-surface)] overflow-hidden transition-all duration-700 ease-[var(--ease-bounce)] cursor-pointer group ${
                  isActive 
                    ? "h-[400px] lg:h-full lg:flex-[6] border-[var(--green-600)] shadow-[0_10px_40px_-10px_rgba(82,183,136,0.2)]" 
                    : "h-[64px] lg:h-full lg:flex-1 lg:hover:flex-[1.2] border-[var(--border-muted)] hover:border-[var(--green-800)] shadow-lg"
                }`}
              >
                {/* 
                  STATE 1: COLLAPSED 
                  Visible when inactive.
                */}
                <div 
                  className={`absolute inset-0 flex flex-row lg:flex-col items-center justify-start lg:justify-center px-5 lg:px-0 transition-opacity duration-500 delay-100 ${
                    isActive ? "opacity-0 pointer-events-none" : "opacity-100"
                  }`}
                >
                  <div className="lg:absolute lg:top-8 lg:left-1/2 lg:-translate-x-1/2 mr-4 lg:mr-0">
                    <Icon className="w-5 h-5 lg:w-6 lg:h-6 text-[var(--green-600)] opacity-70" />
                  </div>
                  <div className="lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:pt-12">
                    <span className="lg:transform lg:-rotate-90 whitespace-nowrap text-sm font-bold text-[var(--text-muted)] tracking-widest uppercase">
                      {useCase.title}
                    </span>
                  </div>
                </div>

                {/* 
                  STATE 2: EXPANDED 
                  Visible when active. 
                */}
                <div 
                  className={`absolute inset-0 p-5 lg:p-6 flex flex-col lg:flex-row gap-5 lg:gap-6 transition-opacity duration-500 delay-200 ${
                    isActive ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`}
                >
                  {/* Text content */}
                  <div className="flex flex-col justify-center lg:min-w-[240px] lg:max-w-[280px] shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-[var(--green-100)] text-[var(--green-800)] flex items-center justify-center mb-3 lg:mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-serif text-xl lg:text-2xl font-bold text-[var(--green-900)] mb-2 whitespace-normal">
                      {useCase.title}
                    </h3>
                    <p className="text-[var(--text-primary)] text-xs lg:text-sm leading-relaxed whitespace-normal hidden sm:block">
                      {useCase.description}
                    </p>
                  </div>

                  {/* Browser mockup */}
                  <div className="flex-1 w-full h-full flex items-center justify-center relative min-w-0">
                    <div className="w-full h-full max-h-[400px] bg-white dark:bg-[#202124] rounded-xl flex flex-col overflow-hidden shadow-2xl border border-[var(--border-subtle)]">
                      
                      {/* Browser Header */}
                      <div className="bg-[#E5E5E5] dark:bg-[#202124] h-8 md:h-10 flex items-end px-3 gap-2 pt-2 shrink-0">
                        <div className="bg-white dark:bg-[#323639] h-7 md:h-8 px-3 rounded-t-lg flex items-center gap-2 relative min-w-[120px] border-b-0">
                          <div className="w-2.5 h-2.5 rounded-full bg-[var(--green-600)]"></div>
                          <span className="text-[10px] md:text-xs font-medium text-neutral-700 dark:text-neutral-200">BioArtLab</span>
                          <span className="ml-auto text-[10px] md:text-xs text-neutral-400">✕</span>
                        </div>
                        <div className="ml-auto hidden md:flex items-center gap-1.5 pb-2">
                          <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600"></div>
                          <div className="w-2.5 h-2.5 rounded-full bg-neutral-300 dark:bg-neutral-600"></div>
                        </div>
                      </div>

                      {/* Browser Address Bar */}
                      <div className="bg-white dark:bg-[#323639] h-10 flex items-center px-3 gap-3 border-b border-[var(--border-subtle)] shrink-0 hidden md:flex">
                        <div className="flex gap-3 text-neutral-400 text-sm">
                          <span>←</span>
                          <span>→</span>
                          <span>↻</span>
                        </div>
                        <div className="flex-1 bg-neutral-100 dark:bg-[#202124] rounded-full h-7 px-3 flex items-center">
                          <span className="text-xs text-neutral-500 truncate">
                            bioartlab.com/{useCase.id}
                          </span>
                        </div>
                      </div>

                      {/* Browser Viewport - Forced to white so images blend seamlessly */}
                      <div className="flex-1 relative bg-white w-full h-full">
                        <Image
                          src={useCase.image}
                          alt={useCase.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-contain p-2 md:p-4"
                          priority
                        />
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}