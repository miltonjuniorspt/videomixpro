'use client';

import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { GitMerge, Waves } from 'lucide-react';
import { AutomatedMixingDialog } from './automated-mixing-dialog';
import { AutomatedBpmDialog } from './automated-bpm-dialog';
import { Slider } from './ui/slider';

interface MixerControlsProps {
  bpm: number;
  masterTempo: boolean;
  onMasterTempoChange: (value: boolean) => void;
  crossfader: number;
  onCrossfaderChange: (value: number) => void;
}

export const MixerControls: FC<MixerControlsProps> = ({ bpm, masterTempo, onMasterTempoChange, crossfader, onCrossfaderChange }) => {
    return (
        <div className="flex flex-col md:flex-row gap-6 items-center">
            <div className="flex flex-col items-center gap-1">
                <div className="text-5xl font-bold font-mono tracking-tighter text-primary">{bpm.toFixed(2)}</div>
                <div className="text-sm font-semibold text-muted-foreground">BPM</div>
            </div>

            <div className="flex flex-col gap-4 items-center">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <Switch id="master-tempo" checked={masterTempo} onCheckedChange={onMasterTempoChange} />
                        <Label htmlFor="master-tempo">Master Tempo</Label>
                    </div>
                     <Button variant="outline"><GitMerge className="mr-2 h-4 w-4"/> Sync BPM</Button>
                     <Button variant="outline"><Waves className="mr-2 h-4 w-4"/> Fade FX</Button>
                </div>
                <div className="w-full max-w-xs flex flex-col items-center gap-1">
                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">CROSSFADER</Label>
                    <Slider 
                        value={[crossfader]} 
                        onValueChange={(v) => onCrossfaderChange(v[0])} 
                        className="w-full"
                        thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                    />
                </div>
            </div>

            <div className="flex items-center gap-2 border-l border-border pl-4">
                <AutomatedMixingDialog />
                <AutomatedBpmDialog />
            </div>
        </div>
    );
};
