'use client';

import type { FC } from 'react';
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Music, Video, Play, Pause, Square, Rewind, Loader2, RotateCcw, Timer, SlidersHorizontal } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { detectBPM } from '@/ai/flows/detect-bpm';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

interface VideoChannelProps {
  id: string;
  className?: string;
  onStreamReady: (stream: MediaStream | null) => void;
  onBpmDetected: (bpm: number | null) => void;
  audioContext: AudioContext | null;
}

type CuePoints = {
  intro: number | null;
  beat: number | null;
  voice: number | null;
  break: number | null;
};

type EqState = { high: number; mid: number; low: number; };

export interface VideoChannelHandle {
  play: () => void;
  pause: () => void;
  seekTo: (time: number) => void;
  getCurrentTime: () => number | undefined;
  setVolume: (volume: number) => void;
  setCrossfaderVolume: (volume: number) => void;
  setEq: (eq: EqState) => void;
  setGain: (gain: number) => void;
  setFilter: (value: number) => void;
  getOriginalBpm: () => number | null;
  setPitch: (pitch: number) => void;
  getAudioOutputNode: () => AudioNode | null;
  getVideoFileName: () => string | undefined;
  getVideoFile: () => File | null;
  getVideoElement: () => HTMLVideoElement | null;
}

const LOW_FREQ = 250;
const MID_FREQ = 2500;
const HIGH_FREQ = 6000;

function fileToDataUri(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('Failed to read file as Data URI'));
        }
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
}

