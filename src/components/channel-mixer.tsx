'use client';

import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { Knob } from "./knob";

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
    cue1: boolean;
    setCue1: (val: boolean) => void;
    cue2: boolean;
    setCue2: (val: boolean) => void;
}

const VUBar = ({ level }: { level: number; }) => {
    const effectiveLevel = level;
    
    const segments = Array.from({ length: 12 });
    return (
      <div className="flex flex-col-reverse items-center w-2.5 gap-0.5 bg-black/20 p-0.5 rounded-sm">
        {segments.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1.5 w-full rounded-sm transition-colors',
              (i / segments.length) * 100 < effectiveLevel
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

  const VolumeFader = ({ value, onChange, disabled }: { value: number; onChange: (v: number) => void; disabled?: boolean; }) => {
    const Ruler = ({ side }: { side: 'left' | 'right' }) => (
        <div className="relative h-full w-4 select-none pointer-events-none">
            <div className={cn("absolute inset-y-0 w-px bg-muted-foreground/30", side === 'left' ? 'right-0' : 'left-0')} />
             {Array.from({ length: 11 }).map((_, i) => (
                <div key={i} className="absolute w-full h-px" style={{ top: `${i * 10}%` }}>
                    <div className={cn(
                        "h-px bg-muted-foreground/50 absolute",
                        i % 5 === 0 ? "w-2.5" : "w-1.5",
                        side === 'left' ? 'right-0' : 'left-0'
                    )} />
                </div>
            ))}
        </div>
    )
    
    return (
      <div className="relative flex justify-center items-center h-64 w-28">
        <Ruler side="left" />
        <div className="relative w-8 h-full flex items-center justify-center">
            <Slider
              value={[value]}
              onValueChange={(v) => onChange(v[0])}
              orientation="vertical"
              disabled={disabled}
              className="w-2.5 h-full [&>span:first-child]:bg-transparent mx-auto"
              trackClassName="w-0.5 bg-neutral-600"
              thumbClassName="h-6 w-8 rounded-none bg-transparent border-y-4 border-y-neutral-100 shadow-md cursor-pointer block ring-offset-0 focus-visible:ring-1 focus-visible:ring-primary/50"
            />
        </div>
        <Ruler side="right" />
      </div>
    );
  };

export function ChannelMixer({ 
    volume1, setVolume1, volume2, setVolume2, 
    eq1, setEq1, eq2, setEq2,
    gain1, setGain1, gain2, setGain2,
    cue1, setCue1, cue2, setCue2
}: ChannelMixerProps) {
    return (
        <Card className="w-full max-w-lg p-4 bg-gradient-to-b from-neutral-800 to-neutral-900 backdrop-blur-sm shadow-2xl border border-black/50 rounded-xl transition-all duration-300">
            <div className="grid grid-cols-[1fr_auto_1fr] items-start justify-center gap-4">
                {/* Channel 1 Controls */}
                <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-col items-center gap-4">
                        <Knob label="GAIN" value={gain1} onChange={setGain1} min={0} max={100} />
                        <Knob label="HIGH" value={eq1.high} onChange={(v) => setEq1({...eq1, high: v})} min={-100} max={100}/>
                        <Knob label="MID" value={eq1.mid} onChange={(v) => setEq1({...eq1, mid: v})} min={-100} max={100}/>
                        <Knob label="LOW" value={eq1.low} onChange={(v) => setEq1({...eq1, low: v})} min={-100} max={100}/>
                    </div>
                    <VolumeFader value={volume1} onChange={setVolume1} />
                </div>
                
                {/* Center Section */}
                <div className="flex flex-col items-center justify-start gap-6 h-full pt-10">
                    <div className="flex items-start justify-center gap-2 border border-black/30 bg-black/20 p-2 rounded-md">
                       <div className="flex flex-col items-center gap-1">
                           <VUBar level={volume1} />
                           <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">L</Label>
                       </div>
                       <div className="flex flex-col items-center gap-1">
                           <VUBar level={volume2} />
                           <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">R</Label>
                       </div>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                        <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">CUE</Label>
                        <div className="flex items-center gap-1">
                             <Button variant={cue1 ? "primary" : "outline"} size="icon" onClick={() => setCue1(!cue1)} className="w-8 h-8 border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-white rounded-md data-[variant=primary]:bg-primary">
                                <span className="font-bold text-xs">1</span>
                            </Button>
                             <Button variant={cue2 ? "primary" : "outline"} size="icon" onClick={() => setCue2(!cue2)} className="w-8 h-8 border-neutral-700 bg-neutral-800 hover:bg-neutral-700 text-white rounded-md data-[variant=primary]:bg-primary">
                                <span className="font-bold text-xs">2</span>
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Channel 2 Controls */}
                <div className="flex flex-col items-center gap-4">
                    <div className="flex flex-col items-center gap-4">
                        <Knob label="GAIN" value={gain2} onChange={setGain2} min={0} max={100} />
                        <Knob label="HIGH" value={eq2.high} onChange={(v) => setEq2({...eq2, high: v})} min={-100} max={100}/>
                        <Knob label="MID" value={eq2.mid} onChange={(v) => setEq2({...eq2, mid: v})} min={-100} max={100}/>
                        <Knob label="LOW" value={eq2.low} onChange={(v) => setEq2({...eq2, low: v})} min={-100} max={100}/>
                    </div>
                    <VolumeFader value={volume2} onChange={setVolume2} />
                </div>
            </div>
        </Card>
    );
}
