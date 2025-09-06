'use server';

/**
 * @fileOverview A flow to automate BPM transitions in video mixing.
 *
 * - automateBPMTransitions - A function that automates BPM transitions based on user-defined points in a video.
 * - AutomateBPMTransitionsInput - The input type for the automateBPMTransitions function.
 * - AutomateBPMTransitionsOutput - The return type for the automateBPMTransitions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomateBPMTransitionsInputSchema = z.object({
  videoAnalysis: z
    .string()
    .describe(
      'Analysis of the video track to help determine appropriate BPM transition points and durations.'
    ),
  transitionPoints: z
    .array(z.object({
      time: z.number().describe('The time in seconds where the BPM transition should start.'),
      targetBPM: z.number().describe('The target BPM at the end of the transition.'),
      duration: z.number().describe('The duration of the transition in seconds.'),
    }))
    .describe('An array of transition points, each specifying a time, target BPM, and duration.'),
});
export type AutomateBPMTransitionsInput = z.infer<typeof AutomateBPMTransitionsInputSchema>;

const AutomateBPMTransitionsOutputSchema = z.object({
  instructions: z
    .string()
    .describe(
      'Instructions for automatically adjusting the BPM of the video, including specific adjustments at each transition point.'
    ),
});
export type AutomateBPMTransitionsOutput = z.infer<typeof AutomateBPMTransitionsOutputSchema>;

export async function automateBPMTransitions(
  input: AutomateBPMTransitionsInput
): Promise<AutomateBPMTransitionsOutput> {
  return automateBPMTransitionsFlow(input);
}

const automateBPMTransitionsPrompt = ai.definePrompt({
  name: 'automateBPMTransitionsPrompt',
  input: {schema: AutomateBPMTransitionsInputSchema},
  output: {schema: AutomateBPMTransitionsOutputSchema},
  prompt: `You are an expert video mixing assistant. Based on the video analysis and specified transition points, provide detailed instructions on how to automate the BPM transitions in the video.

Video Analysis: {{{videoAnalysis}}}

Transition Points:
{{#each transitionPoints}}
  - Time: {{time}}s, Target BPM: {{targetBPM}}, Duration: {{duration}}s
{{/each}}

Instructions: Provide clear and concise instructions for automating the BPM transitions, taking into account the specified timing, target BPMs, and transition durations.`,
});

const automateBPMTransitionsFlow = ai.defineFlow(
  {
    name: 'automateBPMTransitionsFlow',
    inputSchema: AutomateBPMTransitionsInputSchema,
    outputSchema: AutomateBPMTransitionsOutputSchema,
  },
  async input => {
    const {output} = await automateBPMTransitionsPrompt(input);
    return output!;
  }
);
