'use server';

/**
 * @fileOverview A flow to detect the first significant bass beat in a video track.
 *
 * - detectFirstBeat - A function that analyzes a video track and returns the timestamp of the first beat.
 * - DetectFirstBeatInput - The input type for the detectFirstBeat function.
 * - DetectFirstBeatOutput - The return type for the detectFirstBeat function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectFirstBeatInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "The video track, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectFirstBeatInput = z.infer<typeof DetectFirstBeatInputSchema>;

const DetectFirstBeatOutputSchema = z.object({
  beatTimestamp: z
    .number()
    .describe('The timestamp in seconds of the first significant bass beat detected in the audio of the video.'),
});
export type DetectFirstBeatOutput = z.infer<typeof DetectFirstBeatOutputSchema>;

export async function detectFirstBeat(
  input: DetectFirstBeatInput
): Promise<DetectFirstBeatOutput> {
  return detectFirstBeatFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectFirstBeatPrompt',
  input: {schema: DetectFirstBeatInputSchema},
  output: {schema: DetectFirstBeatOutputSchema},
  prompt: `You are an expert audio engineer specializing in beat detection. Analyze the audio from the provided video and identify the exact timestamp, in seconds, of the first significant bass beat (kick drum). The timestamp should be a number.

Video: {{media url=videoDataUri}}

Return only the timestamp of the first strong bass beat.`,
});

const detectFirstBeatFlow = ai.defineFlow(
  {
    name: 'detectFirstBeatFlow',
    inputSchema: DetectFirstBeatInputSchema,
    outputSchema: DetectFirstBeatOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
