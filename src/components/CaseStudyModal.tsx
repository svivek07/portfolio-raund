import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Columns2,
  Columns3,
  FileText,
  FolderUp,
  ImagePlus,
  Images,
  Quote,
  Trash2,
  X,
} from 'lucide-react';
import {
  ARCHIVE_COLORS,
  ArchiveColorId,
  CaseStudyBlock,
  CaseStudyBlockType,
  DISCIPLINES,
  Discipline,
  Project,
  SECTORS,
  Sector,
} from '../types/portfolio';
import {EditableMedia} from './EditableMedia';
import {EditableText} from './EditableText';
import {readImageFileAsDataUrl} from '../utils/storage';

interface CaseStudyModalProps {
  project: Project;
  projects: Project[];
  editMode: boolean;
  showEditControl?: boolean;
  onClose: () => void;
  onSelectProject: (projectId: string) => void;
  onUpdateProject: (projectId: string, patch: Partial<Project>) => void;
  onToggleEditMode: () => void;
}

export function CaseStudyModal({
  project,
  projects,
  editMode,
  showEditControl = false,
  onClose,
  onSelectProject,
  onUpdateProject,
  onToggleEditMode,
}: CaseStudyModalProps) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const bulkInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({top: 0, behavior: 'auto'});
    setScrollProgress(0);
  }, [project.id]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const maxScroll = el.scrollHeight - el.clientHeight;
    if (maxScroll <= 0) {
      setScrollProgress(0);
      return;
    }
    setScrollProgress(Math.min(1, Math.max(0, el.scrollTop / maxScroll)));
  };

  const currentIdx = projects.findIndex((p) => p.id === project.id);
  const prevProject =
    projects.length > 1
      ? projects[(currentIdx - 1 + projects.length) % projects.length]
      : null;
  const nextProject =
    projects.length > 1
      ? projects[(currentIdx + 1) % projects.length]
      : null;

  const updateBlock = (blockId: string, patch: Partial<CaseStudyBlock>) => {
    onUpdateProject(project.id, {
      blocks: project.blocks.map((block) =>
        block.id === blockId ? {...block, ...patch} : block
      ),
    });
  };

  const addBlock = (type: CaseStudyBlockType) => {
    const id = `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    let newBlock: CaseStudyBlock;
    if (type === 'image') {
      newBlock = {
        id,
        type: 'image',
        imageUrl: '',
        imageCaption: 'Full-width visual plate caption. Drop an image above.',
        artworkPreset: 'swiss-grid',
      };
    } else if (type === 'diptych') {
      newBlock = {
        id,
        type: 'diptych',
        imageUrl: '',
        imageCaption: 'Left plate caption.',
        secondaryImageUrl: '',
        secondaryCaption: 'Right plate caption.',
        artworkPreset: 'circular-kinetic',
      };
    } else if (type === 'triptych') {
      newBlock = {
        id,
        type: 'triptych',
        imageUrl: '',
        imageCaption: 'Plate 01',
        secondaryImageUrl: '',
        secondaryCaption: 'Plate 02',
        thirdImageUrl: '',
        thirdCaption: 'Plate 03',
        artworkPreset: 'swiss-grid',
      };
    } else if (type === 'quote') {
      newBlock = {
        id,
        type: 'quote',
        quote:
          'Design is strongest when every visual choice reinforces the architecture of the brand.',
        attribution: 'Client Name — Role, Organization',
      };
    } else {
      newBlock = {
        id,
        type: 'text',
        heading: 'Chapter Heading',
        body: 'Describe the brand strategy, logo grid construction, packaging details, or rollout story from this commission.',
      };
    }
    onUpdateProject(project.id, {blocks: [...project.blocks, newBlock]});
  };

  const handleBulkImageUpload = async (files: FileList) => {
    const imageFiles = Array.from(files)
      .filter((f) => f.type.startsWith('image/'))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, {numeric: true}));
    if (imageFiles.length === 0) return;

    const newBlocks: CaseStudyBlock[] = [];
    // Alternate full-width and diptych spreads cleanly like dzinrstudio case studies
    let i = 0;
    while (i < imageFiles.length) {
      const remaining = imageFiles.length - i;
      if (remaining >= 2 && newBlocks.length % 2 === 1) {
        const firstUrl = await readImageFileAsDataUrl(imageFiles[i]);
        const secondUrl = await readImageFileAsDataUrl(imageFiles[i + 1]);
        newBlocks.push({
          id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'diptych',
          imageUrl: firstUrl,
          imageCaption: imageFiles[i].name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' '),
          secondaryImageUrl: secondUrl,
          secondaryCaption: imageFiles[i + 1].name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' '),
        });
        i += 2;
      } else {
        const dataUrl = await readImageFileAsDataUrl(imageFiles[i]);
        newBlocks.push({
          id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type: 'image',
          imageUrl: dataUrl,
          imageCaption: imageFiles[i].name
            .replace(/\.[^/.]+$/, '')
            .replace(/[-_]/g, ' '),
        });
        i += 1;
      }
    }
    onUpdateProject(project.id, {blocks: [...project.blocks, ...newBlocks]});
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= project.blocks.length) return;
    const nextBlocks = [...project.blocks];
    const [moved] = nextBlocks.splice(index, 1);
    nextBlocks.splice(target, 0, moved);
    onUpdateProject(project.id, {blocks: nextBlocks});
  };

  const deleteBlock = (blockId: string) => {
    onUpdateProject(project.id, {
      blocks: project.blocks.filter((b) => b.id !== blockId),
    });
  };

  const relatedProjects = projects
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Case study: ${project.title}`}
      initial={{opacity: 0}}
      animate={{opacity: 1}}
      exit={{opacity: 0}}
      transition={{duration: 0.26, ease: 'easeOut'}}
      className="fixed inset-0 z-50 flex flex-col bg-black/50 backdrop-blur-xs"
    >
      <motion.div
        initial={{opacity: 0, y: 40, scale: 0.985}}
        animate={{opacity: 1, y: 0, scale: 1}}
        exit={{opacity: 0, y: 24, scale: 0.99}}
        transition={{duration: 0.42, ease: [0.22, 1, 0.36, 1]}}
        className="flex h-full w-full flex-col bg-white text-[#0A0A0A] shadow-2xl dark:bg-[#09090B] dark:text-[#F4F4F5]"
      >
        {/* Top Modal Control Bar */}
        <div className="relative flex h-16 shrink-0 items-center justify-between gap-6 border-b border-[#E4E4E7] bg-white px-6 dark:border-[#27272A] dark:bg-[#09090B] lg:px-12">
          <div className="flex min-w-0 items-center gap-3 text-xs text-[#52525B] dark:text-[#A1A1AA]">
            <span className="truncate font-display text-sm font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
              {project.title}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">
              ·
            </span>
            <span className="hidden sm:inline whitespace-nowrap">
              {project.discipline}
            </span>
            <span aria-hidden="true" className="hidden md:inline">
              ·
            </span>
            <span className="hidden font-mono tabular-nums md:inline">
              {project.year}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {showEditControl && (
              <button
                type="button"
                onClick={onToggleEditMode}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  editMode
                    ? 'bg-[#D9232E] text-white hover:bg-[#B91C25]'
                    : 'border border-[#E4E4E7] bg-white text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#27272A] dark:bg-[#141417] dark:text-[#F4F4F5] dark:hover:border-white'
                }`}
              >
                {editMode ? 'Done Editing' : 'Edit Case Study'}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-[#0A0A0A] text-white transition-colors hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Subtle Vermilion Scroll Progress Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-[#D9232E] transition-[width] duration-75 ease-out"
            style={{width: `${(scrollProgress * 100).toFixed(2)}%`}}
          />
        </div>

        {/* Scrollable dzinrstudio-Style Editorial Case Study Content */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto bg-white dark:bg-[#09090B]"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={project.id}
              initial={{opacity: 0, y: 20}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -12}}
              transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
              className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-10 lg:py-10"
            >
          {/* Compact Top Identity Line + Title */}
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]">
                <span>{project.client}</span>
                <span aria-hidden="true">·</span>
                <span>{project.discipline}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{project.year}</span>
              </div>
              <EditableText
                as="h1"
                value={project.title}
                onChange={(next) => onUpdateProject(project.id, {title: next})}
                editMode={editMode}
                ariaLabel="Case study title"
                className="font-display text-4xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-6xl"
              />
            </div>

            {project.paletteSwatches && project.paletteSwatches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pb-1">
                {project.paletteSwatches.map((hex) => (
                  <div
                    key={hex}
                    className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#52525B] dark:text-[#A1A1AA]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-4 w-4 rounded-sm border border-black/15 dark:border-white/20"
                      style={{backgroundColor: hex}}
                    />
                    <span>{hex}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Primary Full-Width Hero Cover Plate (Uncropped Natural Aspect) */}
          <div className="w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]">
            <EditableMedia
              src={project.coverImage}
              alt={project.title}
              title={project.title}
              subtitle={project.discipline}
              artworkPreset={project.artworkPreset}
              colorFamily={project.colorFamily}
              editMode={editMode}
              naturalAspect
              onImageChange={(newSrc) =>
                onUpdateProject(project.id, {coverImage: newSrc})
              }
              className="w-full"
            />
          </div>

          {/* dzinrstudio-Style Two-Column Project Summary & Segment/Niche Block */}
          <div className="my-12 space-y-8 border-b border-[#E4E4E7] pb-12 dark:border-[#27272A] lg:my-20 lg:space-y-10 lg:pb-16">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl">
              {project.discipline} — {project.sector}
            </h2>

            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left: Project Summary & Story */}
              <div className="space-y-4 lg:col-span-6">
                <h3 className="text-sm font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                  The Project Summary :
                </h3>
                <EditableText
                  as="p"
                  value={project.summary}
                  onChange={(next) =>
                    onUpdateProject(project.id, {summary: next})
                  }
                  editMode={editMode}
                  multiline
                  ariaLabel="Case study summary"
                  className="text-base leading-relaxed text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-lg"
                />
                <EditableText
                  as="p"
                  value={project.overview}
                  onChange={(next) =>
                    onUpdateProject(project.id, {overview: next})
                  }
                  editMode={editMode}
                  multiline
                  ariaLabel="Project overview"
                  className="text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
                />
              </div>

              {/* Right: Segment, Niche, Client & Credits */}
              <div className="flex flex-col justify-between gap-8 lg:col-span-5 lg:col-start-8">
                <div className="space-y-2.5">
                  <h3 className="text-sm font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                    Segment :
                  </h3>
                  <EditableText
                    as="p"
                    value={project.deliverables}
                    onChange={(next) =>
                      onUpdateProject(project.id, {deliverables: next})
                    }
                    editMode={editMode}
                    multiline
                    className="text-base leading-relaxed text-[#0A0A0A] dark:text-[#F4F4F5]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                      Niche :
                    </h3>
                    {editMode ? (
                      <div className="space-y-2">
                        <select
                          value={project.discipline}
                          onChange={(e) =>
                            onUpdateProject(project.id, {
                              discipline: e.target.value as Discipline,
                            })
                          }
                          className="w-full rounded border border-[#D4D4D8] bg-white px-2 py-1 text-xs font-medium text-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white"
                        >
                          {DISCIPLINES.map((d) => (
                            <option key={d} value={d}>
                              {d}
                            </option>
                          ))}
                        </select>
                        <select
                          value={project.sector}
                          onChange={(e) =>
                            onUpdateProject(project.id, {
                              sector: e.target.value as Sector,
                            })
                          }
                          className="w-full rounded border border-[#D4D4D8] bg-white px-2 py-1 text-xs font-medium text-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white"
                        >
                          {SECTORS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="text-base text-[#0A0A0A] dark:text-[#F4F4F5]">
                        {project.sector}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-sm font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                      Client :
                    </h3>
                    <EditableText
                      as="div"
                      value={project.client}
                      onChange={(next) =>
                        onUpdateProject(project.id, {client: next})
                      }
                      editMode={editMode}
                      className="text-base text-[#0A0A0A] dark:text-[#F4F4F5]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6 border-t border-[#E4E4E7] pt-6 text-xs dark:border-[#27272A]">
                  <div className="space-y-1">
                    <div className="text-[#71717A] dark:text-[#A1A1AA]">
                      Credits
                    </div>
                    <EditableText
                      as="div"
                      value={project.credits}
                      onChange={(next) =>
                        onUpdateProject(project.id, {credits: next})
                      }
                      editMode={editMode}
                      className="text-sm text-[#3F3F46] dark:text-[#D4D4D8]"
                    />
                  </div>

                  <div className="space-y-1">
                    <div className="text-[#71717A] dark:text-[#A1A1AA]">
                      Year
                    </div>
                    <EditableText
                      as="div"
                      value={project.year}
                      onChange={(next) =>
                        onUpdateProject(project.id, {year: next})
                      }
                      editMode={editMode}
                      className="font-mono text-sm text-[#0A0A0A] tabular-nums dark:text-[#F4F4F5]"
                    />
                  </div>
                </div>

                {project.purchaseLinks && project.purchaseLinks.length > 0 && (
                  <div className="space-y-2.5 border-t border-[#E4E4E7] pt-6 dark:border-[#27272A]">
                    <div className="text-xs font-medium tracking-wider text-[#71717A] uppercase dark:text-[#A1A1AA]">
                      Published Edition · Available Online
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {project.purchaseLinks.map((link) => (
                        <a
                          key={link.label}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md border border-[#0A0A0A] bg-[#0A0A0A] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:border-[#D9232E] hover:bg-[#D9232E] dark:border-white dark:bg-white dark:text-[#09090B] dark:hover:border-[#D9232E] dark:hover:bg-[#D9232E] dark:hover:text-white"
                        >
                          <span>{link.label}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {editMode && (
                  <div className="grid grid-cols-1 gap-3 border-t border-[#E4E4E7] pt-4 sm:grid-cols-2 dark:border-[#27272A]">
                    <div className="space-y-1">
                      <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                        Archive Color Family
                      </div>
                      <select
                        value={project.colorFamily}
                        onChange={(e) =>
                          onUpdateProject(project.id, {
                            colorFamily: e.target.value as ArchiveColorId,
                          })
                        }
                        className="w-full rounded border border-[#D4D4D8] bg-white px-2 py-1 text-xs font-medium text-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white"
                      >
                        {ARCHIVE_COLORS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                        Behance URL (Optional)
                      </div>
                      <input
                        type="url"
                        value={project.behanceUrl || ''}
                        onChange={(e) =>
                          onUpdateProject(project.id, {
                            behanceUrl: e.target.value,
                          })
                        }
                        placeholder="https://www.behance.net/gallery/..."
                        className="w-full rounded border border-[#D4D4D8] bg-white px-2 py-1 text-xs text-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Seamless dzinrstudio-Style Visual Gallery Canvas */}
          <div className="space-y-4 lg:space-y-5">
            {project.blocks.map((block, index) => (
              <div key={block.id} className="relative">
                {editMode && (
                  <div className="mb-2.5 flex items-center justify-between rounded-lg bg-[#F6F6F4] px-3 py-1.5 text-xs text-[#52525B] dark:bg-[#141417] dark:text-[#A1A1AA]">
                    <span className="font-medium capitalize">
                      {block.type} block
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => moveBlock(index, -1)}
                        disabled={index === 0}
                        aria-label="Move block up"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4E4E7] bg-white text-[#0A0A0A] disabled:opacity-35 dark:border-[#27272A] dark:bg-[#18181B] dark:text-white"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveBlock(index, 1)}
                        disabled={index === project.blocks.length - 1}
                        aria-label="Move block down"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4E4E7] bg-white text-[#0A0A0A] disabled:opacity-35 dark:border-[#27272A] dark:bg-[#18181B] dark:text-white"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBlock(block.id)}
                        aria-label="Remove block"
                        className="inline-flex h-7 w-7 items-center justify-center rounded border border-[#E4E4E7] bg-white text-[#71717A] hover:border-[#D9232E] hover:text-[#D9232E] dark:border-[#27272A] dark:bg-[#18181B]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {block.type === 'image' && (
                  <figure className="space-y-2">
                    <div className="w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]">
                      <EditableMedia
                        src={block.imageUrl || ''}
                        alt={block.imageCaption || project.title}
                        title={project.title}
                        subtitle="Visual Plate"
                        artworkPreset={block.artworkPreset || 'swiss-grid'}
                        colorFamily={project.colorFamily}
                        editMode={editMode}
                        naturalAspect
                        onImageChange={(newSrc) =>
                          updateBlock(block.id, {imageUrl: newSrc})
                        }
                        className="w-full"
                      />
                    </div>
                    {(block.imageCaption || editMode) && (
                      <figcaption className="px-1">
                        <EditableText
                          as="p"
                          value={block.imageCaption || ''}
                          onChange={(next) =>
                            updateBlock(block.id, {imageCaption: next})
                          }
                          editMode={editMode}
                          placeholder="Add image caption (optional)..."
                          className="text-xs text-[#71717A] dark:text-[#A1A1AA]"
                        />
                      </figcaption>
                    )}
                  </figure>
                )}

                {block.type === 'diptych' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-5">
                    <figure className="space-y-2">
                      <div
                        className={`${
                          block.diptychAspect === '5/3'
                            ? 'aspect-[5/3]'
                            : block.diptychAspect === '4/3'
                              ? 'aspect-[4/3]'
                              : block.diptychAspect === '1/1'
                                ? 'aspect-square'
                                : block.diptychAspect === '3/4'
                                  ? 'aspect-[3/4]'
                                  : block.diptychAspect === '2/3'
                                    ? 'aspect-[2/3]'
                                    : 'aspect-[16/9]'
                        } w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]`}
                      >
                        <EditableMedia
                          src={block.imageUrl || ''}
                          alt={
                            block.imageCaption || `${project.title} left plate`
                          }
                          title={project.title}
                          subtitle="Plate A"
                          artworkPreset="swiss-grid"
                          colorFamily={project.colorFamily}
                          editMode={editMode}
                          onImageChange={(newSrc) =>
                            updateBlock(block.id, {imageUrl: newSrc})
                          }
                          className="h-full w-full"
                          compactControls
                        />
                      </div>
                      {(block.imageCaption || editMode) && (
                        <figcaption className="px-1">
                          <EditableText
                            as="p"
                            value={block.imageCaption || ''}
                            onChange={(next) =>
                              updateBlock(block.id, {imageCaption: next})
                            }
                            editMode={editMode}
                            placeholder="Add left plate caption (optional)..."
                            className="text-xs text-[#71717A] dark:text-[#A1A1AA]"
                          />
                        </figcaption>
                      )}
                    </figure>

                    <figure className="space-y-2">
                      <div
                        className={`${
                          block.diptychAspect === '5/3'
                            ? 'aspect-[5/3]'
                            : block.diptychAspect === '4/3'
                              ? 'aspect-[4/3]'
                              : block.diptychAspect === '1/1'
                                ? 'aspect-square'
                                : block.diptychAspect === '3/4'
                                  ? 'aspect-[3/4]'
                                  : block.diptychAspect === '2/3'
                                    ? 'aspect-[2/3]'
                                    : 'aspect-[16/9]'
                        } w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]`}
                      >
                        <EditableMedia
                          src={block.secondaryImageUrl || ''}
                          alt={
                            block.secondaryCaption ||
                            `${project.title} right plate`
                          }
                          title={project.title}
                          subtitle="Plate B"
                          artworkPreset="circular-kinetic"
                          colorFamily={project.colorFamily}
                          editMode={editMode}
                          onImageChange={(newSrc) =>
                            updateBlock(block.id, {secondaryImageUrl: newSrc})
                          }
                          className="h-full w-full"
                          compactControls
                        />
                      </div>
                      {(block.secondaryCaption || editMode) && (
                        <figcaption className="px-1">
                          <EditableText
                            as="p"
                            value={block.secondaryCaption || ''}
                            onChange={(next) =>
                              updateBlock(block.id, {secondaryCaption: next})
                            }
                            editMode={editMode}
                            placeholder="Add right plate caption (optional)..."
                            className="text-xs text-[#71717A] dark:text-[#A1A1AA]"
                          />
                        </figcaption>
                      )}
                    </figure>
                  </div>
                )}

                {block.type === 'triptych' && (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:gap-5">
                    {(
                      [
                        {
                          src: block.imageUrl || '',
                          caption: block.imageCaption || '',
                          imgKey: 'imageUrl',
                          capKey: 'imageCaption',
                          sub: 'Plate 01',
                        },
                        {
                          src: block.secondaryImageUrl || '',
                          caption: block.secondaryCaption || '',
                          imgKey: 'secondaryImageUrl',
                          capKey: 'secondaryCaption',
                          sub: 'Plate 02',
                        },
                        {
                          src: block.thirdImageUrl || '',
                          caption: block.thirdCaption || '',
                          imgKey: 'thirdImageUrl',
                          capKey: 'thirdCaption',
                          sub: 'Plate 03',
                        },
                      ] as const
                    ).map((slot) => (
                      <figure key={slot.imgKey} className="space-y-2">
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]">
                          <EditableMedia
                            src={slot.src}
                            alt={slot.caption || `${project.title} ${slot.sub}`}
                            title={project.title}
                            subtitle={slot.sub}
                            artworkPreset="swiss-grid"
                            colorFamily={project.colorFamily}
                            editMode={editMode}
                            onImageChange={(newSrc) =>
                              updateBlock(block.id, {[slot.imgKey]: newSrc})
                            }
                            className="h-full w-full"
                            compactControls
                          />
                        </div>
                        {(slot.caption || editMode) && (
                          <figcaption className="px-1">
                            <EditableText
                              as="p"
                              value={slot.caption}
                              onChange={(next) =>
                                updateBlock(block.id, {[slot.capKey]: next})
                              }
                              editMode={editMode}
                              placeholder="Add caption (optional)..."
                              className="text-xs text-[#71717A] dark:text-[#A1A1AA]"
                            />
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}

                {block.type === 'text' && (
                  <div className="mx-auto max-w-3xl space-y-3 py-10 lg:py-14">
                    <EditableText
                      as="h3"
                      value={block.heading || ''}
                      onChange={(next) =>
                        updateBlock(block.id, {heading: next})
                      }
                      editMode={editMode}
                      placeholder="Add section heading..."
                      className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl"
                    />
                    <EditableText
                      as="p"
                      value={block.body || ''}
                      onChange={(next) => updateBlock(block.id, {body: next})}
                      editMode={editMode}
                      multiline
                      placeholder="Write case study narrative..."
                      className="whitespace-pre-line text-base leading-relaxed text-[#3F3F46] dark:text-[#D4D4D8] lg:text-lg"
                    />
                  </div>
                )}

                {block.type === 'quote' && (
                  <blockquote className="mx-auto my-8 max-w-3xl border-y border-[#E4E4E7] py-10 text-center dark:border-[#27272A]">
                    <EditableText
                      as="p"
                      value={block.quote || ''}
                      onChange={(next) => updateBlock(block.id, {quote: next})}
                      editMode={editMode}
                      multiline
                      className="font-display text-2xl leading-snug font-medium tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl"
                    />
                    <EditableText
                      as="div"
                      value={block.attribution || ''}
                      onChange={(next) =>
                        updateBlock(block.id, {attribution: next})
                      }
                      editMode={editMode}
                      className="mt-4 text-xs font-medium text-[#71717A] dark:text-[#A1A1AA]"
                    />
                  </blockquote>
                )}
              </div>
            ))}
          </div>

          {/* Plug-and-Play Case Study Block & Brand Folder Importer */}
          {editMode && (
            <div className="mt-14 rounded-2xl border border-dashed border-[#D4D4D8] bg-[#F6F6F4] p-6 dark:border-[#3F3F46] dark:bg-[#121215]">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
                    Add Brand Presentation Slides & Mockups
                  </h3>
                  <p className="text-xs text-[#52525B] dark:text-[#A1A1AA]">
                    Import an entire brand folder or bulk-select Behance slides
                    to auto-lay full-width and diptych spreads.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    ref={bulkInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        void handleBulkImageUpload(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={folderInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    webkitdirectory=""
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files) {
                        void handleBulkImageUpload(e.target.files);
                      }
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-md border border-[#0A0A0A] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] transition-colors hover:bg-[#0A0A0A] hover:text-white dark:border-white dark:bg-[#18181B] dark:text-white dark:hover:bg-white dark:hover:text-[#09090B] whitespace-nowrap shrink-0"
                  >
                    <FolderUp className="h-4 w-4" />
                    <span>Import Brand Folder</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => bulkInputRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-md bg-[#D9232E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#B91C25] whitespace-nowrap shrink-0"
                  >
                    <Images className="h-4 w-4" />
                    <span>Bulk Upload Images</span>
                  </button>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => addBlock('image')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Full Image</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock('diptych')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  <span>2-Up Diptych</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock('triptych')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
                >
                  <Columns3 className="h-3.5 w-3.5" />
                  <span>3-Up Triptych</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock('text')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Editorial Text</span>
                </button>
                <button
                  type="button"
                  onClick={() => addBlock('quote')}
                  className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3.5 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
                >
                  <Quote className="h-3.5 w-3.5" />
                  <span>Client Quote</span>
                </button>
              </div>
            </div>
          )}

          {/* dzinrstudio-Style Related Projects Visual Strip */}
          {relatedProjects.length > 0 && (
            <div className="mt-16 border-t border-[#E4E4E7] pt-12 dark:border-[#27272A]">
              <h2 className="mb-6 font-display text-2xl font-medium tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-3xl">
                Related Projects
              </h2>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {relatedProjects.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProject(rel.id)}
                    className="group space-y-2.5 text-left"
                  >
                    <div className="aspect-video w-full overflow-hidden rounded-xl bg-[#F4F4F2] dark:bg-[#141417]">
                      <img
                        src={rel.coverImage}
                        alt={rel.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex items-baseline justify-between gap-2 px-0.5">
                      <span className="font-display text-base font-semibold text-[#0A0A0A] transition-colors group-hover:text-[#D9232E] dark:text-[#F4F4F5]">
                        {rel.title}
                      </span>
                      <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                        {rel.discipline}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Previous / Next Case Study Navigation */}
          {(prevProject || nextProject) && (
            <div className="mt-14 grid grid-cols-1 gap-6 border-t border-[#E4E4E7] pt-10 dark:border-[#27272A] sm:grid-cols-2">
              {prevProject && (
                <button
                  type="button"
                  onClick={() => onSelectProject(prevProject.id)}
                  className="group flex flex-col items-start gap-1 text-left"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#71717A] group-hover:text-[#D9232E] dark:text-[#A1A1AA]">
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Previous Project</span>
                  </span>
                  <span className="font-display text-xl font-semibold text-[#0A0A0A] group-hover:text-[#D9232E] dark:text-[#F4F4F5]">
                    {prevProject.title}
                  </span>
                </button>
              )}

              {nextProject && (
                <button
                  type="button"
                  onClick={() => onSelectProject(nextProject.id)}
                  className="group flex flex-col items-start gap-1 text-left sm:items-end sm:text-right"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-[#71717A] group-hover:text-[#D9232E] dark:text-[#A1A1AA]">
                    <span>Next Project</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-display text-xl font-semibold text-[#0A0A0A] group-hover:text-[#D9232E] dark:text-[#F4F4F5]">
                    {nextProject.title}
                  </span>
                </button>
              )}
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