export const VideoChannel: FC<VideoChannelProps> = forwardRef<VideoChannelHandle, VideoChannelProps>(({ id, className, onStreamReady, onBpmDetected, audioContext }, ref) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [pitch, setPitch] = useState(0);
    const [pitchRange, setPitchRange] = useState(16);
    const [isChannelPlaying, setIsChannelPlaying] = useState(false);
    const videoRef = useRef<HTMLVideoElement>(null);
    const { toast } = useToast();
    const [cuePoints, setCuePoints] = useState<CuePoints>({ intro: null, beat: null, voice: null, break: null });
    const [duration, setDuration] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const waveformContainerRef = useRef<HTMLDivElement>(null);
    const [originalBpm, setOriginalBpm] = useState<number | null>(null);
    const [displayedBpm, setDisplayedBpm] = useState<number | null>(null);
    const [isDetectingBpm, setIsDetectingBpm] = useState(false);
    const [isSlowingToZero, setIsSlowingToZero] = useState(false);

    // Video FX State
    const [brightness, setBrightness] = useState(100);
    const [contrast, setContrast] = useState(100);
    const [saturation, setSaturation] = useState(100);

    // Web Audio API refs
    const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
    const mainGainNodeRef = useRef<GainNode | null>(null);
    const crossfaderGainNodeRef = useRef<GainNode | null>(null);
    const eqGainNodeRef = useRef<GainNode | null>(null);
    const lowShelfNodeRef = useRef<BiquadFilterNode | null>(null);
    const midPeakingNodeRef = useRef<BiquadFilterNode | null>(null);
    const highShelfNodeRef = useRef<BiquadFilterNode | null>(null);
    const filterNodeRef = useRef<BiquadFilterNode | null>(null);
    const finalNodeRef = useRef<AudioNode | null>(null);


    const setupAudioContext = () => {
        if (!videoRef.current || !audioContext) return;
        
        if (sourceNodeRef.current) {
            sourceNodeRef.current.disconnect();
        }

        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }

        const source = sourceNodeRef.current || audioContext.createMediaElementSource(videoRef.current);
        if(!sourceNodeRef.current) sourceNodeRef.current = source;
        
        const mainGainNode = mainGainNodeRef.current || audioContext.createGain();
        if(!mainGainNodeRef.current) mainGainNodeRef.current = mainGainNode;

        const crossfaderGainNode = crossfaderGainNodeRef.current || audioContext.createGain();
        if(!crossfaderGainNodeRef.current) crossfaderGainNodeRef.current = crossfaderGainNode;
        
        const eqGainNode = eqGainNodeRef.current || audioContext.createGain();
        if(!eqGainNodeRef.current) eqGainNodeRef.current = eqGainNode;

        const lowShelf = lowShelfNodeRef.current || audioContext.createBiquadFilter();
        lowShelf.type = 'lowshelf';
        lowShelf.frequency.value = LOW_FREQ;
        if(!lowShelfNodeRef.current) lowShelfNodeRef.current = lowShelf;
        
        const midPeaking = midPeakingNodeRef.current || audioContext.createBiquadFilter();
        midPeaking.type = 'peaking';
        midPeaking.frequency.value = MID_FREQ;
        midPeaking.Q.value = 1;
        if(!midPeakingNodeRef.current) midPeakingNodeRef.current = midPeaking;

        const highShelf = highShelfNodeRef.current || audioContext.createBiquadFilter();
        highShelf.type = 'highshelf';
        highShelf.frequency.value = HIGH_FREQ;
        if(!highShelfNodeRef.current) highShelfNodeRef.current = highShelf;

        const filterNode = filterNodeRef.current || audioContext.createBiquadFilter();
        filterNode.type = "lowpass";
        filterNode.frequency.value = audioContext.sampleRate / 2;
        if(!filterNodeRef.current) filterNodeRef.current = filterNode;

        source
          .connect(mainGainNode)
          .connect(crossfaderGainNode)
          .connect(eqGainNode)
          .connect(lowShelf)
          .connect(midPeaking)
          .connect(highShelf)
          .connect(filterNode)
        
        finalNodeRef.current = filterNode;
    };

    useImperativeHandle(ref, () => ({
      play: () => videoRef.current?.play(),
      pause: () => videoRef.current?.pause(),
      seekTo: (time: number) => {
        if (videoRef.current) {
            videoRef.current.currentTime = time;
        }
      },
      getCurrentTime: () => videoRef.current?.currentTime,
      setVolume: (volume: number) => {
          if (mainGainNodeRef.current) {
            mainGainNodeRef.current.gain.value = volume / 100;
          }
      },
      setCrossfaderVolume: (volume: number) => {
        if (crossfaderGainNodeRef.current) {
          crossfaderGainNodeRef.current.gain.value = volume;
        }
      },
      setEq: (eq: EqState) => {
        const maxGain = 20;
        if(lowShelfNodeRef.current) lowShelfNodeRef.current.gain.value = eq.low / 100 * maxGain;
        if(midPeakingNodeRef.current) midPeakingNodeRef.current.gain.value = eq.mid / 100 * maxGain;
        if(highShelfNodeRef.current) highShelfNodeRef.current.gain.value = eq.high / 100 * maxGain;
      },
      setGain: (gain: number) => {
        if (eqGainNodeRef.current) {
            // Map 0-100 to 0-2x volume, with 50 as 1x
            eqGainNodeRef.current.gain.value = gain / 50; 
        }
      },
      setFilter: (value: number) => {
        if (filterNodeRef.current && audioContext) {
          const maxFreq = audioContext.sampleRate / 2;
          let freq;
          if (value === 0) {
            freq = maxFreq; // passthrough
            filterNodeRef.current.frequency.value = freq;
          } else if (value < 0) { // High-pass filter effect
            if(value > -5) { // Close to center, disable filter
                 filterNodeRef.current.type = 'lowpass';
                 filterNodeRef.current.frequency.value = maxFreq;
            } else {
                filterNodeRef.current.type = 'highpass';
                // Exponential scale for frequency
                const freqRange = Math.log(maxFreq) - Math.log(20);
                freq = Math.exp(Math.log(20) + ((-value - 5) / 95) * freqRange);
                filterNodeRef.current.frequency.value = freq;
            }
          } else { // Low-pass filter effect
            if(value < 5) { // close to center, disable filter
                filterNodeRef.current.type = 'lowpass';
                filterNodeRef.current.frequency.value = maxFreq;
            } else {
                filterNodeRef.current.type = 'lowpass';
                const freqRange = Math.log(maxFreq) - Math.log(200);
                freq = Math.exp(Math.log(maxFreq) - ((value - 5) / 95) * freqRange);
                filterNodeRef.current.frequency.value = freq;
            }
          }
        }
      },
      getOriginalBpm: () => originalBpm,
      setPitch: (newPitch: number) => {
        setIsSlowingToZero(false);
        setPitch(newPitch);
      },
      getAudioOutputNode: () => finalNodeRef.current,
      getVideoFileName: () => videoFile?.name,
      getVideoFile: () => videoFile,
      getVideoElement: () => videoRef.current,
    }));


    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = 1 + (pitch / 100);
        }
        if (originalBpm) {
            setDisplayedBpm(originalBpm * (1 + (pitch / 100)));
        }
    }, [pitch, originalBpm]);

    useEffect(() => {
        if (!isSlowingToZero || !videoRef.current) return;

        let animationFrameId: number;

        const animatePitch = () => {
            setPitch(currentPitch => {
                const step = 0.05 * (pitchRange / 8); // Adjust step based on range
                
                if (Math.abs(currentPitch) < step) {
                    setIsSlowingToZero(false);
                    return 0;
                }

                const newPitch = currentPitch > 0 ? currentPitch - step : currentPitch + step;
                return newPitch;
            });
            animationFrameId = requestAnimationFrame(animatePitch);
        };

        animationFrameId = requestAnimationFrame(animatePitch);

        return () => {
            cancelAnimationFrame(animationFrameId);
        };
    }, [isSlowingToZero, pitchRange]);


    const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            setVideoFile(file);
            setCuePoints({ intro: null, beat: null, voice: null, break: null });
            setOriginalBpm(null);
            setDisplayedBpm(null);
            onBpmDetected(null);
            handleBpmDetection(file);
            onStreamReady(null);
        }
    };

    const handleBpmDetection = async (file: File) => {
        setIsDetectingBpm(true);
        try {
            const videoDataUri = await fileToDataUri(file);
            const result = await detectBPM({ videoDataUri });
            setOriginalBpm(result.bpm);
            setDisplayedBpm(result.bpm);
            onBpmDetected(result.bpm);
        } catch (error) {
            console.error('BPM detection failed:', error);
            toast({
                variant: 'destructive',
                title: 'BPM Detection Failed',
                description: 'Could not analyze video BPM.',
            });
            onBpmDetected(null);
        } finally {
            setIsDetectingBpm(false);
        }
    };


    const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAudioFile(e.target.files ? e.target.files[0] : null);
    };
    
    const handlePlayPause = () => {
        if (videoRef.current) {
             if (audioContext && audioContext.state === 'suspended') {
                audioContext.resume();
            }
            if (isChannelPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.play();
            }
        }
    }
    
    const handleStop = () => {
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
        }
    }

    const handleRewind = () => {
        if (videoRef.current) {
            videoRef.current.currentTime = 0;
        }
    }
    
    const handleCuePointClick = (cue: keyof CuePoints) => {
        const video = videoRef.current;
        if (!video) return;

        const cueTime = cuePoints[cue];
        if (cueTime !== null) {
            video.currentTime = cueTime;
            if (!isChannelPlaying) {
                handlePlayPause();
            }
        } else {
            const newTime = video.currentTime;
            setCuePoints(prev => ({ ...prev, [cue]: newTime }));
            toast({ title: `Cue point set for ${cue} at ${newTime.toFixed(2)}s.` });
        }
    };

    const handleCuePointRightClick = (cue: keyof CuePoints, e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        setCuePoints(prev => ({ ...prev, [cue]: null }));
        toast({ title: `Cue point for ${cue} cleared.` });
    };

    const handleWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
        const video = videoRef.current;
        const waveform = waveformContainerRef.current;
        if (!video || !waveform) return;

        const rect = waveform.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const width = waveform.offsetWidth;
        const percentage = clickX / width;
        const newTime = duration * percentage;

        video.currentTime = newTime;
    };


    useEffect(() => {
        if (videoFile && videoRef.current) {
            const url = URL.createObjectURL(videoFile);
            videoRef.current.src = url;

            const videoElement = videoRef.current;

            const handleCanPlay = () => {
                setupAudioContext();
                const stream = (videoElement as any).captureStream() as MediaStream;
                onStreamReady(stream);
            }
            videoElement.addEventListener('canplay', handleCanPlay)

            return () => {
                URL.revokeObjectURL(url);
                videoElement.removeEventListener('canplay', handleCanPlay);
                onStreamReady(null);
            };
        }
    }, [videoFile, onStreamReady, audioContext]);

    const formatTime = (timeInSeconds: number) => {
        const minutes = Math.floor(timeInSeconds / 60);
        const seconds = Math.floor(timeInSeconds % 60);
        return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    };
    
    const pitchRanges = [8, 10, 16, 25];

    const handleResetPitch = () => {
        setIsSlowingToZero(false);
        setPitch(0);
    }

    const handleSlowResetPitch = () => {
        if (pitch !== 0) {
            setIsSlowingToZero(true);
        }
    }
    
    const resetVideoFx = () => {
        setBrightness(100);
        setContrast(100);
        setSaturation(100);
    };

    return (
        <Card className={cn("flex flex-col shadow-lg", className)}>
            <CardHeader className="flex-row items-center justify-between p-4">
                <div className='flex items-center gap-2'>
                    <CardTitle>Channel {id}</CardTitle>
                     <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="ghost" size="icon" className='h-7 w-7'>
                                <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64">
                            <div className="grid gap-4">
                                <div className="space-y-2">
                                    <h4 className="font-medium leading-none">Video FX</h4>
                                    <p className="text-sm text-muted-foreground">
                                        Adjust image settings for this channel.
                                    </p>
                                </div>
                                <div className="grid gap-2">
                                    <div className="grid grid-cols-3 items-center gap-4">
                                        <Label htmlFor={`brightness-${id}`}>Brightness</Label>
                                        <Slider
                                            id={`brightness-${id}`}
                                            value={[brightness]}
                                            onValueChange={(v) => setBrightness(v[0])}
                                            max={200}
                                            step={1}
                                            className="col-span-2"
                                        />
                                    </div>
                                    <div className="grid grid-cols-3 items-center gap-4">
                                        <Label htmlFor={`contrast-${id}`}>Contrast</Label>
                                        <Slider
                                            id={`contrast-${id}`}
                                            value={[contrast]}
                                            onValueChange={(v) => setContrast(v[0])}
                                            max={200}
                                            step={1}
                                            className="col-span-2"
                                        />
                                    </div>
                                    <div className="grid grid-cols-3 items-center gap-4">
                                        <Label htmlFor={`saturation-${id}`}>Saturation</Label>
                                        <Slider
                                            id={`saturation-${id}`}
                                            value={[saturation]}
                                            onValueChange={(v) => setSaturation(v[0])}
                                            max={200}
                                            step={1}
                                            className="col-span-2"
                                        />
                                    </div>
                                    <Button variant="outline" size="sm" onClick={resetVideoFx} className='mt-2'>
                                        Reset
                                    </Button>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-xs font-mono bg-muted px-2 py-1 rounded-md">{formatTime(currentTime)} / {formatTime(duration)}</div>
                </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4 p-4 pt-0">
                <div className="aspect-video bg-muted rounded-md flex items-center justify-center p-2 text-center overflow-hidden">
                    {videoFile ? (
                        <video 
                            ref={videoRef}
                            crossOrigin="anonymous"
                            onPlay={() => setIsChannelPlaying(true)}
                            onPause={() => setIsChannelPlaying(false)}
                            onEnded={() => setIsChannelPlaying(false)}
                            onLoadedData={(e) => {
                              setDuration(e.currentTarget.duration);
                            }}
                            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                            className="w-full h-full object-contain rounded-md"
                            style={{
                                filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`
                            }}
                        />
                    ) : (
                        <Video className="w-12 h-12 text-muted-foreground" />
                    )}
                </div>
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                        <Label htmlFor={`video-upload-${id}`} className="sr-only">Video Track</Label>
                        <Button variant="outline" size="sm" asChild>
                           <label htmlFor={`video-upload-${id}`} className="cursor-pointer">
                            <Video className="mr-2 h-4 w-4" /> Load Video
                           </label>
                        </Button>
                        <Input id={`video-upload-${id}`} type="file" accept="video/*" className="hidden" onChange={handleVideoFileChange} />
                        
                        <Label htmlFor={`audio-upload-${id}`} className="sr-only">Audio Track</Label>
                        <Button variant="outline" size="sm" asChild>
                            <label htmlFor={`audio-upload-${id}`} className="cursor-pointer">
                              <Music className="mr-2 h-4 w-4" /> Load Audio
                            </label>
                        </Button>
                        <Input id={`audio-upload-${id}`} type="file" accept="audio/*" className="hidden" onChange={handleAudioFileChange}/>
                    </div>
                     {audioFile && (
                        <div className="text-xs text-muted-foreground flex items-center gap-2">
                            <Music className="h-3 w-3 flex-shrink-0" />
                            <span className="truncate">Loaded: {audioFile.name}</span>
                        </div>
                    )}
                    <div className="grid grid-cols-4 gap-2">
                        <Button variant={cuePoints.intro !== null ? "default" : "outline"} size="sm" onClick={() => handleCuePointClick('intro')} onContextMenu={(e) => handleCuePointRightClick('intro', e)}>Intro</Button>
                        <Button variant={cuePoints.beat !== null ? "default" : "outline"} size="sm" onClick={() => handleCuePointClick('beat')} onContextMenu={(e) => handleCuePointRightClick('beat', e)}>Beat</Button>
                        <Button variant={cuePoints.voice !== null ? "default" : "outline"} size="sm" onClick={() => handleCuePointClick('voice')} onContextMenu={(e) => handleCuePointRightClick('voice', e)}>Voice</Button>
                        <Button variant={cuePoints.break !== null ? "default" : "outline"} size="sm" onClick={() => handleCuePointClick('break')} onContextMenu={(e) => handleCuePointRightClick('break', e)}>Break</Button>
                    </div>
                    <div className="grid gap-2">
                         <div className="flex justify-between items-center gap-2">
                            <Label>Pitch Range</Label>
                            <div className='flex gap-1'>
                            {pitchRanges.map(range => (
                                <Button 
                                    key={range}
                                    size="sm"
                                    variant={pitchRange === range ? "default" : "outline"}
                                    onClick={() => setPitchRange(range)}
                                    className="text-xs px-2 h-6"
                                >
                                    {range}%
                                </Button>
                            ))}
                            </div>
                        </div>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Label>Pitch</Label>
                                <div className={cn("w-2 h-2 rounded-full bg-muted transition-colors", pitch === 0 && "bg-primary shadow-[0_0_4px_hsl(var(--primary))]")}></div>
                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleResetPitch} disabled={pitch === 0 && !isSlowingToZero}>
                                    <RotateCcw className="h-3 w-3" />
                                    <span className="sr-only">Reset Pitch</span>
                                </Button>

                                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={handleSlowResetPitch} disabled={isSlowingToZero || pitch === 0}>
                                    <Timer className="h-3 w-3" />
                                    <span className="sr-only">Slow Reset Pitch</span>
                                </Button>
                            </div>
                            <span className="text-xs font-mono text-muted-foreground">{pitch > 0 ? '+' : ''}{pitch.toFixed(2)}%</span>
                        </div>
                        <Slider value={[pitch]} onValueChange={v => { setIsSlowingToZero(false); setPitch(v[0]); }} max={pitchRange} min={-pitchRange} step={0.01} />
                    </div>
                     <div className="grid grid-cols-3 gap-2">
                        <Button variant="outline" onClick={handlePlayPause}>
                            {isChannelPlaying ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                            {isChannelPlaying ? 'Pause' : 'Play'}
                        </Button>
                        <Button variant="outline" onClick={handleStop}>
                            <Square className="mr-2" /> Stop
                        </Button>
                        <Button variant="outline" onClick={handleRewind}>
                            <Rewind className="mr-2" /> Start
                        </Button>
                    </div>

                    <div className="relative w-full h-20 bg-muted/50 rounded-md cursor-pointer" ref={waveformContainerRef} onClick={handleWaveformClick}>
                        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-accent/20 rounded-md overflow-hidden flex items-center">
                            <div className="h-full w-full opacity-70" style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3e%3crect width='100%25' height='100%25' fill='none'/%3e%3cpath d='M0 40 C10 10, 20 70, 30 40 C40 10, 50 70, 60 40 C70 10, 80 70, 90 40 C100 10, 110 70, 120 40 C130 10, 140 70, 150 40 C160 10, 170 70, 180 40 C190 10, 200 70, 210 40 C220 10, 230 70, 240 40 C250 10, 260 70, 270 40 C280 10, 290 70, 300 40 L300 40' stroke='hsl(var(--primary))' stroke-width='2' stroke-linejoin='round' stroke-linecap='round' fill='hsla(var(--primary), 0.2)'/%3e%3cpath d='M0 40 C10 70, 20 10, 30 40 C40 70, 50 10, 60 40 C70 70, 80 10, 90 40 C100 70, 110 10, 120 40 C130 70, 140 10, 150 40 C160 70, 170 10, 180 40 C190 70, 200 10, 210 40 C220 70, 230 10, 240 40 C250 70, 260 10, 270 40 C280 70, 290 10, 300 40 L300 40' stroke='hsl(var(--accent))' stroke-width='2' stroke-linejoin='round' stroke-linecap='round' fill='hsla(var(--accent), 0.2)'/%3e%3c/svg%3e\")", backgroundSize: '300px 100%', backgroundRepeat: 'repeat-x' }}></div>
                        </div>
                        <div className="absolute top-0 left-0 h-full bg-primary/40" style={{ width: `${(currentTime / duration) * 100}%` }}></div>
                        <div className="absolute top-0 left-0 h-full w-0.5 bg-red-500" style={{ left: `${(currentTime / duration) * 100}%` }}></div>
                        
                        {Object.values(cuePoints).map((cue, index) => 
                            cue !== null && (
                                <div key={index} className="absolute top-0 h-full w-0.5 bg-blue-400" style={{ left: `${(cue / duration) * 100}%` }}></div>
                            )
                        )}
                    </div>
                    <div className="flex justify-center items-center h-8">
                        {isDetectingBpm ? (
                            <div className="flex items-center gap-2 text-muted-foreground">
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Analyzing BPM...</span>
                            </div>
                        ) : displayedBpm !== null && (
                            <div className="text-center">
                                <span className="text-2xl font-bold font-mono text-primary">{displayedBpm.toFixed(2)}</span>
                                <p className="text-xs text-muted-foreground">BPM</p>
                            </div>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
});
VideoChannel.displayName = 'VideoChannel';

    