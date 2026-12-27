import type {
  CertificationItem,
  CVData,
  CVSection,
  LanguageItem,
  ProjectItem,
  SectionType,
} from '../../../types';
import type { ThemeMetrics } from '../../../utils/theme';

const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatMonth(value?: string): string {
  if (!value) return '';
  const [year, month] = value.split('-');
  const index = Number(month) - 1;
  if (!year || Number.isNaN(index) || index < 0 || index > 11) return value;
  return `${MONTHS[index]} ${year}`;
}

export function dateRange(item: {
  startDate?: string;
  endDate?: string;
  current?: boolean;
  issueDate?: string;
}): string {
  if (item.issueDate) return formatMonth(item.issueDate);
  const start = formatMonth(item.startDate);
  const end = item.current ? 'Present' : formatMonth(item.endDate);
  if (!start && !end) return '';
  if (!end) return start;
  if (!start) return end;
  return `${start} – ${end}`;
}

export function getSection(cv: CVData, type: SectionType): CVSection | undefined {
  return cv.sections.find((section) => section.type === type);
}

export function sectionHasContent(section: CVSection): boolean {
  const data = section.data || {};
  switch (section.type) {
    case 'contact':
      return true;
    case 'summary':
      return Boolean((data.content || '').trim());
    default:
      return Array.isArray(data.items) && data.items.length > 0;
  }
}

export function getVisibleSections(cv: CVData): CVSection[] {
  return [...cv.sections]
    .filter((section) => section.visible && section.type !== 'contact' && sectionHasContent(section))
    .sort((a, b) => a.order - b.order);
}

export function contactDetails(contact: any): string[] {
  if (!contact) return [];
  return [
    contact.email,
    contact.phone,
    contact.location,
    contact.website,
    contact.linkedin,
    contact.github,
  ].filter((value): value is string => Boolean(value && String(value).trim()));
}

interface ExtraSectionBodyProps {
  section: CVSection;
  accent: string;
  metrics: ThemeMetrics;
  dark?: boolean;
}

export function ExtraSectionBody({ section, accent, metrics, dark = false }: ExtraSectionBodyProps) {
  const items = section.data?.items ?? [];
  const strong = dark ? '#ffffff' : '#111827';
  const muted = dark ? 'rgba(255,255,255,0.82)' : '#4b5563';
  const border = dark ? 'rgba(255,255,255,0.2)' : '#e5e7eb';

  if (section.type === 'projects') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm }}>
        {(items as ProjectItem[]).map((item, index) => (
          <div key={item.id || index}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontSize: metrics.h3, fontWeight: 600, color: strong }}>{item.name}</span>
              <span style={{ fontSize: metrics.tiny, color: muted, whiteSpace: 'nowrap' }}>{dateRange(item)}</span>
            </div>
            {item.technologies?.length > 0 && (
              <div style={{ fontSize: metrics.tiny, color: accent, fontWeight: 500 }}>
                {item.technologies.join(' • ')}
              </div>
            )}
            {item.description && (
              <p style={{ fontSize: metrics.small, color: muted, lineHeight: metrics.lineHeight, marginTop: 2 }}>
                {item.description}
              </p>
            )}
            {(item.url || item.github) && (
              <div style={{ fontSize: metrics.tiny, color: muted, marginTop: 2 }}>
                {[item.url, item.github].filter(Boolean).join('  |  ')}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'certifications') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm }}>
        {(items as CertificationItem[]).map((item, index) => (
          <div key={item.id || index}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
              <span style={{ fontSize: metrics.small, fontWeight: 600, color: strong }}>{item.name}</span>
              <span style={{ fontSize: metrics.tiny, color: muted, whiteSpace: 'nowrap' }}>{dateRange(item)}</span>
            </div>
            {item.issuer && (
              <div style={{ fontSize: metrics.small, color: muted }}>{item.issuer}</div>
            )}
            {(item.credentialId || item.url) && (
              <div style={{ fontSize: metrics.tiny, color: muted }}>
                {[item.credentialId ? `ID: ${item.credentialId}` : '', item.url].filter(Boolean).join('  |  ')}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'languages') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: `${metrics.gapSm / 2}px ${metrics.gap}px` }}>
        {(items as LanguageItem[]).map((item, index) => (
          <div key={item.id || index} style={{ fontSize: metrics.small, color: strong }}>
            <span style={{ fontWeight: 600 }}>{item.name}</span>
            {item.level && <span style={{ color: muted }}> — {item.level}</span>}
          </div>
        ))}
      </div>
    );
  }

  if (section.type === 'hobbies') {
    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: `${metrics.gapSm / 2}px ${metrics.gapSm}px` }}>
        {(items as string[]).map((item, index) => (
          <span
            key={index}
            style={{
              fontSize: metrics.small,
              color: muted,
              border: `1px solid ${border}`,
              borderRadius: 999,
              padding: '2px 10px',
            }}
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  return null;
}
