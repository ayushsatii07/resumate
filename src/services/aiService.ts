import type { CVData } from '../types';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';

interface AIResponse {
  content: string;
}

class AIService {
  private apiKey: string | null = null;
  private baseUrl = 'https://generativelanguage.googleapis.com/v1beta';

  constructor() {
    this.apiKey = localStorage.getItem('gemini_api_key') || import.meta.env.VITE_GEMINI_API_KEY || null;
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey.trim() || null;
    if (this.apiKey) {
      localStorage.setItem('gemini_api_key', this.apiKey);
    } else {
      localStorage.removeItem('gemini_api_key');
    }
  }

  getApiKey(): string | null {
    return this.apiKey;
  }

  hasApiKey(): boolean {
    return !!this.apiKey;
  }

  async validateApiKey(key: string): Promise<boolean> {
    const response = await fetch(`${this.baseUrl}/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key.trim(),
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Reply with OK' }] }],
        generationConfig: { maxOutputTokens: 8, temperature: 0 },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || 'Invalid API key');
    }
    return true;
  }

  private async makeRequest(prompt: string): Promise<AIResponse> {
    if (!this.apiKey) {
      throw new Error('Gemini API key not configured. Add your key on the assistant page.');
    }

    const response = await fetch(`${this.baseUrl}/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': this.apiKey,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.5,
          maxOutputTokens: 600,
        },
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.error?.message ||
          `API request failed with status ${response.status}: ${errorData.error?.status || 'Unknown error'}`
      );
    }

    const data = await response.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) {
      throw new Error('Invalid response format from Gemini API');
    }

    return { content: text };
  }

  private formatCVData(cvData: CVData | null): string {
    if (!cvData) {
      return 'No CV data available.';
    }

    let formatted = `CV Title: ${cvData.title}\n\n`;

    cvData.sections.forEach((section) => {
      if (!section.visible) return;

      formatted += `${section.title}:\n`;

      switch (section.type) {
        case 'contact': {
          const contact = section.data || {};
          formatted += `- Name: ${contact.fullName || 'Not provided'}\n`;
          formatted += `- Email: ${contact.email || 'Not provided'}\n`;
          formatted += `- Phone: ${contact.phone || 'Not provided'}\n`;
          formatted += `- Location: ${contact.location || 'Not provided'}\n`;
          if (contact.website) formatted += `- Website: ${contact.website}\n`;
          if (contact.linkedin) formatted += `- LinkedIn: ${contact.linkedin}\n`;
          if (contact.github) formatted += `- GitHub: ${contact.github}\n`;
          break;
        }
        case 'summary':
          formatted += `${section.data?.content || 'No summary provided'}\n`;
          break;
        case 'experience':
          if (section.data?.items?.length) {
            section.data.items.forEach((item: any) => {
              formatted += `- ${item.position} at ${item.company}\n`;
              formatted += `  Location: ${item.location}\n`;
              formatted += `  Period: ${item.startDate} - ${item.current ? 'Present' : item.endDate}\n`;
              formatted += `  Description: ${item.description}\n\n`;
            });
          } else {
            formatted += 'No experience entries\n';
          }
          break;
        case 'education':
          if (section.data?.items?.length) {
            section.data.items.forEach((item: any) => {
              formatted += `- ${item.degree} in ${item.field}\n`;
              formatted += `  Institution: ${item.institution}\n`;
              formatted += `  Location: ${item.location}\n`;
              formatted += `  Period: ${item.startDate} - ${item.endDate}\n`;
              if (item.gpa) formatted += `  GPA: ${item.gpa}\n`;
              if (item.description) formatted += `  Description: ${item.description}\n\n`;
            });
          } else {
            formatted += 'No education entries\n';
          }
          break;
        case 'skills':
          formatted += section.data?.items?.length
            ? section.data.items.join(', ') + '\n'
            : 'No skills listed\n';
          break;
        case 'projects':
          section.data?.items?.forEach((item: any) => {
            formatted += `- ${item.name}: ${item.description}\n`;
            if (item.technologies?.length) formatted += `  Tech: ${item.technologies.join(', ')}\n`;
            formatted += '\n';
          });
          break;
        case 'certifications':
          section.data?.items?.forEach((item: any) => {
            formatted += `- ${item.name} (${item.issuer}, ${item.issueDate})\n`;
          });
          break;
        case 'languages':
          section.data?.items?.forEach((item: any) => {
            formatted += `- ${item.name}: ${item.level}\n`;
          });
          break;
        default:
          formatted += JSON.stringify(section.data, null, 2) + '\n';
      }

      formatted += '\n';
    });

    return formatted;
  }

  async generateResponse(userMessage: string, cvData: CVData | null): Promise<string> {
    const systemPrompt = `You are a concise, accurate CV/resume assistant.

Rules:
- Start directly with the answer. No greetings, flattery, or filler intros.
- Be short and scannable: target 3–5 tight bullet points (1 sentence each), roughly 70–140 words total. Only write longer if the user explicitly asks for a full cover letter or detailed rewrite.
- Give specific, accurate advice grounded strictly in the provided CV. Do not invent facts or metrics.
- Plain text only: no markdown formatting (no **, ##, tables, or code fences).

The user's current CV data is provided below for context.`;

    const cvContext = this.formatCVData(cvData);
    const fullPrompt = `${systemPrompt}\n\nCV data:\n${cvContext}\n\nQuestion: ${userMessage}\n\nConcise answer:`;

    const response = await this.makeRequest(fullPrompt);
    return response.content.trim();
  }

  async generateCoverLetter(
    cvData: CVData | null,
    jobDescription?: string,
    companyName?: string
  ): Promise<string> {
    const prompt = `Generate a professional cover letter based on my CV. ${
      jobDescription ? `The job description is: ${jobDescription}` : ''
    } ${companyName ? `The company is: ${companyName}` : ''}`;

    return this.generateResponse(prompt, cvData);
  }

  async improveSection(
    cvData: CVData | null,
    sectionType: string,
    currentContent: string
  ): Promise<string> {
    const prompt = `You are an expert resume writer. Rewrite the following ${sectionType} text to make it stronger, more specific and achievement-focused. Keep it truthful, use strong action verbs and include measurable results when possible. Return ONLY the rewritten text ready to paste into a resume. Do not add a preamble, labels, notes or markdown fences.

My current CV for context:
${this.formatCVData(cvData)}

Current ${sectionType} text to rewrite:
${currentContent}`;

    const response = await this.makeRequest(prompt);
    return response.content.trim();
  }

  async generateInterviewQuestions(cvData: CVData | null): Promise<string> {
    const prompt = `Based on my CV, generate potential interview questions I might be asked and provide tips on how to answer them effectively.`;

    return this.generateResponse(prompt, cvData);
  }

  async suggestSkills(cvData: CVData | null): Promise<string> {
    const prompt = `Based on my experience and education, suggest additional skills I should consider adding to my CV to make it more competitive.`;

    return this.generateResponse(prompt, cvData);
  }
}

export const aiService = new AIService();
