import React, {useEffect, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Grid2x2,
  GripVertical,
  List,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  ARCHIVE_COLORS,
  ArchiveColorId,
  DISCIPLINES,
  Discipline,
  Project,
  SECTORS,
  Sector,
} from '../types/portfolio';
import {EditableMedia} from './EditableMedia';
import {EditableText} from './EditableText';

const INITIAL_VISIBLE_COUNT = 6;

const IMAGE_POS_CLASS: Record<
  NonNullable<Project['imagePosition']>,
  string
> = {
  center: 'object-center',
  top: 'object-top',
  bottom: 'object-bottom',
  left: 'object-left',
  right: 'object-right',
};

function getCardAspectClass(project: Project): string {
  const aspect = project.cardAspect || 'auto';
  if (aspect === 'portrait') return 'aspect-[4/5]';
  if (aspect === 'square') return 'aspect-square';
  if (aspect === 'landscape') return 'aspect-[4/3]';
  if (aspect === 'cinema') return 'aspect-[16/9]';
  if (project.layoutSpan === 'full') return 'aspect-[16/9]';
  if (project.layoutSpan === 'wide') return 'aspect-[16/10]';
  if (project.layoutSpan === 'portrait') return 'aspect-[4/4.4]';
  return 'aspect-[4/3]';
}

function getCardSpanClass(span: Project['layoutSpan']): string {
  if (span === 'full') return 'md:col-span-2 lg:col-span-3';
  if (span === 'wide') return 'md:col-span-2 lg:col-span-2';
  return 'col-span-1';
}

interface WorkSectionProps {
  projects: Project[];
  editMode: boolean;
  onOpenProject: (projectId: string) => void;
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void;
  onMoveProject: (projectId: string, direction: 'left' | 'right') => void;
  onReorderProject: (sourceId: string, targetId: string) => void;
  onDeleteProject: (projectId: string) => void;
  onAddProject: () => void;
}

