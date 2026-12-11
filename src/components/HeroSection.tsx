import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ArrowLeft, ArrowRight, ArrowUpRight} from 'lucide-react';
import {Project, StudioInfo} from '../types/portfolio';
import {EditableText} from './EditableText';
import {EditableMedia} from './EditableMedia';

interface HeroSectionProps {
  studio: StudioInfo;
  featuredProjects: Project[];
  editMode: boolean;
  onUpdateStudio: (patch: Partial<StudioInfo>) => void;
  onUpdateMetric: (
    metricId: string,
    field: 'value' | 'label',
    next: string
  ) => void;
  onUpdateProjectImage: (projectId: string, newSrc: string) => void;
  onOpenProject: (projectId: string) => void;
}

export function HeroSection({
  studio,
  featuredProjects,
  editMode,
  onUpdateStudio,
  onUpdateMetric,
  onUpdateProjectImage,
  onOpenProject,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeProjects = featuredProjects.length > 0 ? featuredProjects : [];
  const boundedIndex =
    safeProjects.length > 0 ? activeIndex % safeProjects.length : 0;
  const activeProject = safeProjects[boundedIndex];

  useEffect(() => {
    if (editMode || safeProjects.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeProjects.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [editMode, safeProjects.length]);

  const stepPrev = () => {
    if (safeProjects.length === 0) return;
    setActiveIndex(
      (prev) => (prev - 1 + safeProjects.length) % safeProjects.length
    );
  };

  const stepNext = () => {
    if (safeProjects.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % safeProjects.length);
  };

  return (
    <section
      id="top"
      className="border-b border-[#D6D6D2] bg-white dark:border-[#27272A] dark:bg-[#09090B]"
    >
      <div className="mx-auto max-w-[1440px] px-6 pt-10 pb-12 lg:px-12 lg:pt-14 lg:pb-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
          {/* Left Manifesto Column */}
          <div className="flex flex-col justify-between gap-10 lg:col-span-5 lg:py-2">
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <EditableText
                  as="span"
                  value={studio.heroSubline}
                  onChange={(next) => onUpdateStudio({heroSubline: next})}
                  editMode={editMode}
                  className="font-semibold text-[#D9232E]"
                />
                <span aria-hidden="true">·</span>
                <span>{studio.location}</span>
              </div>

              <EditableText
                as="h1"
                value={studio.heroHeadline}
                onChange={(next) => onUpdateStudio({heroHeadline: next})}
                editMode={editMode}
                multiline
                ariaLabel="Hero headline"
                className="font-display text-[clamp(2.25rem,3.6vw,3.5rem)] leading-[1.06] font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]"
              />

              <EditableText
                as="p"
                value={studio.heroLead}
                onChange={(next) => onUpdateStudio({heroLead: next})}
                editMode={editMode}
                multiline
                ariaLabel="Hero lead text"
                className="max-w-xl text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
              />

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <a
                  href="#projects"
                  className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-3 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
                >
                  <span>Explore Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#services"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0A0A0A] transition-colors duration-150 hover:text-[#D9232E] dark:text-[#F4F4F5] dark:hover:text-[#D9232E] whitespace-nowrap shrink-0"
                >
                  <span>Services & Pricing</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>

            {safeProjects.length > 1 && (
              <div className="flex items-center justify-between border-t border-[#D6D6D2] pt-5 dark:border-[#27272A]">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#0A0A0A] tabular-nums dark:text-[#F4F4F5]">
                    {String(boundedIndex + 1).padStart(2, '0')} /{' '}
                    {String(safeProjects.length).padStart(2, '0')}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {safeProjects.map((proj, idx) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show featured project ${proj.title}`}
                        className={`h-1.5 rounded-full transition-all duration-200 ${
                          idx === boundedIndex
                            ? 'w-7 bg-[#D9232E]'
                            : 'w-2 bg-[#C8C8C4] hover:bg-[#71717A] dark:bg-[#3F3F46] dark:hover:bg-[#A1A1AA]'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={stepPrev}
                    aria-label="Previous featured project"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6D6D2] bg-[#EFEFED]/60 text-[#0A0A0A] transition-colors duration-150 hover:border-[#0A0A0A] hover:bg-[#EFEFED] dark:border-[#27272A] dark:bg-transparent dark:text-[#F4F4F5] dark:hover:border-white dark:hover:bg-[#18181B]"
                  >
                    <ArrowLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={stepNext}
                    aria-label="Next featured project"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D6D6D2] bg-[#EFEFED]/60 text-[#0A0A0A] transition-colors duration-150 hover:border-[#0A0A0A] hover:bg-[#EFEFED] dark:border-[#27272A] dark:bg-transparent dark:text-[#F4F4F5] dark:hover:border-white dark:hover:bg-[#18181B]"
                  >
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Full-Height Featured Real Project Frame */}
          <div className="lg:col-span-7">
            {activeProject && (
              <div
                onClick={() => {
                  if (!editMode) onOpenProject(activeProject.id);
                }}
                className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#111111] lg:aspect-auto lg:h-full lg:min-h-[480px] cursor-pointer"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProject.id}
                    initial={{opacity: 0.25, scale: 1.02}}
                    animate={{opacity: 1, scale: 1}}
                    exit={{opacity: 0.25, scale: 0.99}}
                    transition={{duration: 0.35, ease: [0.16, 1, 0.3, 1]}}
                    className="h-full w-full"
                  >
                    <EditableMedia
                      src={activeProject.coverImage}
                      alt={activeProject.title}
                      title={activeProject.title}
                      subtitle={activeProject.discipline}
                      artworkPreset={activeProject.artworkPreset}
                      colorFamily={activeProject.colorFamily}
                      editMode={editMode}
                      onImageChange={(newSrc) =>
                        onUpdateProjectImage(activeProject.id, newSrc)
                      }
                      className="h-full w-full"
                      imgClassName="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </motion.div>
                </AnimatePresence>

                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-6 pt-24 text-white lg:p-8">
                  <div className="flex items-end justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-white/80">
                        <span>{activeProject.discipline}</span>
                        <span aria-hidden="true">·</span>
                        <span>{activeProject.sector}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {activeProject.year}
                        </span>
                      </div>
                      <h2 className="font-display text-2xl font-semibold tracking-tight text-white lg:text-3xl">
                        {activeProject.title}
                      </h2>
                    </div>
                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:bg-[#D9232E]">
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full-Width 4-Column Practice Highlights Strip */}
        <div className="mt-12 grid grid-cols-2 gap-6 border-t border-[#D6D6D2] pt-8 dark:border-[#27272A] md:grid-cols-4">
          {studio.metrics.map((metric) => (
            <div key={metric.id} className="space-y-1">
              <EditableText
                as="div"
                value={metric.value}
                onChange={(next) => onUpdateMetric(metric.id, 'value', next)}
                editMode={editMode}
                ariaLabel={`Metric value ${metric.label}`}
                className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] tabular-nums dark:text-[#F4F4F5] lg:text-4xl"
              />
              <EditableText
                as="p"
                value={metric.label}
                onChange={(next) => onUpdateMetric(metric.id, 'label', next)}
                editMode={editMode}
                ariaLabel={`Metric label ${metric.label}`}
                className="text-xs text-[#52525B] dark:text-[#A1A1AA] lg:text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Editorial Marquee Divider */}
      <div className="overflow-hidden border-t border-[#0A0A0A] bg-[#0A0A0A] py-3.5 dark:border-[#27272A] dark:bg-[#121215]">
        <div className="raund-marquee-track text-xs font-medium tracking-wide text-white/85 dark:text-[#A1A1AA]">
          <span className="px-6">{studio.marqueeItems}</span>
          <span aria-hidden="true" className="px-6">
            {studio.marqueeItems}
          </span>
          <span aria-hidden="true" className="px-6">
            {studio.marqueeItems}
          </span>
          <span aria-hidden="true" className="px-6">
            {studio.marqueeItems}
          </span>
        </div>
      </div>
    </section>
  );
}
