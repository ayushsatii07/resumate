import { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Plus,
} from 'lucide-react';
import { LogoMark } from '../components/ui/LogoMark';
import { Button } from '../components/ui/Button';
import { AuthModal } from '../components/auth/AuthModal';
import { ScaledCVPreview } from '../components/preview/ScaledCVPreview';
import { TEMPLATES } from '../data/templates';
import { createSampleCV } from '../data/sampleCv';
import { computeAtsScore } from '../utils/atsScore';

const DESK_NOTES = [
  {
    title: 'Four distinct layouts',
    meta: 'Minimal, Modern, Creative, Executive',
    description:
      'Switch templates at any point without retyping a word. Each one shares your sections, font scale, and spacing.',
  },
  {
    title: 'Real A4 sheet as you type',
    meta: 'Live scaled preview',
    description:
      'What you see beside the editor is the actual 210 × 297 mm page, with zoom controls so nothing surprises you at print time.',
  },
  {
    title: 'Honest strength checklist',
    meta: 'Score out of 100',
    description:
      'Checks contact details, measurable results, skills, and links, then points plainly to anything missing.',
  },
  {
    title: 'Ready-to-send exports',
    meta: 'PDF, Word (.doc), plain text',
    description:
      'Download a print-ready multi-page PDF, an editable Word document, or clean text for picky application portals.',
  },
  {
    title: 'Private by default',
    meta: 'Local browser storage',
    description:
      'Your drafts save automatically right in this browser. No account server, no tracking, nothing leaves unless you ask.',
  },
  {
    title: 'Optional writing help',
    meta: 'Bring your own Gemini key',
    description:
      'Tighten a summary, polish a bullet, or draft a cover letter only when you want a second pair of eyes.',
  },
];

const WORKFLOW_STEPS = [
  {
    title: 'Pick a sheet',
    text: 'Open a blank page or start with the sample resume so every section is already laid out.',
  },
  {
    title: 'Write in plain blocks',
    text: 'Contact, summary, experience, education, skills, projects, certifications, languages, and hobbies. Drag to reorder.',
  },
  {
    title: 'Tune the feel',
    text: 'Swap templates, pick an accent ink, adjust text size and breathing room, and clear the strength checklist.',
  },
  {
    title: 'Take it with you',
    text: 'Export to PDF, Word, or plain text whenever you are ready to hit send.',
  },
];

const SWATCHES = ['#1F6F5C', '#0369A1', '#BE185D', '#1E3A8A', '#1C1B18'];

const FAQS = [
  {
    question: 'Do I need an account?',
    answer:
      'No. Use the built-in demo account to try everything right away. Registering just labels your resumes inside this browser.',
  },
  {
    question: 'Will my resume be saved?',
    answer:
      'Yes. Changes save automatically to browser storage as you type, and your last open resume comes back after a reload.',
  },
  {
    question: 'Can I edit my resume later?',
    answer:
      'Any time. Open any saved resume from the dashboard, switch the template or wording, and export a fresh copy.',
  },
  {
    question: 'Is the writing assistant required?',
    answer:
      'Not at all. Every editor, preview, score, and export feature works without an API key.',
  },
];

