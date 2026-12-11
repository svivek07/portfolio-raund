import React, {useState} from 'react';
import {ArrowRight} from 'lucide-react';
import {
  PricingTier,
  ProcessStep,
  ServiceOffering,
  StudioInfo,
  TestimonialItem,
} from '../types/portfolio';
import {EditableMedia} from './EditableMedia';
import {EditableText} from './EditableText';

interface ServicesSectionProps {
  studio: StudioInfo;
  editMode: boolean;
  onUpdateStudio: (patch: Partial<StudioInfo>) => void;
  onUpdateService: (id: string, patch: Partial<ServiceOffering>) => void;
  onUpdatePricing: (id: string, patch: Partial<PricingTier>) => void;
  onUpdateProcessStep: (id: string, patch: Partial<ProcessStep>) => void;
  onUpdateTestimonial: (id: string, patch: Partial<TestimonialItem>) => void;
  onSelectServiceForContact: (serviceName: string) => void;
}

export function ServicesSection({
  studio,
  editMode,
  onUpdateStudio,
  onUpdateService,
  onUpdatePricing,
  onUpdateProcessStep,
  onUpdateTestimonial,
  onSelectServiceForContact,
}: ServicesSectionProps) {
  const [currencyMode, setCurrencyMode] = useState<'both' | 'usd' | 'inr'>(
    'both'
  );

  return (
    <section
      id="services"
      className="border-b border-[#D2D2CC] dark:border-[#27272A]"
    >
      {/* Band 1: Services & Capabilities — Cool Architectural Stone in Light Mode */}
      <div className="border-b border-[#D2D2CC] bg-[#ECECE8] py-16 dark:border-[#27272A] dark:bg-[#09090B] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          {/* Services Intro */}
          <div className="grid grid-cols-1 gap-8 border-b border-[#D2D2CC] pb-12 dark:border-[#27272A] lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>Services & Capabilities</span>
                <span aria-hidden="true">·</span>
                <span>Logo, Packaging & Brand Identity</span>
              </div>
              <EditableText
                as="h2"
                value={studio.servicesHeadline}
                onChange={(next) => onUpdateStudio({servicesHeadline: next})}
                editMode={editMode}
                multiline
                className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5] lg:text-5xl"
              />
            </div>
            <div className="flex items-end lg:col-span-5">
              <EditableText
                as="p"
                value={studio.servicesLead}
                onChange={(next) => onUpdateStudio({servicesLead: next})}
                editMode={editMode}
                multiline
                className="text-base leading-relaxed text-[#3F3F46] dark:text-[#A1A1AA]"
              />
            </div>
          </div>

          {/* 3 Core Services with Real RAUND Visuals */}
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            {studio.services.map((service) => (
              <div key={service.id} className="flex flex-col gap-5">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#D2D2CC] bg-white shadow-[0_6px_20px_-8px_rgba(10,10,10,0.08)] dark:border-[#27272A] dark:bg-[#141417] dark:shadow-none">
                  <EditableMedia
                    src={service.imageUrl}
                    alt={service.title}
                    title={service.title}
                    subtitle="Service"
                    editMode={editMode}
                    onImageChange={(newSrc) =>
                      onUpdateService(service.id, {imageUrl: newSrc})
                    }
                    className="h-full w-full"
                    compactControls
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-sm font-medium text-[#D9232E] tabular-nums">
                      {service.number}
                    </span>
                    <EditableText
                      as="h3"
                      value={service.title}
                      onChange={(next) =>
                        onUpdateService(service.id, {title: next})
                      }
                      editMode={editMode}
                      className="font-display text-2xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]"
                    />
                  </div>
                  <EditableText
                    as="p"
                    value={service.description}
                    onChange={(next) =>
                      onUpdateService(service.id, {description: next})
                    }
                    editMode={editMode}
                    multiline
                    className="text-sm leading-relaxed text-[#3F3F46] dark:text-[#A1A1AA]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Band 2: Transparent Starting Packages / Pricing — Crisp Gallery White */}
      <div className="bg-white py-16 dark:border-b dark:border-[#27272A] dark:bg-[#09090B] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="flex flex-col justify-between gap-6 pb-10 sm:flex-row sm:items-end">
            <div className="max-w-2xl space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
                <span>Transparent Investment</span>
                <span aria-hidden="true">·</span>
                <span>Customizable Packages</span>
              </div>
              <h3 className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]">
                Starting project packages.
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Currency display"
              className="inline-flex items-center gap-1 self-start rounded-lg border border-[#D2D2CC] bg-[#E8E8E4] p-1 dark:border-[#27272A] dark:bg-[#141417] sm:self-auto"
            >
              {(
                [
                  {id: 'both', label: 'USD + INR'},
                  {id: 'usd', label: 'USD ($)'},
                  {id: 'inr', label: 'INR (₹)'},
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={currencyMode === tab.id}
                  onClick={() => setCurrencyMode(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    currencyMode === tab.id
                      ? 'bg-white text-[#0A0A0A] shadow-sm dark:bg-[#27272A] dark:text-white'
                      : 'text-[#3F3F46] hover:text-[#0A0A0A] dark:text-[#A1A1AA] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
            {studio.pricingTiers.map((tier, idx) => {
              const isHighlighted = idx === 2;
              return (
                <div
                  key={tier.id}
                  className={`flex flex-col justify-between rounded-2xl border p-8 ${
                    isHighlighted
                      ? 'border-[#0A0A0A] bg-[#0A0A0A] text-white shadow-[0_14px_34px_-12px_rgba(10,10,10,0.28)] dark:border-[#D9232E]/60 dark:bg-[#18181B] dark:shadow-none'
                      : 'border-[#CBCBC5] bg-white text-[#0A0A0A] shadow-[0_10px_30px_-12px_rgba(10,10,10,0.10),0_1px_3px_rgba(10,10,10,0.04)] dark:border-[#27272A] dark:bg-[#121215] dark:text-[#F4F4F5] dark:shadow-none'
                  }`}
                >
                  <div className="space-y-5">
                    <div className="space-y-1">
                      <div
                        className={`text-xs font-medium ${
                          isHighlighted
                            ? 'text-white/70'
                            : 'text-[#71717A] dark:text-[#A1A1AA]'
                        }`}
                      >
                        Starting from
                      </div>
                      <EditableText
                        as="h4"
                        value={tier.title}
                        onChange={(next) =>
                          onUpdatePricing(tier.id, {title: next})
                        }
                        editMode={editMode}
                        className="font-display text-2xl font-semibold tracking-tight"
                      />
                    </div>

                    <div
                      className={`flex flex-wrap items-baseline gap-2 border-y py-5 ${
                        isHighlighted
                          ? 'border-white/15'
                          : 'border-[#DFDFDA] dark:border-current/15'
                      }`}
                    >
                      {(currencyMode === 'both' || currencyMode === 'usd') && (
                        <EditableText
                          as="span"
                          value={tier.priceUsd}
                          onChange={(next) =>
                            onUpdatePricing(tier.id, {priceUsd: next})
                          }
                          editMode={editMode}
                          className="font-display text-4xl font-semibold tracking-tight tabular-nums"
                        />
                      )}
                      {currencyMode === 'both' && (
                        <span
                          className={`text-sm ${
                            isHighlighted
                              ? 'text-white/75'
                              : 'text-[#52525B] dark:text-[#A1A1AA]'
                          }`}
                        >
                          (
                          <EditableText
                            as="span"
                            value={tier.priceInr}
                            onChange={(next) =>
                              onUpdatePricing(tier.id, {priceInr: next})
                            }
                            editMode={editMode}
                            className="font-mono tabular-nums"
                          />
                          )
                        </span>
                      )}
                      {currencyMode === 'inr' && (
                        <EditableText
                          as="span"
                          value={tier.priceInr}
                          onChange={(next) =>
                            onUpdatePricing(tier.id, {priceInr: next})
                          }
                          editMode={editMode}
                          className="font-display text-4xl font-semibold tracking-tight tabular-nums"
                        />
                      )}
                      <span
                        className={`text-xs ${
                          isHighlighted
                            ? 'text-white/65'
                            : 'text-[#71717A] dark:text-[#A1A1AA]'
                        }`}
                      >
                        {tier.unit}
                      </span>
                    </div>

                    <EditableText
                      as="p"
                      value={tier.description}
                      onChange={(next) =>
                        onUpdatePricing(tier.id, {description: next})
                      }
                      editMode={editMode}
                      multiline
                      className={`text-sm leading-relaxed ${
                        isHighlighted
                          ? 'text-white/80'
                          : 'text-[#52525B] dark:text-[#A1A1AA]'
                      }`}
                    />

                    <EditableText
                      as="p"
                      value={tier.highlights}
                      onChange={(next) =>
                        onUpdatePricing(tier.id, {highlights: next})
                      }
                      editMode={editMode}
                      multiline
                      className={`text-xs leading-relaxed ${
                        isHighlighted
                          ? 'text-white/65'
                          : 'text-[#71717A] dark:text-[#71717A]'
                      }`}
                    />
                  </div>

                  <div className="mt-8">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectServiceForContact(tier.serviceValue)
                      }
                      className={`inline-flex w-full items-center justify-center gap-2 rounded-md px-4 py-3 text-xs font-medium transition-colors whitespace-nowrap ${
                        isHighlighted
                          ? 'bg-[#D9232E] text-white hover:bg-[#B91C25]'
                          : 'bg-[#0A0A0A] text-white hover:bg-[#D9232E] dark:bg-white dark:text-[#09090B] dark:hover:bg-[#D9232E] dark:hover:text-white'
                      }`}
                    >
                      <span>Start Your Project Today</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6">
            <EditableText
              as="p"
              value={studio.pricingNote}
              onChange={(next) => onUpdateStudio({pricingNote: next})}
              editMode={editMode}
              multiline
              className="text-xs leading-relaxed text-[#71717A] dark:text-[#A1A1AA]"
            />
          </div>
        </div>
      </div>

      {/* Band 3: 4-Step Design Process — Dramatic Studio Obsidian Editorial Interlude */}
      <div className="bg-[#111113] py-16 text-[#F4F4F5] dark:border-b dark:border-[#27272A] dark:bg-[#09090B] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10 max-w-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#A1A1AA]">
              <span>How We Work</span>
              <span aria-hidden="true">·</span>
              <span>Strategy to Delivery</span>
            </div>
            <EditableText
              as="h3"
              value={studio.processHeadline}
              onChange={(next) => onUpdateStudio({processHeadline: next})}
              editMode={editMode}
              className="font-display text-3xl font-semibold tracking-tight text-[#F4F4F5]"
            />
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {studio.processSteps.map((step) => (
              <div
                key={step.id}
                className="flex flex-col gap-3 border-t border-[#27272A] pt-6"
              >
                <span className="font-mono text-2xl font-medium text-[#D9232E] tabular-nums">
                  {step.number}
                </span>
                <div className="space-y-1">
                  <EditableText
                    as="h4"
                    value={step.title}
                    onChange={(next) =>
                      onUpdateProcessStep(step.id, {title: next})
                    }
                    editMode={editMode}
                    className="font-display text-xl font-semibold text-[#F4F4F5]"
                  />
                  <EditableText
                    as="p"
                    value={step.subtitle}
                    onChange={(next) =>
                      onUpdateProcessStep(step.id, {subtitle: next})
                    }
                    editMode={editMode}
                    className="text-xs font-medium text-[#A1A1AA]"
                  />
                </div>
                <EditableText
                  as="p"
                  value={step.description}
                  onChange={(next) =>
                    onUpdateProcessStep(step.id, {description: next})
                  }
                  editMode={editMode}
                  multiline
                  className="text-sm leading-relaxed text-[#A1A1AA]"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Band 4: Real Client Testimonials — Sculpted Cool Stone Canvas + Crisp White Cards */}
      <div className="bg-[#E8E8E4] py-16 dark:bg-[#09090B] lg:py-24">
        <div className="mx-auto max-w-[1440px] px-6 lg:px-12">
          <div className="mb-10 space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#52525B] dark:text-[#A1A1AA]">
              <span>Client Perspectives</span>
              <span aria-hidden="true">·</span>
              <span>Verified Commissions</span>
            </div>
            <h3 className="font-display text-3xl font-semibold tracking-tight text-[#0A0A0A] dark:text-[#F4F4F5]">
              Words from the founders we partner with.
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {studio.testimonials.map((item, idx) => {
              const isOddLast =
                studio.testimonials.length % 2 === 1 &&
                idx === studio.testimonials.length - 1;
              return (
                <blockquote
                  key={item.id}
                  className={`flex flex-col justify-between gap-6 rounded-2xl border border-[#D0D0CA] bg-white p-7 shadow-[0_6px_22px_-8px_rgba(10,10,10,0.08)] dark:border-[#27272A] dark:bg-[#121215] dark:shadow-none ${
                    isOddLast ? 'md:col-span-2' : ''
                  }`}
                >
                  <EditableText
                    as="p"
                    value={`“${item.quote}”`}
                    onChange={(next) =>
                      onUpdateTestimonial(item.id, {
                        quote: next.replace(/^[“"]|[”"]$/g, ''),
                      })
                    }
                    editMode={editMode}
                    multiline
                    className="text-base leading-relaxed text-[#0A0A0A] dark:text-[#F4F4F5]"
                  />

                  <footer className="flex items-center gap-4 border-t border-[#E4E4E0] pt-5 dark:border-[#27272A]">
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#D6D6D2] bg-white p-1.5 dark:border-[#3F3F46]">
                      <EditableMedia
                        src={item.logoUrl}
                        alt={item.company}
                        title={item.company}
                        editMode={editMode}
                        onImageChange={(newSrc) =>
                          onUpdateTestimonial(item.id, {logoUrl: newSrc})
                        }
                        className="h-full w-full bg-white"
                        imgClassName="object-contain"
                        compactControls
                      />
                    </div>
                    <div className="min-w-0">
                      <EditableText
                        as="div"
                        value={item.author}
                        onChange={(next) =>
                          onUpdateTestimonial(item.id, {author: next})
                        }
                        editMode={editMode}
                        className="font-display text-sm font-semibold text-[#0A0A0A] dark:text-[#F4F4F5]"
                      />
                      <EditableText
                        as="div"
                        value={item.company}
                        onChange={(next) =>
                          onUpdateTestimonial(item.id, {company: next})
                        }
                        editMode={editMode}
                        className="text-xs text-[#71717A] dark:text-[#A1A1AA]"
                      />
                    </div>
                  </footer>
                </blockquote>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
