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

interface ExecutiveTemplateProps {
  cv: CVData;
}

export function ExecutiveTemplate({ cv }: ExecutiveTemplateProps) {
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
        fontFamily: 'Georgia, "Times New Roman", serif',
      }}
    >
      {contactSection?.visible && (
        <header
          style={{
            borderTop: `4px solid ${accent}`,
            paddingTop: metrics.gapSm,
            marginBottom: metrics.gap,
          }}
        >
          <h1
            style={{
              fontSize: metrics.h1,
              fontWeight: 700,
              letterSpacing: '0.04em',
              color: '#111827',
              lineHeight: 1.1,
            }}
          >
            {contact.fullName || 'Your Name'}
          </h1>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: `4px ${metrics.gapSm * 1.5}px`,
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
            <div style={{ display: 'flex', alignItems: 'center', gap: metrics.gapSm, marginBottom: metrics.gapSm }}>
              <h2
                style={{
                  fontSize: metrics.h2,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  color: accent,
                  whiteSpace: 'nowrap',
                }}
              >
                {section.title}
              </h2>
              <div style={{ flex: 1, height: 1, backgroundColor: hexToRgba(accent, 0.35) }} />
            </div>

            {section.type === 'summary' && (
              <p style={{ color: '#374151' }}>{section.data.content}</p>
            )}

            {section.type === 'experience' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm * 1.3 }}>
                {section.data.items?.map((item: any, index: number) => (
                  <div key={item.id || index}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, alignItems: 'baseline' }}>
                      <div style={{ fontWeight: 700, fontSize: metrics.h3 }}>{item.position}</div>
                      <div style={{ fontSize: metrics.small, color: '#6b7280', whiteSpace: 'nowrap' }}>
                        {dateRange(item)}
                      </div>
                    </div>
                    <div style={{ fontStyle: 'italic', color: accent, fontSize: metrics.small }}>
                      {[item.company, item.location].filter(Boolean).join(' — ')}
                    </div>
                    {item.description && (
                      <p
                        style={{
                          color: '#374151',
                          fontSize: metrics.small,
                          whiteSpace: 'pre-line',
                          marginTop: 3,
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
                      <div style={{ fontWeight: 700, fontSize: metrics.small }}>
                        {item.degree}
                        {item.field ? `, ${item.field}` : ''}
                      </div>
                      <div style={{ color: '#4b5563', fontSize: metrics.small }}>{item.institution}</div>
                      {item.gpa && (
                        <div style={{ fontSize: metrics.tiny, color: '#6b7280' }}>GPA: {item.gpa}</div>
                      )}
                      {item.description && (
                        <p style={{ fontSize: metrics.small, color: '#374151', marginTop: 2 }}>{item.description}</p>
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
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: `${metrics.gapSm / 2}px 6px` }}>
                {section.data.items?.map((skill: string, index: number) => (
                  <span key={index} style={{ fontSize: metrics.small, color: '#374151' }}>
                    {skill}
                    {index < section.data.items.length - 1 ? '  •' : ''}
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
