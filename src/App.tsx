import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence} from 'motion/react';
import {DEFAULT_PORTFOLIO_DATA} from './data/defaultPortfolio';
import {
  DesignPillar,
  FaqItem,
  PortfolioData,
  PricingTier,
  ProcessStep,
  Project,
  ServiceOffering,
  StudioInfo,
  TestimonialItem,
} from './types/portfolio';
import {
  clearPortfolioState,
  exportPortfolioJson,
  loadPortfolioState,
  mergePortfolioWithDefaults,
  savePortfolioState,
} from './utils/storage';
import {Header} from './components/Header';
import {EditToolbar} from './components/EditToolbar';
import {HeroSection} from './components/HeroSection';
import {WorkSection} from './components/WorkSection';
import {ServicesSection} from './components/ServicesSection';
import {AboutAndJournalSection} from './components/AboutAndJournalSection';
import {ContactFooter} from './components/ContactFooter';
import {CaseStudyModal} from './components/CaseStudyModal';
import {FloatingStudioDock} from './components/FloatingStudioDock';

const THEME_STORAGE_KEY = 'raund_studio_theme_v1';

function isPreviewEditHost(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('studio') === 'edit') return true;
  const host = window.location.hostname.toLowerCase();
  if (host === 'raund.in' || host === 'www.raund.in') return false;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.includes('ais-dev-') ||
    host.includes('ais-pre-') ||
    host.endsWith('.run.app')
  );
}

