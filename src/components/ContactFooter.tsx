import React, {useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import Cal, {getCalApi} from '@calcom/embed-react';
import {
  ArrowUp,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  Clock,
  Loader2,
  MessageCircle,
  Send,
  Sparkles,
  Video,
} from 'lucide-react';
import {FaqItem, StudioInfo} from '../types/portfolio';
import {EditableText} from './EditableText';

const CAL_BOOKING_URL = 'https://cal.com/raund-888/30min';
const CAL_LINK = 'raund-888/30min';
const CAL_NAMESPACE = 'raund-discovery';

interface CalBookingConfirmation {
  attendeeName: string;
  attendeeEmail: string;
  formattedTime: string;
  videoCallUrl: string;
  title: string;
}

function formatCalDateTime(iso?: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}

function extractCalBookingDetails(payload: unknown): CalBookingConfirmation {
  const root = (payload ?? {}) as Record<string, unknown>;
  const data = (root.data ?? root) as Record<string, unknown>;
  const booking = (data.booking ?? {}) as Record<string, unknown>;
  const attendees =
    (data.attendees as Array<Record<string, unknown>> | undefined) ||
    (booking.attendees as Array<Record<string, unknown>> | undefined) ||
    [];
  const firstAttendee = attendees[0] ?? {};
  const responses = (data.responses ?? booking.responses ?? {}) as Record<
    string,
    {value?: string} | string | undefined
  >;
  const readResp = (key: string): string => {
    const val = responses[key];
    if (typeof val === 'string') return val;
    if (val && typeof val === 'object' && typeof val.value === 'string') {
      return val.value;
    }
    return '';
  };

  const attendeeName = String(
    firstAttendee.name ||
      readResp('name') ||
      data.organizerName ||
      ''
  ).trim();
  const attendeeEmail = String(
    firstAttendee.email || readResp('email') || ''
  ).trim();
  const rawStart = String(
    data.startTime ||
      data.date ||
      booking.startTime ||
      ''
  ).trim();
  const meta = (data.metadata ?? booking.metadata ?? {}) as Record<
    string,
    unknown
  >;
  const videoCallUrl = String(
    data.videoCallUrl || meta.videoCallUrl || ''
  ).trim();
  const title = String(
    data.title || booking.title || 'RAUND Discovery Call'
  ).trim();

  return {
    attendeeName,
    attendeeEmail,
    formattedTime: formatCalDateTime(rawStart),
    videoCallUrl,
    title,
  };
}

const WEB3FORMS_KEY =
  (import.meta.env.VITE_WEB3FORMS_KEY as string | undefined)?.trim() ||
  'b1de2e14-83d5-4218-acd8-8bb28aaffb46';

const CELEBRATION_CONFETTI = [
  {x: -135, y: 155, r: 220, color: '#D9232E', w: 9, h: 4, round: false, delay: 0.05},
  {x: -108, y: 195, r: -180, color: '#F59E0B', w: 6, h: 6, round: true, delay: 0.1},
  {x: -82, y: 135, r: 310, color: '#FFFFFF', w: 8, h: 3, round: false, delay: 0.02},
  {x: -58, y: 215, r: -260, color: '#D9232E', w: 5, h: 5, round: true, delay: 0.16},
  {x: -36, y: 165, r: 190, color: '#3B82F6', w: 9, h: 4, round: false, delay: 0.08},
  {x: -14, y: 205, r: -145, color: '#F59E0B', w: 7, h: 3, round: false, delay: 0.12},
  {x: 16, y: 185, r: 275, color: '#D9232E', w: 6, h: 6, round: true, delay: 0.04},
  {x: 42, y: 220, r: -290, color: '#FFFFFF', w: 9, h: 4, round: false, delay: 0.14},
  {x: 68, y: 148, r: 170, color: '#F59E0B', w: 8, h: 3, round: false, delay: 0.07},
  {x: 96, y: 200, r: -210, color: '#D9232E', w: 10, h: 4, round: false, delay: 0.11},
  {x: 124, y: 160, r: 320, color: '#3B82F6', w: 5, h: 5, round: true, delay: 0.06},
  {x: 148, y: 190, r: -240, color: '#F59E0B', w: 8, h: 3, round: false, delay: 0.15},
  {x: -120, y: 95, r: 150, color: '#F59E0B', w: 7, h: 3, round: false, delay: 0.18},
  {x: -64, y: 88, r: -200, color: '#D9232E', w: 6, h: 6, round: true, delay: 0.09},
  {x: 60, y: 92, r: 230, color: '#D9232E', w: 8, h: 3, round: false, delay: 0.13},
  {x: 118, y: 102, r: -175, color: '#FFFFFF', w: 5, h: 5, round: true, delay: 0.19},
  {x: -90, y: 245, r: 340, color: '#3B82F6', w: 7, h: 3, round: false, delay: 0.22},
  {x: 86, y: 240, r: -310, color: '#D9232E', w: 8, h: 4, round: false, delay: 0.2},
];

interface ContactFooterProps {
  studio: StudioInfo;
  theme: 'light' | 'dark';
  editMode: boolean;
  preselectedService: string;
  onUpdateStudio: (patch: Partial<StudioInfo>) => void;
  onUpdateFaq: (faqId: string, patch: Partial<FaqItem>) => void;
}

const SERVICE_OPTIONS = [
  'Logo Design',
  'Brand Identity',
  'Packaging Design',
  'Complete Branding Suite',
];

export function ContactFooter({
  studio,
  theme,
  editMode,
  preselectedService,
  onUpdateStudio,
  onUpdateFaq,
}: ContactFooterProps) {
  const [contactMode, setContactMode] = useState<'call' | 'brief'>('call');
  const [calBooking, setCalBooking] = useState<CalBookingConfirmation | null>(
    null
  );
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<string>(SERVICE_OPTIONS[0]);
  const [socialLink, setSocialLink] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    studio.faqs[0]?.id || null
  );
  const [footerLogoFailed, setFooterLogoFailed] = useState(false);
  const formCardRef = useRef<HTMLDivElement | null>(null);
  const calCardRef = useRef<HTMLDivElement | null>(null);
  const calListenersBoundRef = useRef(false);
  const calScrolledRef = useRef(false);

  const triggerCalCelebration = (rawPayload: unknown) => {
    const parsed = extractCalBookingDetails(rawPayload);
    setCalBooking((prev) => {
      if (!prev) return parsed;
      return {
        attendeeName: prev.attendeeName || parsed.attendeeName,
        attendeeEmail: prev.attendeeEmail || parsed.attendeeEmail,
        formattedTime: prev.formattedTime || parsed.formattedTime,
        videoCallUrl: prev.videoCallUrl || parsed.videoCallUrl,
        title:
          prev.title && prev.title !== 'RAUND Discovery Call'
            ? prev.title
            : parsed.title,
      };
    });
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const cal = await getCalApi({namespace: CAL_NAMESPACE});
        if (!active) return;

        cal('ui', {
          theme,
          cssVarsPerTheme: {
            light: {'cal-brand': '#0A0A0A'},
            dark: {'cal-brand': '#FFFFFF'},
          },
          hideEventTypeDetails: false,
          layout: 'month_view',
        });

        if (!calListenersBoundRef.current) {
          calListenersBoundRef.current = true;
          const onBooked = (event: {detail?: unknown}) => {
            triggerCalCelebration(event?.detail);
          };
          const onAnyCalEvent = (event: {detail?: Record<string, unknown>}) => {
            const detail = event?.detail;
            if (!detail || typeof detail !== 'object') return;
            const typeStr = String(
              detail.type || detail.fullType || ''
            ).toLowerCase();
            if (typeStr.includes('bookingsuccessful')) {
              triggerCalCelebration(detail);
              return;
            }
            if (typeStr.includes('routechanged')) {
              const routeData = detail.data as Record<string, unknown> | string | undefined;
              const routeStr =
                typeof routeData === 'string'
                  ? routeData
                  : String(routeData?.url || routeData?.path || routeData?.route || '');
              if (/\/booking\/[^/?#]+/i.test(routeStr)) {
                triggerCalCelebration(detail);
              }
            }
          };
          cal('on', {
            action: 'bookingSuccessfulV2',
            callback: onBooked,
          });
          cal('on', {
            action: 'bookingSuccessful',
            callback: onBooked,
          });
          cal('on', {
            action: '*',
            callback: onAnyCalEvent,
          });
        }
      } catch {
        // Ignore transient embed init issues; window listeners below still catch booking events
      }
    })();

    return () => {
      active = false;
    };
  }, [theme]);

  // Direct window postMessage + Cal CustomEvent listeners (immune to namespace/StrictMode races)
  useEffect(() => {
    const isBookingSuccessPayload = (payload: Record<string, unknown>): boolean => {
      const candidates = [
        payload.type,
        payload.fullType,
        payload.action,
        payload.method,
      ]
        .filter((v): v is string => typeof v === 'string')
        .map((v) => v.toLowerCase());

      if (candidates.some((c) => c.includes('bookingsuccessful'))) {
        return true;
      }

      if (candidates.some((c) => c.includes('routechanged'))) {
        const d = payload.data as Record<string, unknown> | string | undefined;
        const routeStr =
          typeof d === 'string'
            ? d
            : String(d?.url || d?.path || d?.route || d?.pathname || '');
        if (/\/booking\/[^/?#]+/i.test(routeStr)) {
          return true;
        }
      }
      return false;
    };

    const handleWindowMessage = (event: MessageEvent) => {
      if (
        typeof event.origin === 'string' &&
        !event.origin.toLowerCase().includes('cal.com')
      ) {
        return;
      }
      let payload: unknown = event.data;
      if (typeof payload === 'string') {
        try {
          payload = JSON.parse(payload);
        } catch {
          return;
        }
      }
      if (!payload || typeof payload !== 'object') return;
      if (isBookingSuccessPayload(payload as Record<string, unknown>)) {
        triggerCalCelebration(payload);
      }
    };

    const handleCalCustomEvent = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (detail && typeof detail === 'object') {
        if (
          event.type.toLowerCase().includes('bookingsuccessful') ||
          isBookingSuccessPayload(detail as Record<string, unknown>)
        ) {
          triggerCalCelebration(detail);
        }
      }
    };

    const customEventNames = [
      `CAL:${CAL_NAMESPACE}:bookingSuccessfulV2`,
      `CAL:${CAL_NAMESPACE}:bookingSuccessful`,
      `CAL:${CAL_NAMESPACE}:*`,
      'CAL::bookingSuccessfulV2',
      'CAL::bookingSuccessful',
      'CAL::*',
    ];

    window.addEventListener('message', handleWindowMessage);
    customEventNames.forEach((name) =>
      window.addEventListener(name, handleCalCustomEvent)
    );

    return () => {
      window.removeEventListener('message', handleWindowMessage);
      customEventNames.forEach((name) =>
        window.removeEventListener(name, handleCalCustomEvent)
      );
    };
  }, []);

  useEffect(() => {
    if (calBooking && !calScrolledRef.current && calCardRef.current) {
      calScrolledRef.current = true;
      calCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
    if (!calBooking) {
      calScrolledRef.current = false;
    }
  }, [calBooking]);

  useEffect(() => {
    if (preselectedService) {
      setService(preselectedService);
      setSubmitted(false);
      setContactMode('brief');
    }
  }, [preselectedService]);

  useEffect(() => {
    if (submitted && formCardRef.current) {
      formCardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [submitted]);

  const targetEmail = (studio.email || 'raund.co@gmail.com').trim();
  const subjectLine = `New ${service} Brief — ${name.trim()}${
    company.trim() ? ` (${company.trim()})` : ''
  }`;

  const formattedBriefBody = [
    `Hi ${studio.founderName},`,
    '',
    `New project inquiry from ${studio.brandName}:`,
    `• Name: ${name.trim()}`,
    `• Email: ${email.trim()}`,
    `• Company: ${company.trim() || 'Not specified'}`,
    `• Phone / WhatsApp: ${phone.trim() || 'Not specified'}`,
    `• Service: ${service}`,
    `• Website / Social: ${socialLink.trim() || 'Not specified'}`,
    '',
    'Project Brief:',
    message.trim(),
  ].join('\n');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !name.trim() || !email.trim() || !message.trim()) return;

    setSubmitting(true);
    setSubmitError('');

    if (WEB3FORMS_KEY) {
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: subjectLine,
            from_name: `${name.trim()} (${studio.brandName} Portfolio)`,
            replyto: email.trim(),
            name: name.trim(),
            email: email.trim(),
            company: company.trim() || 'Not specified',
            phone: phone.trim() || 'Not specified',
            service,
            social_link: socialLink.trim() || 'Not specified',
            message: message.trim(),
          }),
        });
        const result = (await response.json()) as {success?: boolean};
        if (!response.ok || !result.success) {
          throw new Error('Submission failed');
        }
      } catch {
        setSubmitError(
          `Could not send right now—please try again or reach out directly on WhatsApp or ${targetEmail}.`
        );
        setSubmitting(false);
        return;
      }
    }

    setSubmitted(true);
    setSubmitting(false);
  };

  const firstName = name.trim().split(/\s+/)[0] || 'there';
  const whatsappDigits = studio.phone.replace(/[^\d]/g, '');
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        formattedBriefBody
      )}`
    : '';

  const calFirstName =
    calBooking?.attendeeName.split(/\s+/)[0] || '';
  const calWhatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hi ${studio.founderName}, I just booked a RAUND Discovery Call${
          calBooking?.formattedTime ? ` for ${calBooking.formattedTime}` : ''
        }. Looking forward to connecting!`
      )}`
    : '';

  const renderStudioChannels = (layout: 'stacked' | 'strip') => (
    <div
      className={
        layout === 'strip'
          ? 'grid grid-cols-1 gap-6 pt-8 sm:grid-cols-2 lg:grid-cols-4'
          : 'grid grid-cols-1 gap-6 border-t border-[#D6D6D2] pt-8 dark:border-[#27272A] sm:grid-cols-2'
      }
    >
      <div className="space-y-1">
        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Studio Lead
        </div>
        <div className="text-sm font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
          {studio.founderName}
        </div>
        {layout === 'strip' && (
          <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
            {studio.location}
          </div>
        )}
      </div>

      {layout === 'stacked' && (
        <div className="space-y-1">
          <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
            Location
          </div>
          <EditableText
            as="div"
            value={studio.location}
            onChange={(next) => onUpdateStudio({location: next})}
            editMode={editMode}
            className="text-sm text-[#0A0A0A] dark:text-[#F4F4F5]"
          />
        </div>
      )}

      <div className="space-y-1">
        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Direct Email
        </div>
        {editMode ? (
          <EditableText
            as="div"
            value={studio.email}
            onChange={(next) => onUpdateStudio({email: next})}
            editMode={editMode}
            className="text-sm font-medium text-[#0A0A0A] dark:text-[#F4F4F5]"
          />
        ) : (
          <a
            href={`mailto:${studio.email}`}
            className="inline-block text-sm font-medium text-[#0A0A0A] transition-colors hover:text-[#D9232E] dark:text-[#F4F4F5]"
          >
            {studio.email}
          </a>
        )}
      </div>

      <div className="space-y-1">
        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Phone / WhatsApp
        </div>
        {editMode ? (
          <EditableText
            as="div"
            value={studio.phone}
            onChange={(next) => onUpdateStudio({phone: next})}
            editMode={editMode}
            className="font-mono text-sm text-[#0A0A0A] tabular-nums dark:text-[#F4F4F5]"
          />
        ) : (
          <a
            href={`tel:${studio.phone.replace(/\s+/g, '')}`}
            className="inline-block font-mono text-sm text-[#0A0A0A] tabular-nums transition-colors hover:text-[#D9232E] dark:text-[#F4F4F5]"
          >
            {studio.phone}
          </a>
        )}
      </div>

      <div
        className={
          layout === 'strip' ? 'space-y-1' : 'space-y-1 sm:col-span-2'
        }
      >
        <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
          Social Channels
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-1 text-sm font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
          <a
            href={studio.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#D9232E]"
          >
            <span>
              {layout === 'strip'
                ? 'Instagram'
                : `Instagram (${studio.instagramHandle})`}
            </span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          {studio.behanceHandle && (
            <a
              href={
                studio.behanceHandle.startsWith('http')
                  ? studio.behanceHandle
                  : `https://www.${studio.behanceHandle}`
              }
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#D9232E]"
            >
              <span>Behance</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          )}
          <a
            href={studio.linkedinUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#D9232E]"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <section
        id="contact"
        className="bg-[#ECECE8] py-16 dark:bg-[#09090B] lg:py-24"
      >
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          {/* Contact Header + 2-Tab Mode Switcher */}
          <div className="flex flex-col justify-between gap-8 pb-10 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-4">
              <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>Let’s Connect</span>
                <span aria-hidden="true">·</span>
                <span>{studio.location}</span>
              </div>

              <EditableText
                as="h2"
                value={studio.contactHeadline}
                onChange={(next) => onUpdateStudio({contactHeadline: next})}
                editMode={editMode}
                multiline
                className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-4xl"
              />

              <EditableText
                as="p"
                value={studio.contactLead}
                onChange={(next) => onUpdateStudio({contactLead: next})}
                editMode={editMode}
                multiline
                className="text-base leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
              />
            </div>

            {/* Mode Toggle: Book a Discovery Call vs Send a Project Brief */}
            <div
              role="tablist"
              aria-label="Contact options"
              className="inline-flex w-full shrink-0 items-center rounded-xl border border-[#CBCBC5] bg-[#DFDFDA] p-1 dark:border-[#27272A] dark:bg-[#121215] sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={contactMode === 'call'}
                onClick={() => setContactMode('call')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
                  contactMode === 'call'
                    ? 'bg-[#0A0A0A] text-white shadow-xs dark:bg-white dark:text-[#09090B]'
                    : 'text-[#52525B] hover:text-[#0A0A0A] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>Book a Discovery Call</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={contactMode === 'brief'}
                onClick={() => setContactMode('brief')}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
                  contactMode === 'brief'
                    ? 'bg-[#0A0A0A] text-white shadow-xs dark:bg-white dark:text-[#09090B]'
                    : 'text-[#52525B] hover:text-[#0A0A0A] dark:text-[#A1A1AA] dark:hover:text-white'
                }`}
              >
                <Send className="h-3.5 w-3.5 shrink-0" />
                <span>Send a Brief</span>
              </button>
            </div>
          </div>

          <div className="border-b border-[#D0D0CA] pb-16 dark:border-[#27272A]">
            {contactMode === 'call' ? (
              <div>
                {/* Full-width 3-column Cal.com Discovery Call Scheduler + 360° Celebration */}
                <div
                  ref={calCardRef}
                  className="overflow-hidden rounded-2xl border border-[#D0D0CA] bg-white shadow-[0_8px_28px_-10px_rgba(10,10,10,0.09)] dark:border-[#27272A] dark:bg-[#101013] dark:shadow-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DFDFDA] bg-[#F7F7F5] px-5 py-3.5 dark:border-[#27272A] dark:bg-[#141417]">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#52525B] dark:text-[#A1A1AA]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                        <span className="h-2 w-2 rounded-full bg-[#D9232E]" />
                        <span>
                          {calBooking
                            ? 'Discovery Call Confirmed'
                            : 'Step 1: Pick Date & Time'}
                        </span>
                      </span>
                      {!calBooking && (
                        <>
                          <span aria-hidden="true">→</span>
                          <span>Step 2: Share Your Brand Details</span>
                        </>
                      )}
                      <span aria-hidden="true" className="hidden sm:inline">
                        ·
                      </span>
                      <span className="hidden items-center gap-1 sm:inline-flex">
                        <Video className="h-3.5 w-3.5" />
                        <span>30 min · Google Meet</span>
                      </span>
                    </div>
                    <a
                      href={CAL_BOOKING_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#52525B] transition-colors hover:text-[#D9232E] dark:text-[#A1A1AA] dark:hover:text-white"
                    >
                      <span>Open full page</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>

                  <AnimatePresence mode="wait">
                    {calBooking ? (
                      <motion.div
                        key="cal-booking-success"
                        initial={{opacity: 0, y: 20, scale: 0.97}}
                        animate={{opacity: 1, y: 0, scale: 1}}
                        exit={{opacity: 0, y: -12}}
                        transition={{duration: 0.45, ease: [0.22, 1, 0.36, 1]}}
                        className="relative flex flex-col items-center justify-center gap-6 overflow-hidden bg-white px-6 py-12 text-center dark:bg-[#121215] sm:px-10 sm:py-16"
                      >
                        {/* Ambient radial vermilion glow behind emblem */}
                        <motion.div
                          aria-hidden="true"
                          initial={{opacity: 0, scale: 0.6}}
                          animate={{
                            opacity: [0, 0.35, 0.16],
                            scale: [0.6, 1.25, 1],
                          }}
                          transition={{duration: 1.6, ease: 'easeOut'}}
                          className="pointer-events-none absolute top-8 h-44 w-44 rounded-full bg-[#D9232E] blur-3xl"
                        />

                        {/* Bespoke RAUND 360° Living Orbital Emblem + Geometric Confetti */}
                        <div className="relative flex h-28 w-28 items-center justify-center">
                          {CELEBRATION_CONFETTI.map((piece, idx) => (
                            <motion.span
                              key={idx}
                              aria-hidden="true"
                              initial={{
                                x: 0,
                                y: 0,
                                scale: 0,
                                rotate: 0,
                                opacity: 0,
                              }}
                              animate={{
                                x: [0, piece.x * 0.72, piece.x],
                                y: [0, -56 - (idx % 4) * 14, piece.y],
                                scale: [0, 1.2, 1, 0],
                                rotate: [0, piece.r * 0.6, piece.r],
                                opacity: [0, 1, 0.95, 0],
                              }}
                              transition={{
                                duration: 2.35,
                                delay: piece.delay,
                                ease: [0.18, 0.88, 0.32, 1],
                              }}
                              className="pointer-events-none absolute z-20"
                              style={{
                                width: piece.w,
                                height: piece.h,
                                borderRadius: piece.round ? '9999px' : '2px',
                                backgroundColor: piece.color,
                              }}
                            />
                          ))}

                          <motion.span
                            aria-hidden="true"
                            initial={{scale: 0.55, opacity: 0.85}}
                            animate={{scale: 2.1, opacity: 0}}
                            transition={{
                              duration: 1.4,
                              repeat: Infinity,
                              repeatDelay: 2.2,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="pointer-events-none absolute h-16 w-16 rounded-full border-2 border-[#D9232E]"
                          />
                          <motion.span
                            aria-hidden="true"
                            initial={{scale: 0.65, opacity: 0.5}}
                            animate={{scale: 2.55, opacity: 0}}
                            transition={{
                              duration: 1.7,
                              delay: 0.2,
                              repeat: Infinity,
                              repeatDelay: 1.9,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="pointer-events-none absolute h-16 w-16 rounded-full border border-[#D9232E]/50"
                          />

                          <motion.svg
                            viewBox="0 0 112 112"
                            className="pointer-events-none absolute inset-0 h-28 w-28 text-[#0A0A0A]/25 dark:text-white/25"
                            animate={{rotate: 360}}
                            transition={{
                              duration: 18,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                            aria-hidden="true"
                          >
                            <circle
                              cx="56"
                              cy="56"
                              r="50"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.25"
                              strokeDasharray="5 6"
                            />
                          </motion.svg>

                          <motion.div
                            aria-hidden="true"
                            animate={{rotate: -360}}
                            transition={{
                              duration: 6.5,
                              repeat: Infinity,
                              ease: 'linear',
                            }}
                            className="pointer-events-none absolute inset-0"
                          >
                            <span className="absolute top-[3px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#D9232E] shadow-sm shadow-[#D9232E]" />
                          </motion.div>

                          <motion.div
                            initial={{scale: 0.35, rotate: -22}}
                            animate={{scale: 1, rotate: 0}}
                            transition={{
                              type: 'spring',
                              stiffness: 280,
                              damping: 16,
                              delay: 0.06,
                            }}
                            className="relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#D9232E] text-white shadow-xl shadow-[#D9232E]/35"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              className="h-8 w-8"
                              aria-hidden="true"
                            >
                              <motion.path
                                d="M5 12.75L9.75 17.5L19 7.5"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                initial={{pathLength: 0}}
                                animate={{pathLength: 1}}
                                transition={{
                                  duration: 0.55,
                                  delay: 0.25,
                                  ease: [0.22, 1, 0.36, 1],
                                }}
                              />
                            </svg>
                          </motion.div>
                        </div>

                        <motion.div
                          initial={{opacity: 0, y: 14}}
                          animate={{opacity: 1, y: 0}}
                          transition={{duration: 0.5, delay: 0.22}}
                          className="max-w-xl space-y-3"
                        >
                          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D9232E]/25 bg-[#D9232E]/10 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-[#D9232E] uppercase">
                            <Sparkles className="h-3.5 w-3.5" />
                            <span>
                              360° Perspective Unlocked · Call Scheduled
                            </span>
                          </div>
                          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] sm:text-3xl">
                            {calFirstName
                              ? `Bravo, ${calFirstName} — your discovery call is locked in.`
                              : 'You’re locked in — your brand’s next chapter starts now.'}
                          </h3>
                          <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-base">
                            Your 30-minute{' '}
                            <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                              {calBooking.title}
                            </span>{' '}
                            with{' '}
                            <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                              {studio.founderName}
                            </span>{' '}
                            is confirmed. A calendar invite and Google Meet link
                            have been sent
                            {calBooking.attendeeEmail ? (
                              <>
                                {' '}
                                to{' '}
                                <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                                  {calBooking.attendeeEmail}
                                </span>
                              </>
                            ) : (
                              ' to your inbox'
                            )}
                            .
                          </p>
                        </motion.div>

                        {calBooking.formattedTime && (
                          <motion.div
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            transition={{duration: 0.4, delay: 0.3}}
                            className="inline-flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-xl border border-[#D6D6D2] bg-white px-4 py-2.5 text-xs font-medium text-[#0A0A0A] dark:border-[#27272A] dark:bg-[#18181B] dark:text-[#F4F4F5]"
                          >
                            <span className="inline-flex items-center gap-1.5">
                              <Clock className="h-3.5 w-3.5 text-[#D9232E]" />
                              <span>{calBooking.formattedTime}</span>
                            </span>
                            <span
                              aria-hidden="true"
                              className="text-[#A1A1AA]"
                            >
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-[#52525B] dark:text-[#A1A1AA]">
                              <Video className="h-3.5 w-3.5" />
                              <span>30 min · Google Meet</span>
                            </span>
                          </motion.div>
                        )}

                        <motion.div
                          initial={{opacity: 0, y: 14}}
                          animate={{opacity: 1, y: 0}}
                          transition={{duration: 0.45, delay: 0.36}}
                          className="relative w-full max-w-2xl border-y border-[#D6D6D2] py-5 text-left dark:border-[#27272A]"
                        >
                          <motion.div
                            aria-hidden="true"
                            initial={{scaleX: 0}}
                            animate={{scaleX: 1}}
                            transition={{
                              duration: 0.9,
                              delay: 0.45,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="absolute top-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#D9232E] via-[#F59E0B] to-[#D9232E]/20"
                          />
                          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {[
                              {
                                step: '01 · CONFIRMED',
                                title: 'Invite Sent',
                                desc: 'Google Calendar & Meet link emailed',
                                active: true,
                              },
                              {
                                step: '02 · BEFORE WE MEET',
                                title: 'Studio Prep',
                                desc: 'Reviewing your brand notes & goals',
                                active: false,
                              },
                              {
                                step: '03 · LIVE SESSION',
                                title: '30-Min Brand Read',
                                desc: 'Clear direction on logo, identity & scope',
                                active: false,
                              },
                            ].map((item, idx) => (
                              <motion.div
                                key={item.step}
                                initial={{opacity: 0, y: 10}}
                                animate={{opacity: 1, y: 0}}
                                transition={{
                                  duration: 0.38,
                                  delay: 0.48 + idx * 0.1,
                                }}
                                className="space-y-0.5"
                              >
                                <div
                                  className={`font-mono text-[10px] font-semibold tracking-wider ${
                                    item.active
                                      ? 'text-[#D9232E]'
                                      : 'text-[#71717A] dark:text-[#A1A1AA]'
                                  }`}
                                >
                                  {item.step}
                                </div>
                                <div className="text-xs font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
                                  {item.title}
                                </div>
                                <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                                  {item.desc}
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        </motion.div>

                        <motion.div
                          initial={{opacity: 0, y: 10}}
                          animate={{opacity: 1, y: 0}}
                          transition={{duration: 0.4, delay: 0.65}}
                          className="flex flex-wrap items-center justify-center gap-3 pt-1"
                        >
                          {calBooking.videoCallUrl && (
                            <a
                              href={calBooking.videoCallUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#D9232E] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#B91C25]"
                            >
                              <Video className="h-3.5 w-3.5" />
                              <span>Google Meet Link</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          {calWhatsappHref && (
                            <a
                              href={calWhatsappHref}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white"
                            >
                              <MessageCircle className="h-3.5 w-3.5" />
                              <span>Optional: Chat on WhatsApp</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => setCalBooking(null)}
                            className="rounded-md border border-[#C8C8C4] bg-white px-4 py-2.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white"
                          >
                            Book Another Time
                          </button>
                        </motion.div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="cal-inline-scheduler"
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        transition={{duration: 0.25}}
                        className="w-full p-2 sm:p-4"
                      >
                        <Cal
                          namespace={CAL_NAMESPACE}
                          calOrigin="https://cal.com"
                          calLink={CAL_LINK}
                          className="w-full min-h-[580px] overflow-auto"
                          config={{
                            layout: 'month_view',
                            theme,
                          }}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Direct Contact Details Strip Below Calendar */}
                {renderStudioChannels('strip')}
              </div>
            ) : (
              /* Project Brief Split Layout */
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-8">
                {/* 1st on mobile, Top-Left on desktop */}
                <div className="lg:col-span-5 lg:col-start-1 lg:row-start-1">
                  <div className="space-y-3 rounded-2xl border border-[#D0D0CA] bg-white p-6 shadow-[0_6px_22px_-8px_rgba(10,10,10,0.08)] dark:border-[#27272A] dark:bg-[#121215] dark:shadow-none">
                    <div className="text-xs font-medium text-[#D9232E]">
                      Prefer to talk it through?
                    </div>
                    <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]">
                      Book a free 30-minute Google Meet discovery call directly
                      on {studio.founderName}’s live calendar to walk through
                      your brand goals, scope, and timeline.
                    </p>
                    <button
                      type="button"
                      onClick={() => setContactMode('call')}
                      className="inline-flex items-center gap-2 rounded-md border border-[#C8C8C4] bg-[#F5F5F2] px-4 py-2 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] hover:bg-white dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white dark:hover:bg-[#18181B]"
                    >
                      <Calendar className="h-3.5 w-3.5" />
                      <span>Switch to Live Calendar</span>
                    </button>
                  </div>
                </div>

                {/* 2nd on mobile, Full Right column on desktop */}
                <div
                  ref={formCardRef}
                  className="relative overflow-hidden rounded-2xl border border-[#D0D0CA] bg-white p-6 shadow-[0_8px_28px_-10px_rgba(10,10,10,0.09)] dark:border-[#27272A] dark:bg-[#121215] dark:shadow-none lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 lg:p-10"
                >
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="brief-success"
                    initial={{opacity: 0, y: 20, scale: 0.97}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, y: -12}}
                    transition={{duration: 0.45, ease: [0.22, 1, 0.36, 1]}}
                    className="relative flex h-full flex-col items-center justify-center gap-6 py-6 text-center sm:py-8"
                  >
                    {/* Ambient radial vermilion glow behind emblem */}
                    <motion.div
                      aria-hidden="true"
                      initial={{opacity: 0, scale: 0.6}}
                      animate={{opacity: [0, 0.35, 0.16], scale: [0.6, 1.25, 1]}}
                      transition={{duration: 1.6, ease: 'easeOut'}}
                      className="pointer-events-none absolute top-4 h-44 w-44 rounded-full bg-[#D9232E] blur-3xl"
                    />

                    {/* Bespoke RAUND 360° Living Orbital Emblem + Geometric Confetti */}
                    <div className="relative flex h-28 w-28 items-center justify-center">
                      {/* Full-card geometric confetti shower */}
                      {CELEBRATION_CONFETTI.map((piece, idx) => (
                        <motion.span
                          key={idx}
                          aria-hidden="true"
                          initial={{x: 0, y: 0, scale: 0, rotate: 0, opacity: 0}}
                          animate={{
                            x: [0, piece.x * 0.72, piece.x],
                            y: [0, -56 - (idx % 4) * 14, piece.y],
                            scale: [0, 1.2, 1, 0],
                            rotate: [0, piece.r * 0.6, piece.r],
                            opacity: [0, 1, 0.95, 0],
                          }}
                          transition={{
                            duration: 2.35,
                            delay: piece.delay,
                            ease: [0.18, 0.88, 0.32, 1],
                          }}
                          className="pointer-events-none absolute z-20"
                          style={{
                            width: piece.w,
                            height: piece.h,
                            borderRadius: piece.round ? '9999px' : '2px',
                            backgroundColor: piece.color,
                          }}
                        />
                      ))}

                      {/* Expanding sonar pulse rings */}
                      <motion.span
                        aria-hidden="true"
                        initial={{scale: 0.55, opacity: 0.85}}
                        animate={{scale: 2.1, opacity: 0}}
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          repeatDelay: 2.2,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="pointer-events-none absolute h-16 w-16 rounded-full border-2 border-[#D9232E]"
                      />
                      <motion.span
                        aria-hidden="true"
                        initial={{scale: 0.65, opacity: 0.5}}
                        animate={{scale: 2.55, opacity: 0}}
                        transition={{
                          duration: 1.7,
                          delay: 0.2,
                          repeat: Infinity,
                          repeatDelay: 1.9,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className="pointer-events-none absolute h-16 w-16 rounded-full border border-[#D9232E]/50"
                      />

                      {/* Continuous slow-rotating 360° dashed studio compass ring */}
                      <motion.svg
                        viewBox="0 0 112 112"
                        className="pointer-events-none absolute inset-0 h-28 w-28 text-[#0A0A0A]/25 dark:text-white/25"
                        animate={{rotate: 360}}
                        transition={{
                          duration: 18,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                        aria-hidden="true"
                      >
                        <circle
                          cx="56"
                          cy="56"
                          r="50"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeDasharray="5 6"
                        />
                      </motion.svg>

                      {/* Counter-orbiting vermilion satellite dot */}
                      <motion.div
                        aria-hidden="true"
                        animate={{rotate: -360}}
                        transition={{
                          duration: 6.5,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                        className="pointer-events-none absolute inset-0"
                      >
                        <span className="absolute top-[3px] left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-[#D9232E] shadow-sm shadow-[#D9232E]" />
                      </motion.div>

                      {/* Center spring-popped vermilion badge with stroke-drawn check */}
                      <motion.div
                        initial={{scale: 0.35, rotate: -22}}
                        animate={{scale: 1, rotate: 0}}
                        transition={{
                          type: 'spring',
                          stiffness: 280,
                          damping: 16,
                          delay: 0.06,
                        }}
                        className="relative z-10 inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#D9232E] text-white shadow-xl shadow-[#D9232E]/35"
                      >
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-8 w-8"
                          aria-hidden="true"
                        >
                          <motion.path
                            d="M5 12.75L9.75 17.5L19 7.5"
                            stroke="currentColor"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={{pathLength: 0}}
                            animate={{pathLength: 1}}
                            transition={{
                              duration: 0.55,
                              delay: 0.25,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </svg>
                      </motion.div>
                    </div>

                    {/* Celebratory Editorial Copy */}
                    <motion.div
                      initial={{opacity: 0, y: 14}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.5, delay: 0.22}}
                      className="max-w-lg space-y-3"
                    >
                      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#D9232E]/25 bg-[#D9232E]/10 px-3 py-1 font-mono text-[11px] font-medium tracking-[0.14em] text-[#D9232E] uppercase">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>360° Perspective Unlocked · Brief Sent</span>
                      </div>
                      <h3 className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] sm:text-3xl">
                        Bravo, {firstName} — your brand’s next chapter starts
                        now.
                      </h3>
                      <p className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA] sm:text-base">
                        Most founders only think about elevating their
                        brand—you just made the move that actually builds one.
                        Your{' '}
                        <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                          {service.toLowerCase()}
                        </span>{' '}
                        brief
                        {company.trim() ? ` for ${company.trim()}` : ''} is with{' '}
                        <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                          {studio.founderName}
                        </span>
                        , and you’ll receive a personal reply at{' '}
                        <span className="font-medium text-[#0A0A0A] dark:text-[#F4F4F5]">
                          {email}
                        </span>{' '}
                        within 24 hours.
                      </p>
                    </motion.div>

                    {/* Animated Journey Strip with Sweeping Progress Hairline */}
                    <motion.div
                      initial={{opacity: 0, y: 14}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.45, delay: 0.36}}
                      className="relative w-full border-y border-[#D6D6D2] py-5 text-left dark:border-[#27272A]"
                    >
                      <motion.div
                        aria-hidden="true"
                        initial={{scaleX: 0}}
                        animate={{scaleX: 1}}
                        transition={{
                          duration: 0.9,
                          delay: 0.45,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="absolute top-0 left-0 h-[2px] w-full origin-left bg-gradient-to-r from-[#D9232E] via-[#F59E0B] to-[#D9232E]/20"
                      />
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {[
                          {
                            step: '01 · DONE',
                            title: 'Brief Received',
                            desc: 'Delivered to RAUND Studio',
                            active: true,
                          },
                          {
                            step: '02 · WITHIN 24H',
                            title: 'Founder Review',
                            desc: 'Studying your brand & vision',
                            active: false,
                          },
                          {
                            step: '03 · NEXT',
                            title: 'Creative Blueprint',
                            desc: 'Scope, timeline & kickoff',
                            active: false,
                          },
                        ].map((item, idx) => (
                          <motion.div
                            key={item.step}
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            transition={{
                              duration: 0.38,
                              delay: 0.48 + idx * 0.1,
                            }}
                            className="space-y-0.5"
                          >
                            <div
                              className={`font-mono text-[10px] font-semibold tracking-wider ${
                                item.active
                                  ? 'text-[#D9232E]'
                                  : 'text-[#71717A] dark:text-[#A1A1AA]'
                              }`}
                            >
                              {item.step}
                            </div>
                            <div className="text-xs font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                              {item.desc}
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Clean Optional Actions (1-Click Done, Optional WhatsApp Fast-Track) */}
                    <motion.div
                      initial={{opacity: 0, y: 10}}
                      animate={{opacity: 1, y: 0}}
                      transition={{duration: 0.4, delay: 0.68}}
                      className="flex flex-wrap items-center justify-center gap-3 pt-1"
                    >
                      {whatsappHref && (
                        <a
                          href={whatsappHref}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#0A0A0A] px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Optional: Chat on WhatsApp</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setSubmitError('');
                          setName('');
                          setEmail('');
                          setCompany('');
                          setPhone('');
                          setSocialLink('');
                          setMessage('');
                        }}
                        className="rounded-md border border-[#C8C8C4] bg-white px-4 py-2.5 text-xs font-medium text-[#0A0A0A] transition-colors hover:border-[#0A0A0A] dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:hover:border-white"
                      >
                        Send Another Brief
                      </button>
                    </motion.div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="brief-form"
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0, y: -10}}
                    transition={{duration: 0.25}}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Your Name *
                      </span>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Your Email *
                      </span>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Company Name
                      </span>
                      <input
                        type="text"
                        value={company}
                        onChange={(e) => setCompany(e.target.value)}
                        placeholder="Brand or organization"
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Contact Number
                      </span>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+91 ..."
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Service You Are Looking For *
                      </span>
                      <select
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      >
                        {SERVICE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                        Website / Social Media Link
                      </span>
                      <input
                        type="text"
                        value={socialLink}
                        onChange={(e) => setSocialLink(e.target.value)}
                        placeholder="https://..."
                        className="h-11 w-full rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                      />
                    </label>
                  </div>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                      Description About Your Company & References *
                    </span>
                    <textarea
                      required
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share your brand vision, target audience, timeline, and any visual references..."
                      className="w-full resize-y rounded-lg border border-[#D0D0CA] bg-[#F7F7F5] focus:bg-white dark:focus:bg-[#1E1E22] px-3.5 py-3 text-sm text-[#0A0A0A] placeholder:text-[#A1A1AA] focus:border-[#0A0A0A] focus:outline-none dark:border-[#3F3F46] dark:bg-[#18181B] dark:text-[#F4F4F5] dark:focus:border-white"
                    />
                  </label>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#D9232E]/30 bg-[#D9232E]/10 px-3.5 py-2.5 text-xs text-[#D9232E]"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <span className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      Delivered to {studio.email} · Typical response within 24h
                    </span>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex items-center gap-2 rounded-md bg-[#0A0A0A] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#D9232E] disabled:opacity-65 dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white whitespace-nowrap shrink-0"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          <span>Sending Brief…</span>
                        </>
                      ) : (
                        <>
                          <span>Let’s Create</span>
                          <Send className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </motion.form>
                )}
              </AnimatePresence>
                </div>

                {/* 3rd on mobile, Bottom-Left on desktop */}
                <div className="lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-end">
                  {renderStudioChannels('stacked')}
                </div>
              </div>
            )}
          </div>

          {/* Frequently Asked Questions */}
          <div className="pt-16">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-2 lg:col-span-4">
                <div className="text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                  Frequently Asked Questions
                </div>
                <h3 className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]">
                  Common questions before we start.
                </h3>
              </div>

              <div className="divide-y divide-[#D0D0CA] border-y border-[#D0D0CA] dark:divide-[#27272A] dark:border-[#27272A] lg:col-span-8">
                {studio.faqs.map((faq) => {
                  const isOpen = openFaqId === faq.id || editMode;
                  return (
                    <div key={faq.id} className="py-5">
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqId((prev) =>
                            prev === faq.id ? null : faq.id
                          )
                        }
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <EditableText
                          as="span"
                          value={faq.question}
                          onChange={(next) =>
                            onUpdateFaq(faq.id, {question: next})
                          }
                          editMode={editMode}
                          className="font-display text-lg font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]"
                        />
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[#71717A] transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#D9232E]' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="mt-3 pr-8">
                          <EditableText
                            as="p"
                            value={faq.answer}
                            onChange={(next) =>
                              onUpdateFaq(faq.id, {answer: next})
                            }
                            editMode={editMode}
                            multiline
                            className="text-sm leading-relaxed text-[#52525B] dark:text-[#A1A1AA]"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Monumental Pentagram-Inspired Full-Width Black RAUND Footer */}
      <footer className="border-t border-white/10 bg-[#050505] text-white">
        <div className="mx-auto max-w-[1440px] px-6 pt-14 pb-10 lg:px-12 lg:pt-20 lg:pb-12">
          {/* Top Editorial About Row */}
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <a
                href="#about"
                className="text-sm font-medium text-white/90 transition-colors hover:text-[#D9232E]"
              >
                About
              </a>
            </div>
            <div className="lg:col-span-6">
              <EditableText
                as="p"
                value={studio.footerManifesto}
                onChange={(next) => onUpdateStudio({footerManifesto: next})}
                editMode={editMode}
                multiline
                ariaLabel="Footer studio manifesto"
                className="max-w-xl text-base leading-relaxed text-white/90 sm:text-lg"
              />
            </div>
          </div>

          {/* Monumental Edge-to-Edge RAUND Wordmark */}
          <div className="my-14 sm:my-20 lg:my-24">
            {studio.logoWordmarkWhiteUrl && !footerLogoFailed ? (
              <img
                src={studio.logoWordmarkWhiteUrl}
                alt={studio.brandName}
                referrerPolicy="no-referrer"
                onError={() => setFooterLogoFailed(true)}
                className="block w-full h-auto max-h-[280px] object-contain select-none"
              />
            ) : (
              <div className="font-display text-[clamp(4.5rem,18vw,17rem)] leading-[0.88] font-bold tracking-tight text-white select-none">
                {studio.brandName}
              </div>
            )}
          </div>

          {/* Quiet Bottom Navigation & Legal Strip */}
          <div className="flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href={studio.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                Instagram
              </a>
              {studio.behanceHandle && (
                <a
                  href={
                    studio.behanceHandle.startsWith('http')
                      ? studio.behanceHandle
                      : `https://www.${studio.behanceHandle}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-white"
                >
                  Behance
                </a>
              )}
              <a
                href={studio.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-white"
              >
                LinkedIn
              </a>
              <a
                href={`mailto:${studio.email}`}
                className="transition-colors hover:text-white"
              >
                Email
              </a>
              <a href="#projects" className="transition-colors hover:text-white">
                Projects
              </a>
              <a href="#services" className="transition-colors hover:text-white">
                Services
              </a>
              <a href="#contact" className="transition-colors hover:text-white">
                Contact
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pr-28 sm:pr-32">
              <span>{studio.location}</span>
              <span className="font-mono tabular-nums">
                © {new Date().getFullYear()} {studio.brandName}
              </span>
              <a
                href="#top"
                className="inline-flex items-center gap-1 font-medium text-white transition-colors hover:text-[#D9232E]"
              >
                <span>Top</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
