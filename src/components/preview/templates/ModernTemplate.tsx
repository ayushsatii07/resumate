import type { CVData } from '../../../types';
import { getThemeMetrics } from '../../../utils/theme';
import {
  ExtraSectionBody,
  dateRange,
  formatMonth,
  getSection,
  getVisibleSections,
} from './shared';

interface ModernTemplateProps {
  cv: CVData;
}

export function ModernTemplate({ cv }: ModernTemplateProps) {
  const metrics = getThemeMetrics(cv.themeSettings);
  const accent = cv.themeSettings.accentColor;
  const contactSection = getSection(cv, 'contact');
  const contact = contactSection?.data || {};
  const visibleSections = getVisibleSections(cv);

  const sidebarTypes = ['skills', 'languages', 'certifications'];
  const sidebarSections = visibleSections.filter((s) => sidebarTypes.includes(s.type));
  const mainSections = visibleSections.filter((s) => !sidebarTypes.includes(s.type));

  return (
    <div
      className="w-full min-h-[1123px] flex bg-white text-[#111827]"
      style={{
        fontSize: metrics.base,
        lineHeight: metrics.lineHeight,
        fontFamily: "'Public Sans', Arial, Helvetica, sans-serif",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: '34%',
          backgroundColor: accent,
          color: '#ffffff',
          padding: metrics.padding * 0.75,
          display: 'flex',
          flexDirection: 'column',
          gap: metrics.gap,
        }}
      >
        {contactSection?.visible && (
          <div>
            <div
              style={{
                width: 88,
                height: 88,
                borderRadius: '50%',
                backgroundColor: 'rgba(0,0,0,0.18)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: metrics.h1 * 0.8,
                fontWeight: 700,
                margin: '0 auto',
                marginBottom: metrics.gapSm,
              }}
            >
              {contact.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h1 style={{ fontSize: metrics.h1 * 0.85, fontWeight: 700, textAlign: 'center', lineHeight: 1.15 }}>
              {contact.fullName || 'Your Name'}
            </h1>
            <div
              style={{
                marginTop: metrics.gapSm,
                fontSize: metrics.small,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                wordBreak: 'break-word',
              }}
            >
              {contact.email && <span>{contact.email}</span>}
              {contact.phone && <span>{contact.phone}</span>}
              {contact.location && <span>{contact.location}</span>}
              {contact.website && <span>{contact.website}</span>}
              {contact.linkedin && <span>{contact.linkedin}</span>}
              {contact.github && <span>{contact.github}</span>}
            </div>
          </div>
        )}

        {sidebarSections.map((section) => (
          <div key={section.id}>
            <h2
              style={{
                fontSize: metrics.h2,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: metrics.gapSm,
                borderBottom: '1px solid rgba(255,255,255,0.3)',
                paddingBottom: 4,
              }}
            >
              {section.title}
            </h2>

            {section.type === 'skills' && (
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {section.data.items?.map((skill: string, index: number) => (
                  <li
                    key={index}
                    style={{
                      fontSize: metrics.small,
                      lineHeight: 1.4,
                      color: '#ffffff',
                      padding: '5px 0',
                      borderBottom:
                        index < section.data.items.length - 1
                          ? '1px solid rgba(255,255,255,0.16)'
                          : 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: '50%',
                        backgroundColor: 'rgba(255,255,255,0.75)',
                        flexShrink: 0,
                      }}
                    />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.type !== 'skills' && (
              <ExtraSectionBody section={section} accent="#ffffff" metrics={metrics} dark />
            )}
          </div>
        ))}
      </aside>

      {/* Main content */}
      <main
        style={{
          width: '66%',
          padding: metrics.padding,
          display: 'flex',
          flexDirection: 'column',
          gap: metrics.gap,
        }}
      >
        {mainSections.map((section) => (
          <section key={section.id}>
            <h2
              style={{
                fontSize: metrics.h2,
                fontWeight: 700,
                color: accent,
                marginBottom: metrics.gapSm,
              }}
            >
              {section.title}
            </h2>

            {section.type === 'summary' && (
              <p style={{ color: '#374151' }}>{section.data.content}</p>
            )}

            {section.type === 'experience' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: metrics.gapSm * 1.4 }}>
                {section.data.items?.map((item: any, index: number) => (
                  <div key={item.id || index} style={{ position: 'relative', paddingLeft: 18 }}>
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        top: 6,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: accent,
                      }}
                    />
                    <div style={{ fontWeight: 600, fontSize: metrics.h3 }}>{item.position}</div>
                    <div style={{ color: '#4b5563', fontWeight: 500 }}>{item.company}</div>
                    <div style={{ fontSize: metrics.small, color: '#6b7280', marginBottom: 3 }}>
                      {[dateRange(item), item.location].filter(Boolean).join(' • ')}
                    </div>
                    {item.description && (
                      <p style={{ fontSize: metrics.small, color: '#374151', whiteSpace: 'pre-line' }}>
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
                  <div key={item.id || index}>
                    <div style={{ fontWeight: 600, fontSize: metrics.h3 }}>
                      {item.degree}
                      {item.field ? ` in ${item.field}` : ''}
                    </div>
                    <div style={{ color: '#4b5563' }}>{item.institution}</div>
                    <div style={{ fontSize: metrics.small, color: '#6b7280' }}>
                      {formatMonth(item.startDate)}
                      {item.endDate ? ` – ${formatMonth(item.endDate)}` : ''}
                      {item.gpa ? ` • GPA: ${item.gpa}` : ''}
                    </div>
                    {item.description && (
                      <p style={{ fontSize: metrics.small, color: '#374151', marginTop: 2 }}>{item.description}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {['projects', 'hobbies'].includes(section.type) && (
              <ExtraSectionBody section={section} accent={accent} metrics={metrics} />
            )}
          </section>
        ))}
      </main>
    </div>
  );
}
