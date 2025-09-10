'use server';

/**
 * @fileOverview Resume data extraction flow.
 *
 * This file defines a Genkit flow that extracts information from a resume PDF.
 * It includes the flow definition, input/output schemas, and a wrapper function.
 *
 * @exports {extractResumeData} - The main function to trigger the resume data extraction flow.
 * @exports {ResumeDataExtractionInput} - The input type for the extractResumeData function.
 * @exports {ResumeDataExtractionOutput} - The return type for the extractResumeData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import * as fs from 'fs';

const ResumeDataExtractionInputSchema = z.object({
  resumeDataUri: z
    .string()
    .describe(
      "The resume PDF file as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ResumeDataExtractionInput = z.infer<typeof ResumeDataExtractionInputSchema>;

const ResumeDataExtractionOutputSchema = z.object({
  personalInformation: z.object({
    name: z.string().describe('The full name of the applicant.'),
    email: z.string().email().describe('The email address of the applicant.'),
    phone: z.string().describe('The phone number of the applicant.'),
    address: z.string().describe('The full address of the applicant.'),
  }).describe('Personal information extracted from the resume.'),
  educationDetails: z.array(
    z.object({
      institution: z.string().describe('The name of the educational institution.'),
      degree: z.string().describe('The degree obtained.'),
      graduationDate: z.string().describe('The graduation date.'),
    })
  ).describe('Education details extracted from the resume.'),
  workExperience: z.array(
    z.object({
      company: z.string().describe('The name of the company.'),
      position: z.string().describe('The job position held.'),
      startDate: z.string().describe('The start date of the job.'),
      endDate: z.string().describe('The end date of the job.'),
      responsibilities: z.string().describe('Key responsibilities in the job.'),
    })
  ).describe('Work experience extracted from the resume.'),
  skills: z.array(z.string()).describe('A list of skills extracted from the resume.'),
});
export type ResumeDataExtractionOutput = z.infer<typeof ResumeDataExtractionOutputSchema>;

export async function extractResumeData(input: ResumeDataExtractionInput): Promise<ResumeDataExtractionOutput> {
  return resumeDataExtractionFlow(input);
}

const resumeDataExtractionPrompt = ai.definePrompt({
  name: 'resumeDataExtractionPrompt',
  input: { schema: ResumeDataExtractionInputSchema },
  output: { schema: ResumeDataExtractionOutputSchema },
  prompt: `You are an expert resume parser.

  Extract the following information from the resume provided. Respond in JSON format.

  Resume: {{media url=resumeDataUri}}
  `,
});

const resumeDataExtractionFlow = ai.defineFlow(
  {
    name: 'resumeDataExtractionFlow',
    inputSchema: ResumeDataExtractionInputSchema,
    outputSchema: ResumeDataExtractionOutputSchema,
  },
  async input => {
    const { output } = await resumeDataExtractionPrompt(input);
    return output!;
  }
);
