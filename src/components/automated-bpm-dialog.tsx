'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { automateBPMTransitions, type AutomateBPMTransitionsOutput } from '@/ai/flows/automate-bpm-transitions';
import { Bot, FileVideo, Loader2, Plus, Trash2 } from 'lucide-react';
import { Textarea } from './ui/textarea';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import type { BpmTransition } from '@/lib/types';


export function AutomatedBpmDialog() {
  const [open, setOpen] = useState(false);
  const [videoAnalysis, setVideoAnalysis] = useState('');
  const [transitions, setTransitions] = useState<BpmTransition[]>([{ time: 30, targetBPM: 128, duration: 8 }]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AutomateBPMTransitionsOutput | null>(null);
  const { toast } = useToast();

  const addTransition = () => {
    setTransitions([...transitions, { time: 0, targetBPM: 120, duration: 5 }]);
  };

  const removeTransition = (index: number) => {
    setTransitions(transitions.filter((_, i) => i !== index));
  };

  const updateTransition = (index: number, field: keyof BpmTransition, value: string) => {
    const newTransitions = [...transitions];
    const numValue = parseFloat(value);
    if (!isNaN(numValue)) {
      newTransitions[index][field] = numValue;
      setTransitions(newTransitions);
    }
  };

  const handleSubmit = async () => {
    if (!videoAnalysis) {
      toast({
        variant: "destructive",
        title: "Missing Analysis",
        description: "Please provide a video analysis.",
      });
      return;
    }
    
    setIsLoading(true);
    setResult(null);

    try {
        const response = await automateBPMTransitions({
            videoAnalysis,
            transitionPoints: transitions,
        });
        setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not generate BPM instructions. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Bot className="mr-2 h-4 w-4" /> AI BPM
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Automated BPM Transitions</DialogTitle>
          <DialogDescription>
            Define BPM changes and let AI generate the transition instructions.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div className="grid w-full items-center gap-1.5">
              <Label htmlFor="videoAnalysis">Video Analysis</Label>
              <Textarea 
                id="videoAnalysis" 
                placeholder="e.g., High-energy dance track with a breakdown at 1:15..."
                value={videoAnalysis}
                onChange={e => setVideoAnalysis(e.target.value)}
              />
          </div>
          <div className="space-y-4">
            <Label>Transition Points</Label>
            {transitions.map((t, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="grid gap-1.5 flex-1">
                  <Label htmlFor={`time-${i}`} className="text-xs">Time (s)</Label>
                  <Input id={`time-${i}`} type="number" value={t.time} onChange={e => updateTransition(i, 'time', e.target.value)} />
                </div>
                <div className="grid gap-1.5 flex-1">
                  <Label htmlFor={`targetBPM-${i}`} className="text-xs">Target BPM</Label>
                  <Input id={`targetBPM-${i}`} type="number" value={t.targetBPM} onChange={e => updateTransition(i, 'targetBPM', e.target.value)} />
                </div>
                <div className="grid gap-1.5 flex-1">
                  <Label htmlFor={`duration-${i}`} className="text-xs">Duration (s)</Label>
                  <Input id={`duration-${i}`} type="number" value={t.duration} onChange={e => updateTransition(i, 'duration', e.target.value)} />
                </div>
                <Button variant="ghost" size="icon" onClick={() => removeTransition(i)} disabled={transitions.length <= 1}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
             <Button variant="outline" size="sm" onClick={addTransition}><Plus className="mr-2 h-4 w-4" /> Add Point</Button>
          </div>
        </div>

        {result && (
          <Alert>
            <FileVideo className="h-4 w-4" />
            <AlertTitle>Instructions Generated</AlertTitle>
            <AlertDescription className="mt-2 text-sm">
                {result.instructions}
            </AlertDescription>
          </Alert>
        )}

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isLoading || !videoAnalysis}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
            Generate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
