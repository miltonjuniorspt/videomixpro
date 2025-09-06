'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/header';
import { VideoChannel } from '@/components/video-channel';
import { MainControls } from '@/components/main-controls';
import { MixerControls } from '@/components/mixer-controls';
import { Monitor } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import { ChannelMixer } from '@/components/channel-mixer';

export default function VideoMixProPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120.00);
  const [masterTempo, setMasterTempo] = useState(true);
  const [crossfader, setCrossfader] = useState(50);
  const [volume1, setVolume1] = useState(80);
  const [volume2, setVolume2] = useState(80);
  const [eq1, setEq1] = useState({ high: 0, mid: 0, low: 0 });
  const [eq2, setEq2] = useState({ high: 0, mid: 0, low: 0 });

  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body antialiased">
      <Header />
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 items-start overflow-y-auto">
        <VideoChannel id="1" />
        <div className="flex flex-col gap-4 items-center h-full">
            <div className="w-full aspect-video bg-card rounded-xl shadow-lg flex items-center justify-center text-muted-foreground border-2 border-primary/50 ring-4 ring-primary/20">
                <div className="text-center">
                    <Monitor size={48} className="mx-auto text-primary" />
                    <p className="mt-4 font-semibold text-lg text-foreground">Mix Output</p>
                </div>
            </div>
            <p className="text-xs text-muted-foreground mb-4">Main output preview</p>
            <ChannelMixer
                volume1={volume1}
                setVolume1={setVolume1}
                volume2={volume2}
                setVolume2={setVolume2}
                eq1={eq1}
                setEq1={setEq1}
                eq2={eq2}
                setEq2={setEq2}
            />
        </div>
        <VideoChannel id="2" />
      </main>
      <footer className="bg-card/70 border-t border-border backdrop-blur-sm">
        <div className="p-4 space-y-4">
            <div className="flex items-center gap-4 max-w-lg mx-auto">
                <span className="text-xs font-bold">CH 1</span>
                <Slider 
                  value={[crossfader]} 
                  onValueChange={(v) => setCrossfader(v[0])} 
                  className="[&>span:first-child]:bg-gradient-to-l [&>span:first-child]:from-accent [&>span:first-child]:to-primary"
                />
                <span className="text-xs font-bold">CH 2</span>
            </div>
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-6 items-center justify-between">
                <MainControls isPlaying={isPlaying} onPlayPauseToggle={() => setIsPlaying(!isPlaying)} />
                <MixerControls bpm={bpm} onBpmChange={setBpm} masterTempo={masterTempo} onMasterTempoChange={setMasterTempo} />
            </div>
        </div>
      </footer>
    </div>
  );
}
