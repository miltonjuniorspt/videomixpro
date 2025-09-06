'use server';

import { config } from 'dotenv';
config();

import '@/ai/flows/automate-bpm-transitions.ts';
import '@/ai/flows/automate-mixing-points.ts';
import '@/ai/flows/detect-bpm.ts';
