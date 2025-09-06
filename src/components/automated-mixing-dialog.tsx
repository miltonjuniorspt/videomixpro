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
import { automateMixingPoints, type AutomateMixingPointsOutput } from '@/ai/flows/automate-mixing-points';
import { Bot, FileVideo, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

function fileToDataUri(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
}

export function AutomatedMixingDialog() {
  const [open, setOpen] = useState(false);
  const [video1, setVideo1] = useState<File | null>(null);
  const [video2, setVideo2] = useState<File | null>(null);
  const [analysisType, setAnalysisType] = useState<'beatTransitions' | 'sceneChanges'>('beatTransitions');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<AutomateMixingPointsOutput | null>(null);
  const { toast } = useToast();

  const handleSubmit = async () => {
    if (!video1 || !video2) {
      toast({
        variant: "destructive",
        title: "Missing Files",
        description: "Please select both video files.",
      });
      return;
    }
    
    setIsLoading(true);
    setResult(null);

    try {
        const [video1DataUri, video2DataUri] = await Promise.all([
            fileToDataUri(video1),
            fileToDataUri(video2),
        ]);

        const response = await automateMixingPoints({
            video1DataUri,
            video2DataUri,
            analysisType,
        });

        setResult(response);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: "Could not analyze the videos. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" className="bg-accent hover:bg-accent/90 text-accent-foreground">
          <Bot className="mr-2 h-4 w-4" /> AI Mix
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Automated Mixing Points</DialogTitle>
          <DialogDescription>
            Let AI analyze two tracks and suggest optimal mixing points.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
            <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="video1">Video 1</Label>
                <Input id="video1" type="file" accept="video/*" onChange={e => setVideo1(e.target.files?.[0] || null)} />
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="video2">Video 2</Label>
                <Input id="video2" type="file" accept="video/*" onChange={e => setVideo2(e.target.files?.[0] || null)} />
            </div>
            <div className="grid w-full max-w-sm items-center gap-1.5">
                <Label htmlFor="analysisType">Analysis Type</Label>
                <Select value={analysisType} onValueChange={(v: any) => setAnalysisType(v)}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select analysis type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="beatTransitions">Beat Transitions</SelectItem>
                        <SelectItem value="sceneChanges">Scene Changes</SelectItem>
                    </SelectContent>
                </Select>
            </div>
        </div>
        {result && (
          <Alert>
            <FileVideo className="h-4 w-4" />
            <AlertTitle>Analysis Complete</AlertTitle>
            <AlertDescription>
              <ul className="mt-2 text-sm space-y-1">
                <li><strong>Mix Points:</strong> {result.mixingPoints.join(', ')}s</li>
                <li><strong>Transition Length:</strong> {result.transitionLength}s</li>
                <li className="pt-1"><strong>Notes:</strong> {result.notes}</li>
              </ul>
            </AlertDescription>
          </Alert>
        )}
        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isLoading || !video1 || !video2}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
            Analyze
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