export function WorkSection({
  projects,
  editMode,
  onOpenProject,
  onUpdateProject,
  onReorderProject,
  onDeleteProject,
  onAddProject,
}: WorkSectionProps) {
  const [selectedDiscipline, setSelectedDiscipline] = useState<
    Discipline | 'all'
  >('all');
  const [selectedSector, setSelectedSector] = useState<Sector | 'all'>('all');
  const [selectedColor, setSelectedColor] = useState<ArchiveColorId | 'all'>(
    'all'
  );
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'index'>('grid');
  const [openDropdown, setOpenDropdown] = useState<
    'discipline' | 'sector' | null
  >(null);
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [pointerPos, setPointerPos] = useState({x: 0, y: 0});
  const [draggedProjectId, setDraggedProjectId] = useState<string | null>(null);
  const [dragOverProjectId, setDragOverProjectId] = useState<string | null>(
    null
  );
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredProjects = projects.filter((project) => {
    if (
      selectedDiscipline !== 'all' &&
      project.discipline !== selectedDiscipline
    ) {
      return false;
    }
    if (selectedSector !== 'all' && project.sector !== selectedSector) {
      return false;
    }
    if (selectedColor !== 'all' && project.colorFamily !== selectedColor) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${project.title} ${project.client} ${project.discipline} ${project.sector} ${project.summary} ${project.year}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  const hasFilters =
    selectedDiscipline !== 'all' ||
    selectedSector !== 'all' ||
    selectedColor !== 'all' ||
    searchQuery.trim().length > 0;

  const isExpanded = showAllProjects || hasFilters || editMode;
  const visibleProjects = isExpanded
    ? filteredProjects
    : filteredProjects.slice(0, INITIAL_VISIBLE_COUNT);
  const hiddenCount = Math.max(
    0,
    filteredProjects.length - visibleProjects.length
  );

  const resetAllFilters = () => {
    setSelectedDiscipline('all');
    setSelectedSector('all');
    setSelectedColor('all');
    setSearchQuery('');
  };

  return (
    <section
      id="projects"
      className="border-b border-[#D6D6D2] bg-white py-16 dark:border-[#27272A] dark:bg-[#09090B] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
        {/* Pentagram-Inspired Interactive Sentence Filter */}
        <div
          ref={dropdownRef}
          className="border-b border-[#D6D6D2] pb-10 dark:border-[#27272A] lg:pb-12"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
            <span>Concepts to Creation</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {visibleProjects.length} of {projects.length} projects
            </span>
          </div>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="font-display text-3xl leading-[1.2] font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] sm:text-4xl lg:text-[2.75rem]">
              <span>We design </span>

              {/* Inline Discipline Selector */}
              <span className="relative inline-block">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === 'discipline' ? null : 'discipline'
                    )
                  }
                  className="inline-flex items-baseline gap-1 border-b-2 border-[#D9232E] pb-0.5 text-[#D9232E] transition-colors hover:text-[#B91C25]"
                >
                  <span>
                    {selectedDiscipline === 'all'
                      ? 'everything'
                      : selectedDiscipline.toLowerCase()}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 self-center transition-transform duration-200 ${
                      openDropdown === 'discipline' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openDropdown === 'discipline' && (
                  <div className="absolute left-0 top-full z-30 mt-3 w-64 rounded-xl border border-[#D6D6D2] bg-white p-2 shadow-xl dark:border-[#27272A] dark:bg-[#141417]">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedDiscipline('all');
                        setOpenDropdown(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-sm transition-colors ${
                        selectedDiscipline === 'all'
                          ? 'bg-[#EFEFED] font-semibold text-[#D9232E] dark:bg-[#27272A]'
                          : 'text-[#0A0A0A] hover:bg-[#EFEFED] dark:text-[#F4F4F5] dark:hover:bg-[#1F1F23]'
                      }`}
                    >
                      <span>Everything (All Disciplines)</span>
                    </button>
                    {DISCIPLINES.map((disc) => (
                      <button
                        key={disc}
                        type="button"
                        onClick={() => {
                          setSelectedDiscipline(disc);
                          setOpenDropdown(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-sm transition-colors ${
                          selectedDiscipline === disc
                            ? 'bg-[#EFEFED] font-semibold text-[#D9232E] dark:bg-[#27272A]'
                            : 'text-[#0A0A0A] hover:bg-[#EFEFED] dark:text-[#F4F4F5] dark:hover:bg-[#1F1F23]'
                        }`}
                      >
                        <span>{disc}</span>
                      </button>
                    ))}
                  </div>
                )}
              </span>

              <span> for </span>

              {/* Inline Sector Selector */}
              <span className="relative inline-block">
                <button
                  type="button"
                  onClick={() =>
                    setOpenDropdown((prev) =>
                      prev === 'sector' ? null : 'sector'
                    )
                  }
                  className="inline-flex items-baseline gap-1 border-b-2 border-[#0A0A0A] pb-0.5 text-[#0A0A0A] transition-colors hover:border-[#D9232E] hover:text-[#D9232E] dark:border-[#F4F4F5] dark:text-[#F4F4F5] dark:hover:border-[#D9232E] dark:hover:text-[#D9232E]"
                >
                  <span>
                    {selectedSector === 'all'
                      ? 'every industry'
                      : selectedSector.toLowerCase()}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 self-center transition-transform duration-200 ${
                      openDropdown === 'sector' ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openDropdown === 'sector' && (
                  <div className="absolute left-0 top-full z-30 mt-3 w-64 rounded-xl border border-[#D6D6D2] bg-white p-2 shadow-xl dark:border-[#27272A] dark:bg-[#141417]">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSector('all');
                        setOpenDropdown(null);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-sm transition-colors ${
                        selectedSector === 'all'
                          ? 'bg-[#EFEFED] font-semibold text-[#D9232E] dark:bg-[#27272A]'
                          : 'text-[#0A0A0A] hover:bg-[#EFEFED] dark:text-[#F4F4F5] dark:hover:bg-[#1F1F23]'
                      }`}
                    >
                      <span>Every Industry (All Sectors)</span>
                    </button>
                    {SECTORS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          setSelectedSector(sec);
                          setOpenDropdown(null);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left font-sans text-sm transition-colors ${
                          selectedSector === sec
                            ? 'bg-[#EFEFED] font-semibold text-[#D9232E] dark:bg-[#27272A]'
                            : 'text-[#0A0A0A] hover:bg-[#EFEFED] dark:text-[#F4F4F5] dark:hover:bg-[#1F1F23]'
                        }`}
                      >
                        <span>{sec}</span>
                      </button>
                    ))}
                  </div>
                )}
              </span>
              <span>.</span>
            </div>

            {/* Work Controls: Search & View Mode Switch */}
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  aria-label="Search projects"
                  className="h-10 w-52 rounded-lg border border-[#D6D6D2] bg-[#EFEFED] pl-9 pr-8 text-sm text-[#0A0A0A] placeholder:text-[#71717A] focus:border-[#0A0A0A] focus:bg-white focus:outline-none dark:border-[#27272A] dark:bg-[#141417] dark:text-[#F4F4F5] dark:focus:border-[#F4F4F5] dark:focus:bg-[#18181B]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#0A0A0A] dark:hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div
                role="tablist"
                aria-label="Portfolio layout view"
                className="inline-flex items-center gap-1 rounded-lg border border-[#D6D6D2] bg-[#E6E6E3] p-1 dark:border-transparent dark:bg-[#141417]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#27272A] dark:text-white'
                      : 'text-[#52525B] hover:text-[#0A0A0A] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'index'}
                  onClick={() => setViewMode('index')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    viewMode === 'index'
                      ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#27272A] dark:text-white'
                      : 'text-[#52525B] hover:text-[#0A0A0A] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  <span>Index</span>
                </button>
              </div>
            </div>
          </div>

          {/* Integrated Chromatic Index Tone Filter — revealed inside expanded archive */}
          {isExpanded && (
            <div
              id="archive"
              className="mt-7 flex flex-col gap-3 border-t border-[#D6D6D2] pt-6 dark:border-[#27272A] lg:flex-row lg:items-center lg:justify-between"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>Visual Archive</span>
                <span aria-hidden="true">·</span>
                <span>Chromatic Index — Filter by Dominant Tone</span>
              </div>

              <div
                role="group"
                aria-label="Filter archive by dominant color tone"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setSelectedColor('all')}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    selectedColor === 'all'
                      ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                      : 'border border-[#D6D6D2] bg-white text-[#52525B] hover:border-[#0A0A0A] hover:text-[#0A0A0A] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#A1A1AA] dark:hover:border-white dark:hover:text-white'
                  }`}
                >
                  All Tones
                </button>
                {ARCHIVE_COLORS.map((swatch) => {
                  const active = selectedColor === swatch.id;
                  const count = projects.filter(
                    (p) => p.colorFamily === swatch.id
                  ).length;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      onClick={() => setSelectedColor(swatch.id)}
                      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all whitespace-nowrap shrink-0 ${
                        active
                          ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white dark:border-white dark:bg-white dark:text-[#09090B]'
                          : 'border-[#D6D6D2] bg-white text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#F4F4F5] dark:hover:border-white'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="h-3 w-3 rounded-full border border-black/15 dark:border-white/25"
                        style={{backgroundColor: swatch.hex}}
                      />
                      <span>{swatch.label}</span>
                      <span className="font-mono text-[11px] opacity-60 tabular-nums">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasFilters && (
            <div className="mt-5 flex items-center gap-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
              <span>Active filter applied</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-medium text-[#D9232E] underline underline-offset-4 hover:text-[#B91C25]"
              >
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Empty Filter State */}
        {visibleProjects.length === 0 ? (
          <div className="py-20 text-center">
            <p className="font-display text-2xl font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
              No projects match this combination yet.
            </p>
            <p className="mt-2 text-sm text-[#52525B] dark:text-[#A1A1AA]">
              Try broadening your discipline, industry, or tone selection, or
              add a new case study in Studio Edit Mode.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-6 rounded-md bg-[#0A0A0A] px-4 py-2 text-xs font-medium text-white hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white"
            >
              Show All Projects
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          /* WYSIWYG Asymmetric Pentagram Editorial Grid */
          <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
            {visibleProjects.map((project, idx) => {
              const spanClass = getCardSpanClass(project.layoutSpan);
              const aspectClass = getCardAspectClass(project);
              const imgPosClass =
                IMAGE_POS_CLASS[project.imagePosition || 'center'];
              const currentFit = project.imageFit || 'cover';
              const currentAspect = project.cardAspect || 'auto';
              const currentPos = project.imagePosition || 'center';
              const isDragTarget =
                editMode &&
                dragOverProjectId === project.id &&
                draggedProjectId !== project.id;

              return (
                <article
                  key={project.id}
                  draggable={editMode}
                  onDragStart={(e) => {
                    if (!editMode) return;
                    setDraggedProjectId(project.id);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', project.id);
                  }}
                  onDragOver={(e) => {
                    if (!editMode || !draggedProjectId) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverProjectId !== project.id) {
                      setDragOverProjectId(project.id);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverProjectId === project.id) {
                      setDragOverProjectId(null);
                    }
                  }}
                  onDrop={(e) => {
                    if (!editMode) return;
                    e.preventDefault();
                    const sourceId =
                      draggedProjectId || e.dataTransfer.getData('text/plain');
                    if (sourceId && sourceId !== project.id) {
                      onReorderProject(sourceId, project.id);
                    }
                    setDraggedProjectId(null);
                    setDragOverProjectId(null);
                  }}
                  onDragEnd={() => {
                    setDraggedProjectId(null);
                    setDragOverProjectId(null);
                  }}
                  className={`group flex flex-col transition-all ${spanClass} ${
                    isDragTarget
                      ? 'rounded-2xl ring-2 ring-[#D9232E] ring-offset-4 dark:ring-offset-[#09090B]'
                      : ''
                  } ${
                    editMode && draggedProjectId === project.id
                      ? 'opacity-50'
                      : ''
                  }`}
                >
                  <div
                    onClick={() => {
                      if (!editMode) onOpenProject(project.id);
                    }}
                    className={`relative overflow-hidden rounded-2xl bg-[#EFEFED] dark:bg-[#141417] ${aspectClass} ${
                      !editMode ? 'cursor-pointer' : ''
                    }`}
                  >
                    <EditableMedia
                      src={project.coverImage}
                      alt={project.title}
                      title={project.title}
                      subtitle={project.discipline}
                      artworkPreset={project.artworkPreset}
                      colorFamily={project.colorFamily}
                      editMode={editMode}
                      imageFit={currentFit}
                      onImageChange={(newSrc) =>
                        onUpdateProject(project.id, {coverImage: newSrc})
                      }
                      className="h-full w-full"
                      imgClassName={`${imgPosClass} transition-transform duration-300 ease-out group-hover:scale-[1.03]`}
                    />
                  </div>

                  {/* Clean Unboxed Editorial Metadata */}
                  <div className="mt-4 flex flex-1 flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-4">
                        <EditableText
                          as="h3"
                          value={project.title}
                          onChange={(next) =>
                            onUpdateProject(project.id, {title: next})
                          }
                          editMode={editMode}
                          ariaLabel={`Project title ${project.title}`}
                          className="font-display text-xl font-semibold tracking-tight text-[#0A0A0A] transition-colors group-hover:text-[#D9232E] dark:text-[#F4F4F5]"
                        />
                        <button
                          type="button"
                          onClick={() => onOpenProject(project.id)}
                          aria-label={`Open case study ${project.title}`}
                          className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#52525B] transition-colors hover:bg-[#EFEFED] hover:text-[#D9232E] dark:text-[#A1A1AA] dark:hover:bg-[#18181B]"
                        >
                          <ArrowUpRight className="h-4 w-4" />
                        </button>
                      </div>

                      <EditableText
                        as="p"
                        value={project.summary}
                        onChange={(next) =>
                          onUpdateProject(project.id, {summary: next})
                        }
                        editMode={editMode}
                        multiline
                        ariaLabel={`Project summary ${project.title}`}
                        className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
                      />
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-[#71717A] dark:text-[#71717A]">
                      <span>{project.discipline}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.sector}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {project.year}
                      </span>
                    </div>

                    {/* Edit Mode Card Layout, Size, Alignment & Reorder Controls */}
                    {editMode && (
                      <div className="mt-2 space-y-2.5 rounded-xl border border-[#D6D6D2] bg-[#EFEFED] p-3 text-xs dark:border-[#27272A] dark:bg-[#141417]">
                        {/* Row 1: Drag, Reorder Arrows, Hero, Case Study, Delete */}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            title="Drag card to reorder"
                            className="inline-flex h-7 cursor-grab items-center gap-1 rounded border border-[#D6D6D2] bg-white px-2 text-[11px] font-medium text-[#52525B] active:cursor-grabbing dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA]"
                          >
                            <GripVertical className="h-3.5 w-3.5" />
                            <span>Drag</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (idx > 0) {
                                onReorderProject(
                                  project.id,
                                  visibleProjects[idx - 1].id
                                );
                              }
                            }}
                            disabled={idx === 0}
                            title="Move earlier"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#D6D6D2] bg-white text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-35 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (idx < visibleProjects.length - 1) {
                                onReorderProject(
                                  project.id,
                                  visibleProjects[idx + 1].id
                                );
                              }
                            }}
                            disabled={idx === visibleProjects.length - 1}
                            title="Move later"
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#D6D6D2] bg-white text-[#0A0A0A] hover:border-[#0A0A0A] disabled:opacity-35 dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateProject(project.id, {
                                featuredInHero: !project.featuredInHero,
                              })
                            }
                            className={`inline-flex h-7 items-center gap-1 rounded border px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                              project.featuredInHero
                                ? 'border-[#D9232E] bg-[#D9232E]/10 text-[#D9232E]'
                                : 'border-[#D6D6D2] bg-white text-[#52525B] hover:border-[#0A0A0A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-white'
                            }`}
                          >
                            <Star className="h-3 w-3" />
                            <span>Hero</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onOpenProject(project.id)}
                            className="inline-flex h-7 items-center rounded bg-[#0A0A0A] px-2.5 text-[11px] font-medium text-white hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
                          >
                            Edit Case Study
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProject(project.id)}
                            aria-label={`Delete ${project.title}`}
                            className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded border border-[#D6D6D2] bg-white text-[#71717A] hover:border-[#D9232E] hover:text-[#D9232E] dark:border-[#27272A] dark:bg-[#18181B]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Row 2: Column Width & Card Height/Aspect */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#D6D6D2] pt-2 dark:border-[#27272A]">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                              Width:
                            </span>
                            {(
                              [
                                {id: 'standard', label: '1 Col'},
                                {id: 'wide', label: '2 Col'},
                                {id: 'full', label: 'Full'},
                              ] as const
                            ).map((opt) => {
                              const active =
                                project.layoutSpan === opt.id ||
                                (opt.id === 'standard' &&
                                  project.layoutSpan === 'portrait');
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    onUpdateProject(project.id, {
                                      layoutSpan: opt.id,
                                    })
                                  }
                                  className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                                    active
                                      ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                                      : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                                  }`}
                                >
                                  {opt.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                              Ratio:
                            </span>
                            {(
                              [
                                {id: 'auto', label: 'Auto'},
                                {id: 'portrait', label: 'Tall'},
                                {id: 'square', label: '1:1'},
                                {id: 'landscape', label: '4:3'},
                                {id: 'cinema', label: '16:9'},
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onUpdateProject(project.id, {
                                    cardAspect: opt.id,
                                  })
                                }
                                className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                  currentAspect === opt.id
                                    ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                                    : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Row 3: Image Crop Alignment & Fill/Fit */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-[#D6D6D2] pt-2 dark:border-[#27272A]">
                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                              Align:
                            </span>
                            {(
                              [
                                {id: 'top', label: 'Top'},
                                {id: 'center', label: 'Center'},
                                {id: 'bottom', label: 'Bottom'},
                                {id: 'left', label: 'Left'},
                                {id: 'right', label: 'Right'},
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onUpdateProject(project.id, {
                                    imagePosition: opt.id,
                                  })
                                }
                                className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                  currentPos === opt.id
                                    ? 'bg-[#D9232E] text-white'
                                    : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>

                          <div className="flex items-center gap-1">
                            <span className="text-[11px] font-medium text-[#71717A] dark:text-[#A1A1AA]">
                              Fit:
                            </span>
                            {(
                              [
                                {id: 'cover', label: 'Fill'},
                                {id: 'contain', label: 'Fit'},
                              ] as const
                            ).map((opt) => (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() =>
                                  onUpdateProject(project.id, {
                                    imageFit: opt.id,
                                  })
                                }
                                className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                  currentFit === opt.id
                                    ? 'bg-[#0A0A0A] text-white dark:bg-white dark:text-[#09090B]'
                                    : 'bg-white text-[#52525B] hover:text-[#0A0A0A] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:text-white'
                                }`}
                              >
                                {opt.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}

            {/* Add New Project Card in Edit Mode */}
            {editMode && (
              <button
                type="button"
                onClick={onAddProject}
                className="flex min-h-[300px] flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-[#C8C8C4] bg-[#EFEFED]/70 p-8 text-center transition-colors hover:border-[#D9232E] hover:bg-[#EFEFED] dark:border-[#3F3F46] dark:bg-[#121215]/70 dark:hover:border-[#D9232E]"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0A0A0A] shadow-sm dark:bg-[#27272A] dark:text-white">
                  <Plus className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                  <p className="font-display text-lg font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
                    Add New Project
                  </p>
                  <p className="max-w-xs text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Create a new portfolio piece and upload images or Behance
                    case study spreads directly.
                  </p>
                </div>
              </button>
            )}
          </div>
        ) : (
          /* Pentagram-Style Interactive Index List with Cursor Preview */
          <div
            className="relative mt-10"
            onMouseLeave={() => setHoveredProject(null)}
            onMouseMove={(e) => {
              setPointerPos({x: e.clientX, y: e.clientY});
            }}
          >
            <div className="hidden grid-cols-12 border-b border-[#0A0A0A] pb-3 text-xs font-medium text-[#52525B] dark:border-[#3F3F46] dark:text-[#A1A1AA] md:grid">
              <div className="col-span-1">Year</div>
              <div className="col-span-4">Project</div>
              <div className="col-span-3">Client</div>
              <div className="col-span-2">Discipline</div>
              <div className="col-span-2 text-right">Sector</div>
            </div>

            <div className="divide-y divide-[#D6D6D2] dark:divide-[#27272A]">
              {visibleProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onOpenProject(project.id)}
                  onMouseEnter={() => setHoveredProject(project)}
                  onFocus={() => setHoveredProject(project)}
                  className="group grid w-full grid-cols-1 items-center gap-2 py-5 text-left transition-colors hover:bg-[#EFEFED] dark:hover:bg-[#141417] md:grid-cols-12 md:gap-4 md:px-2"
                >
                  <div className="font-mono text-xs text-[#71717A] tabular-nums md:col-span-1">
                    {project.year}
                  </div>
                  <div className="font-display text-lg font-semibold text-[#0A0A0A] transition-colors group-hover:text-[#D9232E] dark:text-[#F4F4F5] md:col-span-4">
                    {project.title}
                  </div>
                  <div className="text-sm text-[#52525B] dark:text-[#A1A1AA] md:col-span-3">
                    {project.client}
                  </div>
                  <div className="text-sm text-[#52525B] dark:text-[#A1A1AA] md:col-span-2">
                    {project.discipline}
                  </div>
                  <div className="flex items-center justify-between text-sm text-[#71717A] md:col-span-2 md:justify-end md:gap-3">
                    <span>{project.sector}</span>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0A0A0A] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#D9232E] dark:text-[#F4F4F5]" />
                  </div>
                </button>
              ))}
            </div>

            {hoveredProject && (
              <div
                aria-hidden="true"
                className="pointer-events-none fixed z-30 hidden h-52 w-72 overflow-hidden rounded-xl border border-black/10 bg-white shadow-2xl dark:border-white/10 dark:bg-[#18181B] lg:block"
                style={{
                  transform: `translate3d(${Math.min(
                    pointerPos.x + 28,
                    window.innerWidth - 320
                  )}px, ${Math.min(
                    pointerPos.y - 104,
                    window.innerHeight - 230
                  )}px, 0)`,
                  top: 0,
                  left: 0,
                }}
              >
                <EditableMedia
                  src={hoveredProject.coverImage}
                  alt={hoveredProject.title}
                  title={hoveredProject.title}
                  subtitle={hoveredProject.discipline}
                  artworkPreset={hoveredProject.artworkPreset}
                  colorFamily={hoveredProject.colorFamily}
                  editMode={false}
                  onImageChange={() => {}}
                  className="h-full w-full"
                />
              </div>
            )}
          </div>
        )}

        {/* Show More Projects / Full Chromatic Archive Toggle */}
        {!editMode && filteredProjects.length > INITIAL_VISIBLE_COUNT && (
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#D6D6D2] pt-10 dark:border-[#27272A] sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="font-mono text-xs text-[#71717A] tabular-nums dark:text-[#A1A1AA]">
                Showing {visibleProjects.length} of {filteredProjects.length}{' '}
                projects
              </p>
              {!isExpanded && (
                <p className="mt-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                  Expand to explore all projects and filter by dominant tone in
                  the Chromatic Index.
                </p>
              )}
            </div>

            {!isExpanded ? (
              <button
                type="button"
                onClick={() => setShowAllProjects(true)}
                className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
              >
                <span>Show More Projects (+{hiddenCount})</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : !hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setShowAllProjects(false);
                  setSelectedColor('all');
                }}
                className="inline-flex items-center gap-2 rounded-md border border-[#D6D6D2] bg-white px-5 py-2.5 text-sm font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
              >
                <span>Show Featured ({INITIAL_VISIBLE_COUNT})</span>
              </button>
            ) : null}
          </div>
        )}
      </div>
    </section>
  );
}
