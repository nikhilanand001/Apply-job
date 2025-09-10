'use server';

import { extractResumeData } from '@/ai/flows/resume-data-extraction';
import type { ResumeDataExtractionInput, ResumeDataExtractionOutput } from '@/ai/flows/resume-data-extraction';

export async function parseResume(input: ResumeDataExtractionInput): Promise<ResumeDataExtractionOutput> {
  try {
    const result = await extractResumeData(input);
    return result;
  } catch (error) {
    console.error("Error parsing resume:", error);
    throw new Error("Failed to parse resume. The AI model may be unable to read this file format.");
  }
}
