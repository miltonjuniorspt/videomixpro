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

const Knob = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => {
    // Generate tick marks for the knob
    const ticks = Array.from({ length: 11 }, (_, i) => {
        const rotation = -135 + i * 27; // from -135 to 135 degrees
        return (
            <div
                key={i}
                className="absolute w-px h-1 bg-neutral-500/80"
                style={{
                    top: '2px',
                    left: '50%',
                    transform: `rotate(${rotation}deg) translateY(-21px)`,
                    transformOrigin: '0 23px',
                }}
            />
        );
    });

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-14 h-14">
                {ticks}
                 <Slider
                    value={[value]}
                    onValueChange={(v) => onChange(v[0])}
                    max={100}
                    min={-100}
                    step={1}
                    className="w-14 h-14 opacity-0 cursor-pointer absolute inset-0 z-10"
                />
                <div className="w-14 h-14 rounded-full bg-gradient-to-b from-neutral-800 to-neutral-900 shadow-inner shadow-black/50 border border-neutral-700/50 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-b from-neutral-700 to-neutral-800 border-t border-neutral-600 shadow-md shadow-black/60 flex items-center justify-center">
                         <div 
                            className="w-1 h-3 bg-primary rounded-full origin-center shadow-[0_0_2px_hsl(var(--primary))]"
                            style={{ transform: `rotate(${value * 1.35}deg) translateY(-6px)`}}
                        ></div>
                    </div>
                </div>
            </div>
            <Label className="text-xs font-semibold uppercase text-muted-foreground">{label}</Label>
        </div>
    );
};

const VUBar = ({ level }: { level: number }) => {
    const segments = Array.from({ length: 12 });
    return (
      <div className="flex flex-col-reverse gap-1">
        {segments.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-2 w-2 rounded-sm transition-colors',
              (i / segments.length) * 100 < level
                ? i > 9
                  ? 'bg-destructive'
                  : i > 6
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
                : 'bg-muted/30'
            )}
          />
        ))}
      </div>
    );
  };

const VolumeFader = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => {
    return (
        <div className="relative w-10 h-48 flex justify-center">
            {/* Track */}
            <div className="absolute top-0 bottom-0 w-1 bg-neutral-900 rounded-full shadow-inner shadow-black/50" />
            
            {/* Ruler */}
            <div className="absolute top-2 bottom-2 w-full text-neutral-500 text-[8px] flex flex-col justify-between">
                {Array.from({ length: 11 }).map((_, i) => (
                    <div key={i} className="flex justify-between items-center h-0">
                        <div className="w-2 h-px bg-neutral-600" />
                        <div className="w-2 h-px bg-neutral-600" />
                    </div>
                ))}
            </div>

            <div className="relative h-full w-full">
                <Slider 
                    value={[value]} 
                    onValueChange={(v) => onChange(v[0])} 
                    orientation="vertical" 
                    className="[&>span:first-child]:bg-transparent"
                    thumbClassName="h-6 w-10 rounded-sm bg-gradient-to-b from-neutral-600 to-neutral-800 border-b border-neutral-900 shadow-md cursor-pointer block"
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
        <Card className="w-full max-w-sm p-4 bg-card/80 backdrop-blur-sm shadow-xl border-border/20">
            <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-4">
                {/* Channel 1 */}
                <div className="flex flex-col items-center gap-4">
                    <Knob label="Agudo" value={eq1.high} onChange={(v) => setEq1({...eq1, high: v})} />
                    <Knob label="Médio" value={eq1.mid} onChange={(v) => setEq1({...eq1, mid: v})} />
                    <Knob label="Grave" value={eq1.low} onChange={(v) => setEq1({...eq1, low: v})} />
                    <Knob label="Filtro" value={filter1} onChange={setFilter1} />
                </div>
                
                {/* Center Section */}
                <div className="flex flex-col items-center gap-4 pt-1">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex flex-col items-center gap-2">
                             <Knob label="Ganho" value={gain1} onChange={setGain1} />
                             <VolumeFader value={volume1} onChange={setVolume1} />
                            <Button variant={cue1 ? "default" : "outline"} size="icon" onClick={() => setCue1(!cue1)}>
                                <Headphones />
                            </Button>
                        </div>
                         <div className="flex flex-col items-center gap-2">
                             <Knob label="Ganho" value={gain2} onChange={setGain2} />
                             <VolumeFader value={volume2} onChange={setVolume2} />
                            <Button variant={cue2 ? "default" : "outline"} size="icon" onClick={() => setCue2(!cue2)}>
                                <Headphones />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Channel 2 */}
                <div className="flex flex-col items-center gap-4">
                    <Knob label="Agudo" value={eq2.high} onChange={(v) => setEq2({...eq2, high: v})} />
                    <Knob label="Médio" value={eq2.mid} onChange={(v) => setEq2({...eq2, mid: v})} />
                    <Knob label="Grave" value={eq2.low} onChange={(v) => setEq2({...eq2, low: v})} />
                    <Knob label="Filtro" value={filter2} onChange={setFilter2} />
                </div>
            </div>
             <div className="grid grid-cols-3 gap-2 mt-4 items-center justify-items-center">
                    <div className="w-full h-full flex items-center justify-center">
                        <VUBar level={volume1 * ( (100 - crossfader) / 100)} />
                    </div>
                    <div className="flex items-center gap-4 w-full px-2">
                        <Slider 
                            value={[crossfader]} 
                            onValueChange={(v) => setCrossfader(v[0])} 
                            className="w-full [&>span:first-child]:bg-gradient-to-l [&>span:first-child]:from-accent [&>span:first-child]:to-primary"
                        />
                    </div>
                     <div className="w-full h-full flex items-center justify-center">
                        <VUBar level={volume2 * (crossfader / 100)} />
                    </div>
             </div>

        </Card>
    );
}
