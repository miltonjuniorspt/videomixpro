'use server';

/**
 * @fileOverview A flow to detect the BPM of a video track.
 *
 * - detectBPM - A function that analyzes a video track and returns its BPM.
 * - DetectBPMInput - The input type for the detectBPM function.
 * - DetectBPMOutput - The return type for the detectBPM function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectBPMInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video track, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectBPMInput = z.infer<typeof DetectBPMInputSchema>;

const DetectBPMOutputSchema = z.object({
  bpm: z.number().describe('The detected beats per minute (BPM) of the video track.'),
});
export type DetectBPMOutput = z.infer<typeof DetectBPMOutputSchema>;

export async function detectBPM(input: DetectBPMInput): Promise<DetectBPMOutput> {
  return detectBPMFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectBPMPrompt',
  input: {schema: DetectBPMInputSchema},
  output: {schema: DetectBPMOutputSchema},
  prompt: `You are an expert audio analyst. Analyze the provided video track and determine its beats per minute (BPM).

Video: {{media url=videoDataUri}}

Provide only the BPM value.`,
});

const detectBPMFlow = ai.defineFlow(
  {
    name: 'detectBPMFlow',
    inputSchema: DetectBPMInputSchema,
    outputSchema: DetectBPMOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
