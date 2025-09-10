import { z } from 'zod';

const educationSchema = z.object({
  institution: z.string().min(1, 'Institution is required.'),
  degree: z.string().min(1, 'Degree is required.'),
  graduationDate: z.string().min(1, 'Graduation date is required.'),
});

const workExperienceSchema = z.object({
  company: z.string().min(1, 'Company is required.'),
  position: z.string().min(1, 'Position is required.'),
  startDate: z.string().min(1, 'Start date is required.'),
  endDate: z.string().optional(),
  responsibilities: z.string().min(1, 'Responsibilities are required.'),
});

export const formSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Invalid email address.' }),
  phone: z.string().min(10, { message: 'Please enter a valid phone number.' }),
  address: z.string().min(5, { message: 'Please enter a valid address.' }),
  
  education: z.array(educationSchema).min(1, { message: 'At least one education entry is required.' }),
  
  experience: z.array(workExperienceSchema).optional(),

  skills: z.string().min(1, { message: 'Please list at least one skill.' }),
  
  resume: z.any()
    .refine((files) => files?.length > 0, 'Resume is required.')
    .refine((files) => files?.[0]?.size <= 5 * 1024 * 1024, `Max file size is 5MB.`)
    .refine(
      (files) => files?.[0]?.type === 'application/pdf',
      'Only .pdf formats are supported.'
    ),
});

export type FormSchema = z.infer<typeof formSchema>;