export default function App() {
  const [portfolio, setPortfolio] = useState<PortfolioData>(
    DEFAULT_PORTFOLIO_DATA
  );
  const [hydrated, setHydrated] = useState(false);
  const [studioToolsUnlocked, setStudioToolsUnlocked] =
    useState(isPreviewEditHost);
  const [editMode, setEditMode] = useState(isPreviewEditHost);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [preselectedService, setPreselectedService] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const saveTimerRef = useRef<number | null>(null);
  const hasUnsavedEditsRef = useRef(false);

  const setPortfolioAndMarkDirty = (
    updater: PortfolioData | ((prev: PortfolioData) => PortfolioData)
  ) => {
    hasUnsavedEditsRef.current = true;
    setPortfolio(updater);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage error
    }
  }, [theme]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'e'
      ) {
        event.preventDefault();
        setStudioToolsUnlocked(true);
        setEditMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    let mounted = true;
    loadPortfolioState().then((saved) => {
      if (
        mounted &&
        saved &&
        saved.studio &&
        Array.isArray(saved.studio.pricingTiers) &&
        Array.isArray(saved.projects)
      ) {
        const merged = mergePortfolioWithDefaults(
          saved,
          DEFAULT_PORTFOLIO_DATA
        );
        setPortfolio(merged);
        void savePortfolioState(merged);
      }
      if (mounted) setHydrated(true);
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !hasUnsavedEditsRef.current) return;
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      void savePortfolioState(portfolio).then(() => {
        setSaveStatus('Saved locally');
      });
    }, 100);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [portfolio, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const handleBeforeUnload = () => {
      if (hasUnsavedEditsRef.current) {
        void savePortfolioState(portfolio);
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [portfolio, hydrated]);

  const updateStudio = (patch: Partial<StudioInfo>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {...prev.studio, ...patch},
    }));
  };

  const updateMetric = (
    metricId: string,
    field: 'value' | 'label',
    next: string
  ) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        metrics: prev.studio.metrics.map((m) =>
          m.id === metricId ? {...m, [field]: next} : m
        ),
      },
    }));
  };

  const updateService = (id: string, patch: Partial<ServiceOffering>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        services: prev.studio.services.map((s) =>
          s.id === id ? {...s, ...patch} : s
        ),
      },
    }));
  };

  const updatePricing = (id: string, patch: Partial<PricingTier>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        pricingTiers: prev.studio.pricingTiers.map((tier) =>
          tier.id === id ? {...tier, ...patch} : tier
        ),
      },
    }));
  };

  const updateProcessStep = (id: string, patch: Partial<ProcessStep>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        processSteps: prev.studio.processSteps.map((step) =>
          step.id === id ? {...step, ...patch} : step
        ),
      },
    }));
  };

  const updateTestimonial = (id: string, patch: Partial<TestimonialItem>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        testimonials: prev.studio.testimonials.map((t) =>
          t.id === id ? {...t, ...patch} : t
        ),
      },
    }));
  };

  const updatePillar = (pillarId: string, patch: Partial<DesignPillar>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        designPillars: prev.studio.designPillars.map((p) =>
          p.id === pillarId ? {...p, ...patch} : p
        ),
      },
    }));
  };

  const updateFaq = (faqId: string, patch: Partial<FaqItem>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      studio: {
        ...prev.studio,
        faqs: prev.studio.faqs.map((f) =>
          f.id === faqId ? {...f, ...patch} : f
        ),
      },
    }));
  };

  const updateProject = (projectId: string, patch: Partial<Project>) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? {...p, ...patch} : p
      ),
    }));
  };

  const moveProject = (projectId: string, direction: 'left' | 'right') => {
    setPortfolioAndMarkDirty((prev) => {
      const idx = prev.projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return prev;
      const target = direction === 'left' ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.projects.length) return prev;
      const nextProjects = [...prev.projects];
      const [moved] = nextProjects.splice(idx, 1);
      nextProjects.splice(target, 0, moved);
      return {...prev, projects: nextProjects};
    });
  };

  const reorderProject = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    setPortfolioAndMarkDirty((prev) => {
      const fromIdx = prev.projects.findIndex((p) => p.id === sourceId);
      const toIdx = prev.projects.findIndex((p) => p.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const nextProjects = [...prev.projects];
      const [moved] = nextProjects.splice(fromIdx, 1);
      nextProjects.splice(toIdx, 0, moved);
      return {...prev, projects: nextProjects};
    });
  };

  const deleteProject = (projectId: string) => {
    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      projects: prev.projects.filter((p) => p.id !== projectId),
    }));
    if (activeProjectId === projectId) {
      setActiveProjectId(null);
    }
  };

  const addNewProject = () => {
    const newId = `project-${Date.now()}`;
    const newProject: Project = {
      id: newId,
      title: 'Untitled Brand Project',
      client: 'Client Name',
      discipline: 'Brand Identity',
      sector: 'Consumer Goods',
      year: String(new Date().getFullYear()),
      summary:
        'A concise one-line description of this brand commission. Click to edit inline.',
      overview:
        'Add the full brand strategy, visual rationale, and deliverables here. Use "Import Brand Folder" or "Bulk Upload Images" below to drop Behance presentation slides directly into this project.',
      deliverables: 'Logo Design · Brand Identity · Packaging · Guidelines',
      credits: `Brand Design: ${portfolio.studio.founderName} (${portfolio.studio.brandName})`,
      paletteSwatches: ['#0A0A0A', '#D9232E', '#F4F4F5'],
      coverImage: '',
      artworkPreset: 'circular-kinetic',
      colorFamily: 'vermilion',
      layoutSpan: 'standard',
      featuredInHero: false,
      blocks: [
        {
          id: `blk-${Date.now()}`,
          type: 'image',
          imageUrl: '',
          imageCaption:
            'Drop your first project slide here or click Import Brand Folder below.',
          artworkPreset: 'swiss-grid',
        },
      ],
    };

    setPortfolioAndMarkDirty((prev) => ({
      ...prev,
      projects: [newProject, ...prev.projects],
    }));
    setEditMode(true);
    setActiveProjectId(newId);
  };

  const handleSelectServiceForContact = (serviceName: string) => {
    setPreselectedService(serviceName);
    const el = document.getElementById('contact');
    el?.scrollIntoView({behavior: 'smooth'});
  };

  const handleResetDefaults = async () => {
    hasUnsavedEditsRef.current = false;
    await clearPortfolioState();
    setPortfolio(DEFAULT_PORTFOLIO_DATA);
    setConfirmResetOpen(false);
    setSaveStatus('Original RAUND content restored');
  };

  const featuredProjects = portfolio.projects.filter((p) => p.featuredInHero);
  const heroShowcaseList =
    featuredProjects.length > 0
      ? featuredProjects
      : portfolio.projects.slice(0, 5);

  const activeProject =
    portfolio.projects.find((p) => p.id === activeProjectId) || null;

  return (
    <div className="min-h-screen bg-white text-[#0A0A0A] transition-colors duration-200 dark:bg-[#09090B] dark:text-[#F4F4F5]">
      <Header
        brandName={portfolio.studio.brandName}
        logoWordmarkUrl={portfolio.studio.logoWordmarkUrl}
        logoWordmarkWhiteUrl={portfolio.studio.logoWordmarkWhiteUrl}
        theme={theme}
        editMode={editMode}
        showEditControl={studioToolsUnlocked || editMode}
        onToggleEditMode={() => setEditMode((prev) => !prev)}
      />

      {editMode && (
        <EditToolbar
          brandName={portfolio.studio.brandName}
          onBrandNameChange={(name) => updateStudio({brandName: name})}
          onAddProject={addNewProject}
          onExportJson={() => exportPortfolioJson(portfolio)}
          onImportJson={(imported) => {
            setPortfolioAndMarkDirty(imported);
            setSaveStatus('Portfolio JSON imported');
          }}
          onResetDefaults={() => setConfirmResetOpen(true)}
          saveStatus={saveStatus}
        />
      )}

      <main>
        <HeroSection
          studio={portfolio.studio}
          featuredProjects={heroShowcaseList}
          editMode={editMode}
          onUpdateStudio={updateStudio}
          onUpdateMetric={updateMetric}
          onUpdateProjectImage={(projectId, newSrc) =>
            updateProject(projectId, {coverImage: newSrc})
          }
          onOpenProject={setActiveProjectId}
        />

        <WorkSection
          projects={portfolio.projects}
          editMode={editMode}
          onOpenProject={setActiveProjectId}
          onUpdateProject={updateProject}
          onMoveProject={moveProject}
          onReorderProject={reorderProject}
          onDeleteProject={deleteProject}
          onAddProject={addNewProject}
        />

        <ServicesSection
          studio={portfolio.studio}
          editMode={editMode}
          onUpdateStudio={updateStudio}
          onUpdateService={updateService}
          onUpdatePricing={updatePricing}
          onUpdateProcessStep={updateProcessStep}
          onUpdateTestimonial={updateTestimonial}
          onSelectServiceForContact={handleSelectServiceForContact}
        />

        <AboutAndJournalSection
          studio={portfolio.studio}
          editMode={editMode}
          onUpdateStudio={updateStudio}
          onUpdatePillar={updatePillar}
        />

        <ContactFooter
          studio={portfolio.studio}
          theme={theme}
          editMode={editMode}
          preselectedService={preselectedService}
          onUpdateStudio={updateStudio}
          onUpdateFaq={updateFaq}
        />
      </main>

      <FloatingStudioDock
        theme={theme}
        onToggleTheme={() =>
          setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
        }
        editMode={editMode}
      />

      <AnimatePresence>
        {activeProject && (
          <CaseStudyModal
            key="raund-case-study-modal"
            project={activeProject}
            projects={portfolio.projects}
            editMode={editMode}
            showEditControl={studioToolsUnlocked || editMode}
            onClose={() => setActiveProjectId(null)}
            onSelectProject={setActiveProjectId}
            onUpdateProject={updateProject}
            onToggleEditMode={() => setEditMode((prev) => !prev)}
          />
        )}
      </AnimatePresence>

      {confirmResetOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Restore original RAUND portfolio content"
          onClick={() => setConfirmResetOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-6 text-[#0A0A0A] shadow-2xl dark:border dark:border-[#27272A] dark:bg-[#141417] dark:text-[#F4F4F5]"
          >
            <h3 className="font-display text-xl font-semibold">
              Restore original RAUND portfolio?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
              This resets your local edits and uploaded images back to the
              migrated RAUND studio showcase. Export your JSON first if you want
              a backup.
            </p>
            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="rounded-md border border-[#E4E4E7] px-4 py-2 text-xs font-medium text-[#0A0A0A] hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:text-[#F4F4F5] dark:hover:border-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleResetDefaults()}
                className="rounded-md bg-[#D9232E] px-4 py-2 text-xs font-medium text-white hover:bg-[#B91C25]"
              >
                Restore Defaults
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
