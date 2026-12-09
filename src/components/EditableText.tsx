import React, {useEffect, useRef, useState} from 'react';

interface EditableTextProps {
  value: string;
  onChange: (nextValue: string) => void;
  editMode: boolean;
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p' | 'span' | 'div';
  multiline?: boolean;
  className?: string;
  placeholder?: string;
  ariaLabel?: string;
}

export function EditableText({
  value,
  onChange,
  editMode,
  as = 'span',
  multiline = false,
  className = '',
  placeholder = 'Click to edit...',
  ariaLabel,
}: EditableTextProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  useEffect(() => {
    if (!editMode) {
      setIsEditing(false);
    }
  }, [editMode]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      const len = inputRef.current.value.length;
      inputRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  const commit = () => {
    setIsEditing(false);
    const trimmed = draft.trim();
    if (trimmed !== value) {
      onChange(trimmed || value);
    }
  };

  const cancel = () => {
    setDraft(value);
    setIsEditing(false);
  };

  if (editMode && isEditing) {
    if (multiline) {
      return (
        <textarea
          ref={(el) => {
            inputRef.current = el;
          }}
          value={draft}
          aria-label={ariaLabel || 'Edit text'}
          rows={Math.max(2, Math.min(8, Math.ceil(draft.length / 55)))}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              cancel();
            }
          }}
          onClick={(e) => e.stopPropagation()}
          placeholder={placeholder}
          className={`w-full resize-y rounded-md bg-white/95 px-2.5 py-1.5 text-[#0A0A0A] shadow-sm ring-2 ring-[#D9232E] focus:outline-none dark:bg-[#18181B] dark:text-[#F4F4F5] ${className}`}
        />
      );
    }

    return (
      <input
        ref={(el) => {
          inputRef.current = el;
        }}
        type="text"
        value={draft}
        aria-label={ariaLabel || 'Edit text'}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            cancel();
          }
        }}
        onClick={(e) => e.stopPropagation()}
        placeholder={placeholder}
        className={`w-full rounded-md bg-white/95 px-2 py-0.5 text-[#0A0A0A] shadow-sm ring-2 ring-[#D9232E] focus:outline-none dark:bg-[#18181B] dark:text-[#F4F4F5] ${className}`}
      />
    );
  }

  const Tag = as;

  if (!editMode) {
    return <Tag className={className}>{value}</Tag>;
  }

  return (
    <Tag
      role="button"
      tabIndex={0}
      title="Click to edit text"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditing(true);
      }}
      onKeyDown={(e: React.KeyboardEvent) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          setIsEditing(true);
        }
      }}
      className={`cursor-text rounded transition-shadow duration-150 hover:ring-1 hover:ring-[#D9232E]/60 hover:ring-offset-2 focus-visible:ring-2 focus-visible:ring-[#D9232E] ${className}`}
    >
      {value || placeholder}
    </Tag>
  );
}