export function LandingPage() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('register');
  const [activeTemplateId, setActiveTemplateId] = useState(TEMPLATES[0].id);
  const [activeAccent, setActiveAccent] = useState(TEMPLATES[0].accent);
  const prefersReducedMotion = useReducedMotion();

  const openAuth = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };

  const scrollToTemplates = () => {
    document.getElementById('templates')?.scrollIntoView({ behavior: 'smooth' });
  };

  const samples = useMemo(
    () =>
      TEMPLATES.map((template) => ({
        template,
        cv: createSampleCV(template.id, template.accent),
      })),
    []
  );

  const activeHeroSample = useMemo(() => {
    const base = samples.find((s) => s.template.id === activeTemplateId) ?? samples[0];
    return {
      ...base.cv,
      themeSettings: {
        ...base.cv.themeSettings,
        accentColor: activeAccent,
      },
    };
  }, [samples, activeTemplateId, activeAccent]);

  const behindHeroSample = useMemo(() => {
    const nextIndex = (TEMPLATES.findIndex((t) => t.id === activeTemplateId) + 1) % samples.length;
    return samples[nextIndex].cv;
  }, [samples, activeTemplateId]);

  const sampleScore = useMemo(() => computeAtsScore(samples[0].cv), [samples]);

  const handleSelectHeroTemplate = (id: string, defaultAccent: string) => {
    setActiveTemplateId(id);
    setActiveAccent(defaultAccent);
  };

  const easeOutExpo = [0.22, 1, 0.36, 1] as const;

  return (
    <div className="min-h-screen bg-gray-900 overflow-x-clip">
      {/* Hero — The Writing Desk */}
      <section className="px-4 sm:px-6 pt-12 pb-20 sm:pt-16 lg:pt-20 border-b border-gray-700">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-14 items-start">
          {/* Editorial copy column */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: easeOutExpo }}
            className="lg:pt-6"
          >
            <h1 className="font-display text-[2.75rem] sm:text-[3.5rem] lg:text-[4.15rem] text-gray-100 leading-[1.05] tracking-[-0.02em] mb-6">
              Craft a resume
              <br />
              that feels{' '}
              <span className="italic text-brand-500">unmistakably</span>
              <br />
              yours.
            </h1>

            <p className="text-lg text-gray-400 mb-9 max-w-[46ch] leading-relaxed">
              A quiet, browser-based desk for writing clear resumes. Pick a layout,
              tune the ink and spacing, see the real A4 page live, and export when
              it reads right.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-10">
              <Button size="lg" onClick={() => openAuth('register')} className="px-7">
                Start writing
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={scrollToTemplates}
                className="px-7"
              >
                Browse layouts
              </Button>
            </div>

            {/* Interactive desk controls */}
            <div className="border-t border-gray-700 pt-6 max-w-lg">
              <p className="text-xs font-semibold tracking-wider uppercase text-gray-500 mb-3">
                Try the sheet on the right
              </p>
              <div className="flex flex-wrap gap-2 mb-4" role="tablist" aria-label="Preview template">
                {TEMPLATES.map((template) => {
                  const selected = template.id === activeTemplateId;
                  return (
                    <button
                      key={template.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => handleSelectHeroTemplate(template.id, template.accent)}
                      className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-colors border ${
                        selected
                          ? 'bg-gray-100 text-white border-gray-100'
                          : 'bg-gray-800 text-gray-300 border-gray-700 hover:border-gray-500 hover:text-gray-100'
                      }`}
                    >
                      {template.name}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-500">Ink:</span>
                <div className="flex items-center gap-2">
                  {SWATCHES.map((swatch) => {
                    const selected = activeAccent.toLowerCase() === swatch.toLowerCase();
                    return (
                      <button
                        key={swatch}
                        type="button"
                        onClick={() => setActiveAccent(swatch)}
                        aria-label={`Use accent color ${swatch}`}
                        aria-pressed={selected}
                        className={`w-6 h-6 rounded-full transition-transform ${
                          selected ? 'ring-2 ring-offset-2 ring-gray-100 ring-offset-gray-900 scale-105' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: swatch }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>

          {/* Layered paper desk preview */}
          <div className="relative mx-auto w-full max-w-[440px] lg:max-w-none pt-2 pb-6 sm:px-4">
            {/* Back sheet peeking at a soft natural angle */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, rotate: 0, y: 18 }}
              animate={{ opacity: 1, rotate: 3.5, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: easeOutExpo }}
              className="hidden sm:block absolute inset-x-8 top-4 bottom-8 rounded-lg border border-gray-700 bg-white shadow-md overflow-hidden origin-bottom-right"
              aria-hidden="true"
            >
              <ScaledCVPreview cv={behindHeroSample} clip />
            </motion.div>

            {/* Front active sheet */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, rotate: 0 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              transition={{ duration: 0.65, ease: easeOutExpo }}
              className="relative rounded-lg border border-gray-700 bg-white shadow-xl overflow-hidden transition-transform duration-300 hover:rotate-0"
            >
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTemplateId}-${activeAccent}`}
                  initial={prefersReducedMotion ? false : { opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0.35 }}
                  transition={{ duration: 0.22 }}
                >
                  <ScaledCVPreview cv={activeHeroSample} clip />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="mt-4 flex items-center justify-between text-xs text-gray-500 px-1">
              <span>Live sample — Alex Morgan (A4)</span>
              <span className="tabular-nums">
                {sampleScore.score}/100 strength check
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Ledger — What's on the desk */}
      <section id="features" className="px-4 sm:px-6 py-20 lg:py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[0.85fr_1.4fr] gap-12 lg:gap-16">
          <div className="lg:sticky lg:top-24 self-start">
            <h2 className="font-display text-3xl sm:text-[2.6rem] text-gray-100 leading-[1.1] mb-4">
              Built like a tool you actually want to sit with.
            </h2>
            <p className="text-gray-400 leading-relaxed max-w-[38ch]">
              No pop-ups, no paywall walls on your own PDF, and no cluttered dashboards.
              Just a calm editor that lets the page do the talking.
            </p>
          </div>

          <div className="divide-y divide-gray-700 border-y border-gray-700">
            {DESK_NOTES.map((item) => (
              <div
                key={item.title}
                className="py-6 sm:py-7 grid sm:grid-cols-[1fr_1.35fr] gap-2 sm:gap-8 items-baseline group"
              >
                <div>
                  <h3 className="text-lg font-semibold text-gray-100 group-hover:text-brand-500 transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">{item.meta}</p>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Staggered Template Gallery */}
      <section
        id="templates"
        className="px-4 sm:px-6 py-20 lg:py-24 bg-gray-950 border-y border-gray-700 scroll-mt-16"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl sm:text-[2.6rem] text-gray-100 leading-[1.1] mb-3">
                Four quiet sheets, one shared draft.
              </h2>
              <p className="text-gray-400 leading-relaxed">
                Every preview below is rendered with the exact same sample resume so you
                can compare structure honestly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => openAuth('register')}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-500 hover:text-brand-600 transition-colors self-start md:self-auto"
            >
              Open the editor
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 items-start">
            {samples.map(({ template, cv }, idx) => (
              <div
                key={template.id}
                className={`group flex flex-col ${idx % 2 === 1 ? 'lg:mt-10' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => openAuth('register')}
                  className="text-left rounded-lg overflow-hidden border border-gray-700 bg-white shadow-sm transition-all duration-300 group-hover:shadow-lg group-hover:-translate-y-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-950"
                  aria-label={`Start with the ${template.name} template`}
                >
                  <ScaledCVPreview cv={cv} clip />
                </button>
                <div className="mt-4 flex items-baseline justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: template.accent }}
                    />
                    <h3 className="text-base font-semibold text-gray-100">
                      {template.name}
                    </h3>
                  </div>
                  <span className="text-xs text-gray-500 group-hover:text-brand-500 transition-colors">
                    Use →
                  </span>
                </div>
                <p className="text-sm text-gray-400 leading-snug mt-1">
                  {template.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Process + Live Strength Checklist */}
      <section id="how-it-works" className="px-4 sm:px-6 py-20 lg:py-24 scroll-mt-16">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-16 items-start">
          <div>
            <h2 className="font-display text-3xl sm:text-[2.6rem] text-gray-100 leading-[1.1] mb-4">
              From blank page to finished PDF in one sitting.
            </h2>
            <p className="text-gray-400 leading-relaxed mb-10 max-w-[48ch]">
              The flow is short on purpose. You spend your energy on the words, not
              fighting margins in a word processor.
            </p>

            <ol className="divide-y divide-gray-700 border-t border-gray-700">
              {WORKFLOW_STEPS.map((step, index) => (
                <li key={step.title} className="py-5 grid grid-cols-[2.25rem_1fr] gap-4 items-baseline">
                  <span className="font-display text-xl text-brand-500 tabular-nums">
                    {index + 1}.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-gray-100 mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Real computed strength checklist from sample resume */}
          <div className="rounded-2xl bg-gray-800 border border-gray-700 p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-gray-700">
              <div>
                <h3 className="text-base font-semibold text-gray-100">
                  Sample strength check
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Computed live on Alex Morgan&apos;s sheet
                </p>
              </div>
              <div className="w-14 h-14 rounded-full border-4 border-brand-500 flex items-center justify-center flex-shrink-0">
                <span className="text-lg font-semibold text-gray-100 tabular-nums">
                  {sampleScore.score}
                </span>
              </div>
            </div>

            <ul className="space-y-3">
              {sampleScore.checks.map((check) => (
                <li key={check.id} className="flex items-start gap-2.5 text-sm">
                  <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-3 h-3" />
                  </span>
                  <span className="text-gray-300 leading-snug">{check.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="px-4 sm:px-6 py-20 bg-gray-950 border-y border-gray-700 scroll-mt-16"
      >
        <div className="max-w-4xl mx-auto grid md:grid-cols-[0.8fr_1.4fr] gap-8 md:gap-12">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl text-gray-100 leading-[1.1] mb-3">
              Common questions
            </h2>
            <p className="text-sm text-gray-400 leading-relaxed">
              Short, plain answers before you start.
            </p>
          </div>
          <div className="divide-y divide-gray-700 border-y border-gray-700">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group py-5">
                <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-base font-medium text-gray-100">
                  {faq.question}
                  <Plus className="w-4 h-4 text-gray-400 transition-transform duration-200 group-open:rotate-45 flex-shrink-0" />
                </summary>
                <p className="text-sm text-gray-400 leading-relaxed mt-3 max-w-xl">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Closing Callout */}
      <section className="px-4 sm:px-6 py-20">
        <div className="max-w-6xl mx-auto rounded-2xl bg-brand-500 text-white px-7 sm:px-14 py-14 sm:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl sm:text-[2.75rem] leading-[1.08] mb-3">
              Ready when the draft is.
            </h2>
            <p className="text-white/85 leading-relaxed">
              Open the demo account in a click, pick a layout, and leave with a clean
              PDF saved right on your computer.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              className="!bg-white !text-brand-700 hover:!bg-gray-50 px-7"
              onClick={() => openAuth('register')}
            >
              Create your resume
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button
              variant="ghost"
              size="lg"
              className="!text-white hover:!bg-white/15 px-6"
              onClick={() => openAuth('login')}
            >
              Sign in
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 sm:px-6 py-10 border-t border-gray-700">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <LogoMark className="w-8 h-8 flex-shrink-0" />
            <span className="font-script text-2xl leading-none tracking-wide text-gray-100">
              Resu<span className="text-brand-500">Mate</span>
            </span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#features" className="hover:text-gray-100 transition-colors">
              Features
            </a>
            <a href="#templates" className="hover:text-gray-100 transition-colors">
              Templates
            </a>
            <a href="#how-it-works" className="hover:text-gray-100 transition-colors">
              How it works
            </a>
            <a href="#faq" className="hover:text-gray-100 transition-colors">
              FAQ
            </a>
          </div>
        </div>
      </footer>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        initialMode={authMode}
      />
    </div>
  );
}
