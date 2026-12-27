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

interface MinimalTemplateProps {
  cv: CVData;
}

export function MinimalTemplate({ cv }: MinimalTemplateProps) {
  const metrics = getThemeMetrics(cv.themeSettings);
  const accent = cv.themeSettings.accentColor;
  const contactSection = getSection(cv, 'contact');
  const contact = contactSection?.data || {};
  const sections = getVisibleSections(cv);

  return (
    <div
      className="w-full min-h-[1123px] bg-white text-[#111827]"
      style={{
        padding: metrics.padding,
        fontSize: metrics.base,
        lineHeight: metrics.lineHeight,
        fontFamily: "'Public Sans', Arial, Helvetica, sans-serif",
      }}
    >
      {contactSection?.visible && (
        <header style={{ textAlign: 'center', marginBottom: metrics.gap }}>
          <h1
            style={{
              fontSize: metrics.h1,
              fontWeight: 700,
              color: accent,
              lineHeight: 1.15,
              letterSpacing: '-0.01em',
            }}
          >
            {contact.fullName || 'Your Name'}
          </h1>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: `4px ${metrics.gapSm * 1.6}px`,
              marginTop: metrics.gapSm / 2,
              fontSize: metrics.small,
              color: '#4b5563',
            }}
          >
            {contactDetails(contact).map((detail, index) => (
              <span key={index}>{detail}</span>
            ))}
          </div>
        </header>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gap }}>
        {sections.map((section) => (
          <section key={section.id}>
            <h2
              style={{
                fontSize: metrics.h2,
                fontWeight: 700,
                color: accent,
                borderBottom: `1.5px solid ${hexToRgba(accent, 0.3)}`,
                paddingBottom: metrics.gapSm / 2,
                marginBottom: metrics.gapSm,
              }}
            >
              {section.title}
            </h2>

            {section.type === 'summary' && (
              <p style={{ color: '#374151' }}>{section.data.content}</p>
            )}

            {section.type === 'experience' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm * 1.3 }}>
                {section.data.items?.map((item: any, index: number) => (
                  <div key={item.id || index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: metrics.h3 }}>{item.position}</div>
                        <div style={{ color: '#4b5563' }}>{item.company}</div>
                      </div>
                      <div style={{ textAlign: 'right', fontSize: metrics.small, color: '#6b7280', whiteSpace: 'nowrap' }}>
                        <div>{dateRange(item)}</div>
                        {item.location && <div>{item.location}</div>}
                      </div>
                    </div>
                    {item.description && (
                      <p
                        style={{
                          color: '#4b5563',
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

            {section.type === 'education' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm }}>
                {section.data.items?.map((item: any, index: number) => (
                  <div key={item.id || index} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: metrics.h3 }}>
                        {item.degree}
                        {item.field ? ` in ${item.field}` : ''}
                      </div>
                      <div style={{ color: '#4b5563' }}>{item.institution}</div>
                      {item.gpa && <div style={{ fontSize: metrics.small, color: '#6b7280' }}>GPA: {item.gpa}</div>}
                      {item.description && (
                        <p style={{ fontSize: metrics.small, color: '#4b5563', marginTop: 2 }}>{item.description}</p>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', fontSize: metrics.small, color: '#6b7280', whiteSpace: 'nowrap' }}>
                      <div>
                        {formatMonth(item.startDate)}
                        {item.endDate ? ` – ${formatMonth(item.endDate)}` : ''}
                      </div>
                      {item.location && <div>{item.location}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {section.type === 'skills' && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: metrics.gapSm / 2 }}>
                {section.data.items?.map((skill: string, index: number) => (
                  <span
                    key={index}
                    style={{
                      fontSize: metrics.small,
                      padding: '2px 10px',
                      borderRadius: 999,
                      backgroundColor: hexToRgba(accent, 0.1),
                      color: accent,
                      fontWeight: 500,
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}

            {['projects', 'certifications', 'languages', 'hobbies'].includes(section.type) && (
              <ExtraSectionBody section={section} accent={accent} metrics={metrics} />
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
