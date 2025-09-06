'use client';

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Headphones } from "lucide-react";
import { cn } from "@/lib/utils";

type EqState = { high: number; mid: number; low: number };

interface ChannelMixerProps {
    volume1: number;
    setVolume1: (val: number) => void;
    volume2: number;
    setVolume2: (val: number) => void;
    eq1: EqState;
    setEq1: (val: EqState) => void;
    eq2: EqState;
    setEq2: (val: EqState) => void;
    gain1: number;
    setGain1: (val: number) => void;
    gain2: number;
    setGain2: (val: number) => void;
    filter1: number;
    setFilter1: (val: number) => void;
    filter2: number;
    setFilter2: (val: number) => void;
    cue1: boolean;
    setCue1: (val: boolean) => void;
    cue2: boolean;
    setCue2: (val: boolean) => void;
    crossfader: number;
    setCrossfader: (val: number) => void;
}

const Knob = ({ label, value, onChange, min = -100, max = 100 }: { label: string; value: number; onChange: (v: number) => void, min?: number, max?:number }) => {
    const rotation = (value - min) / (max - min) * 270 - 135; // Map value to -135 to 135 degrees

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-12 h-12">
                 <Slider
                    value={[value]}
                    onValueChange={(v) => onChange(v[0])}
                    max={max}
                    min={min}
                    step={1}
                    className="w-12 h-12 opacity-0 cursor-pointer absolute inset-0 z-10"
                />
                <div className="w-12 h-12 rounded-full bg-neutral-800 border-t border-neutral-700 flex items-center justify-center shadow-inner shadow-black/50">
                    <div 
                        className="w-10 h-10 rounded-full bg-gradient-to-b from-neutral-700 to-neutral-800 shadow-md relative"
                        style={{ transform: `rotate(${rotation}deg)` }}
                    >
                         <div 
                            className="absolute top-0.5 left-1/2 -ml-px h-3 w-px bg-primary/80 shadow-[0_0_2px_hsl(var(--primary))]"
                        ></div>
                    </div>
                </div>
            </div>
            <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</Label>
        </div>
    );
};

const VUBar = ({ level }: { level: number }) => {
    const segments = Array.from({ length: 12 });
    return (
      <div className="flex flex-col-reverse gap-0.5 w-2.5 items-center">
        {segments.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 w-full rounded-sm transition-colors',
              (i / segments.length) * 100 < level
                ? i > 9
                  ? 'bg-[#F04438]' // Red
                  : i > 6
                  ? 'bg-[#F79009]' // Orange
                  : 'bg-green-500' // Green
                : 'bg-muted/30'
            )}
          />
        ))}
      </div>
    );
  };

const VolumeFader = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => {
    return (
        <div className="relative w-14 h-48 flex justify-center py-2">
            {/* Track */}
            <div className="absolute top-2 bottom-2 w-1.5 bg-black/50 rounded-full shadow-inner" />
            
            <div className="relative h-full w-full">
                <Slider 
                    value={[value]} 
                    onValueChange={(v) => onChange(v[0])} 
                    orientation="vertical" 
                    className="[&>span:first-child]:bg-transparent w-full"
                    thumbClassName="h-8 w-6 rounded-sm bg-gradient-to-b from-neutral-600 to-neutral-800 border-b border-neutral-900 shadow-md cursor-pointer block ring-offset-0 focus-visible:ring-1 focus-visible:ring-primary/50"
                />
            </div>
        </div>
    );
};

export function ChannelMixer({ 
    volume1, setVolume1, volume2, setVolume2, 
    eq1, setEq1, eq2, setEq2,
    gain1, setGain1, gain2, setGain2,
    filter1, setFilter1, filter2, setFilter2,
    cue1, setCue1, cue2, setCue2,
    crossfader, setCrossfader
}: ChannelMixerProps) {
    return (
        <Card className="w-full max-w-md p-4 bg-gradient-to-b from-neutral-800 to-neutral-900 backdrop-blur-sm shadow-xl border border-black/50 rounded-xl">
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4">
                {/* Channel 1 */}
                <div className="flex flex-col items-center gap-3">
                    <Knob label="GAIN" value={gain1} onChange={setGain1} min={0} max={100} />
                    <Knob label="HIGH" value={eq1.high} onChange={(v) => setEq1({...eq1, high: v})} />
                    <Knob label="MID" value={eq1.mid} onChange={(v) => setEq1({...eq1, mid: v})} />
                    <Knob label="LOW" value={eq1.low} onChange={(v) => setEq1({...eq1, low: v})} />
                </div>
                
                {/* Center Section */}
                <div className="flex flex-col items-center gap-2 pt-1 border-x border-black/30 px-3">
                     <div className="grid grid-cols-2 gap-2 h-20 items-center justify-center">
                        <VUBar level={volume1 * ( (100 - crossfader) / 100)} />
                        <VUBar level={volume2 * (crossfader / 100)} />
                     </div>
                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col items-center gap-2">
                             <VolumeFader value={volume1} onChange={setVolume1} />
                            <Button variant={cue1 ? "default" : "outline"} size="icon" onClick={() => setCue1(!cue1)} className="h-9 w-9 border-neutral-700 bg-neutral-800 hover:bg-neutral-700">
                                <Headphones className="h-5 w-5"/>
                            </Button>
                        </div>
                         <div className="flex flex-col items-center gap-2">
                             <VolumeFader value={volume2} onChange={setVolume2} />
                            <Button variant={cue2 ? "default" : "outline"} size="icon" onClick={() => setCue2(!cue2)} className="h-9 w-9 border-neutral-700 bg-neutral-800 hover:bg-neutral-700">
                                <Headphones className="h-5 w-5"/>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Channel 2 */}
                <div className="flex flex-col items-center gap-3">
                    <Knob label="GAIN" value={gain2} onChange={setGain2} min={0} max={100} />
                    <Knob label="HIGH" value={eq2.high} onChange={(v) => setEq2({...eq2, high: v})} />
                    <Knob label="MID" value={eq2.mid} onChange={(v) => setEq2({...eq2, mid: v})} />
                    <Knob label="LOW" value={eq2.low} onChange={(v) => setEq2({...eq2, low: v})} />
                </div>
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] mt-4 gap-4 items-center">
                <Knob label="FILTER" value={filter1} onChange={setFilter1} />

                <div className="flex flex-col items-center w-full px-2">
                    <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">CROSSFADER</Label>
                    <Slider 
                        value={[crossfader]} 
                        onValueChange={(v) => setCrossfader(v[0])} 
                        className="w-full"
                        thumbClassName="h-5 w-3 rounded-none bg-neutral-500 border-neutral-400"
                    />
                </div>
                
                <Knob label="FILTER" value={filter2} onChange={setFilter2} />
            </div>

        </Card>
    );
}
