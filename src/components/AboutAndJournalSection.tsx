import React, {useState} from 'react';
import {FlipHorizontal2} from 'lucide-react';
import {DesignPillar, StudioInfo} from '../types/portfolio';
import {EditableMedia} from './EditableMedia';
import {EditableText} from './EditableText';

interface AboutAndJournalSectionProps {
  studio: StudioInfo;
  editMode: boolean;
  onUpdateStudio: (patch: Partial<StudioInfo>) => void;
  onUpdatePillar: (pillarId: string, patch: Partial<DesignPillar>) => void;
}

export function AboutAndJournalSection({
  studio,
  editMode,
  onUpdateStudio,
  onUpdatePillar,
}: AboutAndJournalSectionProps) {
  const [mirrored, setMirrored] = useState(false);

  return (
    <section
      id="about"
      className="border-b border-[#D2D2CC] bg-white py-16 dark:border-[#27272A] dark:bg-[#121215] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        {/* Interactive Reverse-'R' Mark + Brand Philosophy Split */}
        <div className="grid grid-cols-1 items-stretch gap-10 border-b border-[#D2D2CC] pb-16 dark:border-[#27272A] lg:grid-cols-12">
          {/* Left Interactive Mark Showcase */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#D2D2CC] bg-[#EFEFEC] p-8 shadow-[0_6px_20px_-8px_rgba(10,10,10,0.06)] dark:border-[#27272A] dark:bg-[#18181B] dark:shadow-none lg:col-span-5">
            <div className="flex items-center justify-between text-xs text-[#71717A] dark:text-[#A1A1AA]">
              <span>The RAUND Mark</span>
              <span className="font-mono">
                {mirrored ? 'Mirrored View (R Revealed)' : 'Original Mark'}
              </span>
            </div>

            <div className="my-8 flex flex-col items-center justify-center py-6">
              <div
                className="relative h-48 w-48 transition-transform duration-500 ease-out sm:h-56 sm:w-56"
                style={{
                  transform: mirrored
                    ? 'perspective(800px) rotateY(180deg)'
                    : 'perspective(800px) rotateY(0deg)',
                }}
              >
                <EditableMedia
                  src={studio.logoMarkUrl}
                  alt="RAUND circular reverse-R mark"
                  title="RAUND"
                  editMode={editMode}
                  onImageChange={(newSrc) =>
                    onUpdateStudio({logoMarkUrl: newSrc})
                  }
                  className="h-full w-full bg-transparent"
                  imgClassName="object-contain p-2 dark:invert"
                  compactControls
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#D6D6D2] pt-5 dark:border-[#27272A]">
              <p className="max-w-xs text-xs leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                A reverse ‘R’ inside a circle—flip it in the mirror to reveal
                the perspective hidden inside the mark.
              </p>
              <button
                type="button"
                onClick={() => setMirrored((prev) => !prev)}
                className={`inline-flex items-center gap-2 rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  mirrored
                    ? 'bg-[#D9232E] text-white hover:bg-[#B91C25]'
                    : 'bg-[#0A0A0A] text-white hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white'
                }`}
              >
                <FlipHorizontal2 className="h-3.5 w-3.5" />
                <span>{mirrored ? 'Reset Mark' : 'View in Mirror'}</span>
              </button>
            </div>
          </div>

          {/* Right Story & Philosophy */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7 lg:pl-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>About {studio.brandName}</span>
                <span aria-hidden="true">·</span>
                <span>Origin & Philosophy</span>
              </div>

              <EditableText
                as="h2"
                value={studio.aboutHeadline}
                onChange={(next) => onUpdateStudio({aboutHeadline: next})}
                editMode={editMode}
                multiline
                className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-4xl"
              />

              <div className="space-y-4 pt-2 text-base leading-relaxed text-[#3F3F46] dark:text-[#D4D4D8]">
                <EditableText
                  as="p"
                  value={studio.aboutParagraphOne}
                  onChange={(next) => onUpdateStudio({aboutParagraphOne: next})}
                  editMode={editMode}
                  multiline
                />
                <EditableText
                  as="p"
                  value={studio.aboutParagraphTwo}
                  onChange={(next) => onUpdateStudio({aboutParagraphTwo: next})}
                  editMode={editMode}
                  multiline
                />
                <EditableText
                  as="p"
                  value={studio.aboutParagraphThree}
                  onChange={(next) =>
                    onUpdateStudio({aboutParagraphThree: next})
                  }
                  editMode={editMode}
                  multiline
                />
              </div>
            </div>

            {/* Founder Lockup */}
            <div className="flex flex-col gap-6 border-t border-[#D6D6D2] pt-8 dark:border-[#27272A] sm:flex-row sm:items-center">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[#D6D6D2] bg-white dark:border-[#27272A]">
                <EditableMedia
                  src={studio.founderPhotoUrl}
                  alt={studio.founderName}
                  title={studio.founderName}
                  editMode={editMode}
                  onImageChange={(newSrc) =>
                    onUpdateStudio({founderPhotoUrl: newSrc})
                  }
                  className="h-full w-full"
                  imgClassName="object-cover object-[50%_20%]"
                  compactControls
                />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#71717A] dark:text-[#A1A1AA]">
                  <span>Founded & Led By</span>
                  <span aria-hidden="true">·</span>
                  <span>{studio.location}</span>
                </div>
                <EditableText
                  as="h3"
                  value={studio.founderName}
                  onChange={(next) => onUpdateStudio({founderName: next})}
                  editMode={editMode}
                  className="font-display text-2xl font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]"
                />
                <EditableText
                  as="p"
                  value={studio.founderRole}
                  onChange={(next) => onUpdateStudio({founderRole: next})}
                  editMode={editMode}
                  className="text-sm text-[#52525B] dark:text-[#A1A1AA]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* "Design — It's a Direction" & "Designed for You" Editorial Split */}
        <div className="grid grid-cols-1 gap-10 border-b border-[#D6D6D2] py-14 dark:border-[#27272A] md:grid-cols-2">
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#D9232E]">
              Why Strategy First
            </div>
            <EditableText
              as="h3"
              value={studio.directionHeadline}
              onChange={(next) => onUpdateStudio({directionHeadline: next})}
              editMode={editMode}
              className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl"
            />
            <EditableText
              as="p"
              value={studio.directionBody}
              onChange={(next) => onUpdateStudio({directionBody: next})}
              editMode={editMode}
              multiline
              className="text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
            />
          </div>

          <div className="space-y-3">
            <div className="text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
              Purpose-Driven Craft
            </div>
            <EditableText
              as="h3"
              value={studio.designedForYouHeadline}
              onChange={(next) =>
                onUpdateStudio({designedForYouHeadline: next})
              }
              editMode={editMode}
              className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl"
            />
            <EditableText
              as="p"
              value={studio.designedForYouBody}
              onChange={(next) => onUpdateStudio({designedForYouBody: next})}
              editMode={editMode}
              multiline
              className="text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
            />
          </div>
        </div>

        {/* "So, What is Great Design, Really?" 4 Pillars */}
        <div className="pt-14">
          <div className="mb-10 max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              <span>Design Perspective</span>
              <span aria-hidden="true">·</span>
              <span>Four Principles</span>
            </div>
            <EditableText
              as="h3"
              value={studio.pillarsHeadline}
              onChange={(next) => onUpdateStudio({pillarsHeadline: next})}
              editMode={editMode}
              className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]"
            />
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {studio.designPillars.map((pillar) => (
              <div
                key={pillar.id}
                className="flex flex-col gap-3 border-t border-[#C8C8C4] pt-6 dark:border-[#27272A]"
              >
                <span className="font-mono text-sm font-medium text-[#D9232E] tabular-nums">
                  {pillar.number}
                </span>
                <EditableText
                  as="h4"
                  value={pillar.title}
                  onChange={(next) => onUpdatePillar(pillar.id, {title: next})}
                  editMode={editMode}
                  className="font-display text-xl font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]"
                />
                <EditableText
                  as="p"
                  value={pillar.description}
                  onChange={(next) =>
                    onUpdatePillar(pillar.id, {description: next})
                  }
                  editMode={editMode}
                  multiline
                  className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
