'use server';

/**
 * @fileOverview A flow to automate the detection of optimal mixing points in video tracks.
 *
 * - automateMixingPoints - A function that analyzes video tracks and suggests mixing points.
 * - AutomateMixingPointsInput - The input type for the automateMixingPoints function.
 * - AutomateMixingPointsOutput - The return type for the automateMixingPoints function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomateMixingPointsInputSchema = z.object({
  video1DataUri: z
    .string()
    .describe(
      'The first video track, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'      
    ),
  video2DataUri: z
    .string()
    .describe(
      'The second video track, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'      
    ),
  analysisType: z
    .enum(['beatTransitions', 'sceneChanges'])
    .describe('The type of analysis to perform on the video tracks.'),
});
export type AutomateMixingPointsInput = z.infer<typeof AutomateMixingPointsInputSchema>;

const AutomateMixingPointsOutputSchema = z.object({
  mixingPoints: z
    .array(z.number())
    .describe('Array of suggested mixing points in seconds.'),
  transitionLength: z
    .number()
    .describe('Suggested transition length in seconds.'),
  notes: z
    .string()
    .describe('Any additional notes or suggestions for mixing.'),
});
export type AutomateMixingPointsOutput = z.infer<typeof AutomateMixingPointsOutputSchema>;

export async function automateMixingPoints(
  input: AutomateMixingPointsInput
): Promise<AutomateMixingPointsOutput> {
  return automateMixingPointsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automateMixingPointsPrompt',
  input: {schema: AutomateMixingPointsInputSchema},
  output: {schema: AutomateMixingPointsOutputSchema},
  prompt: `You are an AI video mixing assistant. Analyze the two provided video tracks and suggest optimal mixing points based on beat transitions or scene changes, as requested.  Provide the mixing points as a JSON array of numbers (seconds), a suggested transition length in seconds, and any additional notes.

Video 1: {{media url=video1DataUri}}
Video 2: {{media url=video2DataUri}}

Analysis Type: {{{analysisType}}}

Be concise.`,
});

const automateMixingPointsFlow = ai.defineFlow(
  {
    name: 'automateMixingPointsFlow',
    inputSchema: AutomateMixingPointsInputSchema,
    outputSchema: AutomateMixingPointsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
