import React, {useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {ARCHIVE_COLORS, ArchiveColorId, Project} from '../types/portfolio';
import {EditableMedia} from './EditableMedia';

interface ArchiveSectionProps {
  projects: Project[];
  editMode: boolean;
  onOpenProject: (projectId: string) => void;
  onUpdateProjectImage: (projectId: string, newSrc: string) => void;
}

export function ArchiveSection({
  projects,
  editMode,
  onOpenProject,
  onUpdateProjectImage,
}: ArchiveSectionProps) {
  const [selectedColor, setSelectedColor] = useState<ArchiveColorId | 'all'>(
    'all'
  );

  const visibleProjects =
    selectedColor === 'all'
      ? projects
      : projects.filter((p) => p.colorFamily === selectedColor);

  return (
    <section
      id="archive"
      className="border-b border-[#E4E4E7] bg-[#F6F6F4] py-16 dark:border-[#27272A] dark:bg-[#121215] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        <div className="flex flex-col justify-between gap-8 border-b border-[#E4E4E7] pb-8 dark:border-[#27272A] lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              <span>Visual Archive</span>
              <span aria-hidden="true">·</span>
              <span>Chromatic Index</span>
            </div>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-4xl">
              Explore the archive by dominant tone and material palette.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter archive by color family"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedColor === 'all'}
              onClick={() => setSelectedColor('all')}
              className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedColor === 'all'
                  ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                  : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#1A1A1F] dark:text-[#A1A1AA] dark:hover:text-white'
              }`}
            >
              <span>All Tones</span>
              <span className="font-mono text-[11px] opacity-75 tabular-nums">
                {projects.length}
              </span>
            </button>

            {ARCHIVE_COLORS.map((color) => {
              const count = projects.filter(
                (p) => p.colorFamily === color.id
              ).length;
              const active = selectedColor === color.id;
              return (
                <button
                  key={color.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedColor(color.id)}
                  className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                      : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#1A1A1F] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-sm border border-black/20 dark:border-white/25"
                    style={{backgroundColor: color.hex}}
                  />
                  <span>{color.label}</span>
                  <span className="font-mono text-[11px] opacity-75 tabular-nums">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#52525B] dark:text-[#A1A1AA]">
            No archived projects tagged with this tone yet. Assign a color
            family inside any Case Study in Edit Studio mode.
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {visibleProjects.map((project, idx) => (
              <div
                key={project.id}
                onClick={() => {
                  if (!editMode) onOpenProject(project.id);
                }}
                className={`group flex flex-col ${
                  !editMode ? 'cursor-pointer' : ''
                }`}
              >
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-white dark:bg-[#18181B]">
                  <EditableMedia
                    src={project.coverImage}
                    alt={project.title}
                    title={project.title}
                    subtitle={project.year}
                    artworkPreset={project.artworkPreset}
                    colorFamily={project.colorFamily}
                    editMode={editMode}
                    onImageChange={(newSrc) =>
                      onUpdateProjectImage(project.id, newSrc)
                    }
                    className="h-full w-full"
                    imgClassName="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
                    compactControls
                  />
                </div>
                <div className="mt-3 flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-[#71717A] dark:text-[#A1A1AA]">
                      <span className="font-mono tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span aria-hidden="true">/</span>
                      <span className="truncate">{project.discipline}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {project.year}
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-base font-semibold text-[#0A0A0A] transition-colors group-hover:text-[#D9232E] dark:text-[#F4F4F5]">
                      {project.title}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenProject(project.id);
                    }}
                    aria-label={`Inspect ${project.title}`}
                    className="mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#71717A] transition-colors hover:bg-white hover:text-[#D9232E] dark:text-[#A1A1AA] dark:hover:bg-[#27272A]"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
