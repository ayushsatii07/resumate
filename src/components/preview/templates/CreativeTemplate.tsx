import type { CVData } from '../../../types';
import { getThemeMetrics, hexToRgba } from '../../../utils/theme';
import {
  ExtraSectionBody,
  contactDetails,
  dateRange,
  formatMonth,
  getSection,
  getVisibleSections,
} from './shared';

interface CreativeTemplateProps {
  cv: CVData;
}

export function CreativeTemplate({ cv }: CreativeTemplateProps) {
  const metrics = getThemeMetrics(cv.themeSettings);
  const accent = cv.themeSettings.accentColor;
  const contactSection = getSection(cv, 'contact');
  const contact = contactSection?.data || {};
  const summarySection = getSection(cv, 'summary');
  const visibleSections = getVisibleSections(cv).filter((s) => s.id !== summarySection?.id);

  const leftTypes = ['experience', 'projects'];
  const leftSections = visibleSections.filter((s) => leftTypes.includes(s.type));
  const rightSections = visibleSections.filter((s) => !leftTypes.includes(s.type));

  const renderHeading = (title: string) => (
    <h2
      style={{
        fontSize: metrics.h2,
        fontWeight: 700,
        color: accent,
        borderBottom: `2px solid ${hexToRgba(accent, 0.35)}`,
        paddingBottom: 4,
        marginBottom: metrics.gapSm,
      }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className="w-full min-h-[1123px] bg-white text-[#111827]"
      style={{
        fontSize: metrics.base,
        lineHeight: metrics.lineHeight,
        fontFamily: "'Public Sans', Arial, Helvetica, sans-serif",
      }}
    >
      {contactSection?.visible && (
        <header
          style={{
            textAlign: 'center',
            padding: `${metrics.padding * 0.9}px ${metrics.padding}px`,
            color: '#ffffff',
            backgroundColor: accent,
          }}
        >
          <h1 style={{ fontSize: metrics.h1, fontWeight: 700, lineHeight: 1.15 }}>
            {contact.fullName || 'Your Name'}
          </h1>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: `4px ${metrics.gapSm * 1.5}px`,
              marginTop: metrics.gapSm,
              fontSize: metrics.small,
              opacity: 0.92,
            }}
          >
            {contactDetails(contact).map((detail, index) => (
              <span key={index}>{detail}</span>
            ))}
          </div>
        </header>
      )}

      <div style={{ padding: metrics.padding }}>
        {summarySection?.visible && sectionHasSummary(summarySection) && (
          <section style={{ textAlign: 'center', marginBottom: metrics.gap }}>
            <div
              style={{
                width: 56,
                height: 4,
                borderRadius: 999,
                backgroundColor: accent,
                margin: '0 auto',
                marginBottom: metrics.gapSm,
              }}
            />
            <p style={{ color: '#374151', fontSize: metrics.base, maxWidth: 620, margin: '0 auto' }}>
              {summarySection.data.content}
            </p>
          </section>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1.7fr 1fr', gap: metrics.gap * 1.2 }}>
          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gap }}>
            {leftSections.map((section) => (
              <section key={section.id}>
                {renderHeading(section.title)}

                {section.type === 'experience' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm * 1.2 }}>
                    {section.data.items?.map((item: any, index: number) => (
                      <div
                        key={item.id || index}
                        style={{
                          backgroundColor: '#f8fafc',
                          border: '1px solid #eef2f7',
                          borderRadius: 8,
                          padding: metrics.gapSm + 4,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: metrics.h3 }}>{item.position}</div>
                            <div style={{ fontWeight: 600, color: accent, fontSize: metrics.small }}>{item.company}</div>
                          </div>
                          <div style={{ textAlign: 'right', fontSize: metrics.tiny, color: '#6b7280', whiteSpace: 'nowrap' }}>
                            <div>{dateRange(item)}</div>
                            {item.location && <div>{item.location}</div>}
                          </div>
                        </div>
                        {item.description && (
                          <p
                            style={{
                              color: '#374151',
                              fontSize: metrics.small,
                              whiteSpace: 'pre-line',
                              marginTop: metrics.gapSm / 2,
                            }}
                          >
                            {item.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {section.type === 'projects' && (
                  <ExtraSectionBody section={section} accent={accent} metrics={metrics} />
                )}
              </section>
            ))}
          </div>

          {/* Right column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gap }}>
            {rightSections.map((section) => (
              <section key={section.id}>
                {renderHeading(section.title)}

                {section.type === 'skills' && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: metrics.gapSm / 2 }}>
                    {section.data.items?.map((skill: string, index: number) => (
                      <span
                        key={index}
                        style={{
                          fontSize: metrics.small,
                          padding: '3px 10px',
                          borderRadius: 999,
                          fontWeight: 500,
                          color: '#ffffff',
                          backgroundColor: accent,
                        }}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {section.type === 'education' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm }}>
                    {section.data.items?.map((item: any, index: number) => (
                      <div
                        key={item.id || index}
                        style={{
                          padding: metrics.gapSm,
                          backgroundColor: '#f8fafc',
                          border: '1px solid #eef2f7',
                          borderRadius: 8,
                        }}
                      >
                        <div style={{ fontWeight: 700, fontSize: metrics.small }}>{item.degree}</div>
                        {item.field && <div style={{ color: '#374151', fontSize: metrics.small }}>{item.field}</div>}
                        <div style={{ color: '#4b5563', fontSize: metrics.small }}>{item.institution}</div>
                        <div style={{ fontSize: metrics.tiny, color: '#6b7280' }}>
                          {formatMonth(item.startDate)}
                          {item.endDate ? ` – ${formatMonth(item.endDate)}` : ''}
                          {item.gpa ? ` • GPA: ${item.gpa}` : ''}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {['certifications', 'languages', 'hobbies'].includes(section.type) && (
                  <ExtraSectionBody section={section} accent={accent} metrics={metrics} />
                )}
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function sectionHasSummary(section: { data: any }): boolean {
  return Boolean((section.data?.content || '').trim());
}
