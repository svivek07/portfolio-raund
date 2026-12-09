import React, {useRef} from 'react';
import {Download, Plus, RotateCcw, Upload} from 'lucide-react';
import {PortfolioData} from '../types/portfolio';

interface EditToolbarProps {
  brandName: string;
  onBrandNameChange: (name: string) => void;
  onAddProject: () => void;
  onExportJson: () => void;
  onImportJson: (data: PortfolioData) => void;
  onResetDefaults: () => void;
  saveStatus: string;
}

export function EditToolbar({
  brandName,
  onBrandNameChange,
  onAddProject,
  onExportJson,
  onImportJson,
  onResetDefaults,
  saveStatus,
}: EditToolbarProps) {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result as string) as PortfolioData;
        if (parsed && parsed.studio && Array.isArray(parsed.projects)) {
          onImportJson(parsed);
        }
      } catch {
        // Ignore malformed JSON silently
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="border-b border-[#E4E4E7] bg-[#F6F6F4] dark:border-[#27272A] dark:bg-[#121215]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-6 py-3 lg:px-12">
        <div className="flex flex-wrap items-center gap-4 text-xs text-[#52525B] dark:text-[#A1A1AA]">
          <span className="font-semibold text-[#D9232E]">Studio Edit Mode</span>
          <span aria-hidden="true">·</span>
          <span>
            Click any text to edit inline, or drag and drop images onto any
            frame.
          </span>
          <span aria-hidden="true">·</span>
          <label className="inline-flex items-center gap-2 text-[#0A0A0A] dark:text-[#F4F4F5]">
            <span className="text-[#52525B] dark:text-[#A1A1AA]">
              Wordmark:
            </span>
            <input
              type="text"
              value={brandName}
              onChange={(e) => onBrandNameChange(e.target.value)}
              className="w-28 rounded border border-[#D4D4D8] bg-white px-2 py-1 text-xs font-semibold text-[#0A0A0A] focus:border-[#D9232E] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-white"
            />
          </label>
          {saveStatus && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                {saveStatus}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={onAddProject}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Project</span>
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D4D4D8] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] transition-colors hover:border-[#D9232E] hover:text-[#D9232E] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#A1A1AA] dark:hover:border-[#D9232E] dark:hover:text-[#D9232E] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
