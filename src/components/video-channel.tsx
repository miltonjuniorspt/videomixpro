'use client';

import type { FC } from 'react';
import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Music, Video, Play, Pause, Square, Rewind, Loader2, RotateCcw, Timer } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { detectBPM } from '@/ai/flows/detect-bpm';
import { Knob } from './knob';


export interface VideoFxState {
    brightness: number;
    contrast: number;
    saturation: number;
}

interface VideoChannelProps {
  id: string;
  className?: string;
  onStreamReady: (stream: MediaStream | null) => void;
  onBpmDetected: (bpm: number | null) => void;
  onFxChange: (fxState: VideoFxState) => void;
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
  getVideoFxState: () => VideoFxState;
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

export const VideoChannel: FC<VideoChannelProps> = forwardRef<VideoChannelHandle, VideoChannelProps>(({ id, className, onStreamReady, onBpmDetected, onFxChange, audioContext }, ref) => {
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
    const [waveformPath, setWaveformPath] = useState('');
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


    useEffect(() => {
      onFxChange({ brightness, contrast, saturation });
    }, [brightness, contrast, saturation, onFxChange]);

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
        if(lowShelfNodeRef.current) lowShelfNodeRef.current.gain.value = eq.low;
        if(midPeakingNodeRef.current) midPeakingNodeRef.current.gain.value = eq.mid;
        if(highShelfNodeRef.current) highShelfNodeRef.current.gain.value = eq.high;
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
      getVideoFxState: () => ({ brightness, contrast, saturation }),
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

    const drawWaveform = async (file: File) => {
        if (!audioContext) return;
        const arrayBuffer = await file.arrayBuffer();
        const audioBuffer = await audioContext.decodeAudioData(arrayBuffer.slice(0)); // slice to create a copy
        
        const peaks = getPeaks(audioBuffer);
        const path = createWaveformPath(peaks, 300, 60);
        setWaveformPath(path);
    };

    const getPeaks = (buffer: AudioBuffer) => {
        const sampleSize = Math.floor(buffer.length / 300); // 300 points for the waveform
        const peaks: number[] = [];
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < 300; i++) {
            const start = i * sampleSize;
            const end = start + sampleSize;
            let max = 0;
            for (let j = start; j < end; j++) {
                const val = Math.abs(channelData[j]);
                if (val > max) {
                    max = val;
                }
            }
            peaks.push(max);
        }
        return peaks;
    };
    
    const createWaveformPath = (peaks: number[], width: number, height: number) => {
        let path = `M 0 ${height / 2} `;
        peaks.forEach((peak, index) => {
            const x = (index / peaks.length) * width;
            const y = peak * (height / 2);
            path += `L ${x} ${height / 2 - y} `;
        });
        path += `L ${width} ${height/2} `;

        for (let i = peaks.length - 1; i >= 0; i--) {
            const x = (i / peaks.length) * width;
            const y = peaks[i] * (height / 2);
            path += `L ${x} ${height/2 + y} `;
        }
        path += 'Z';
        return path;
    };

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
            drawWaveform(file);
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
        const file = e.target.files ? e.target.files[0] : null;
        if (file) {
            setAudioFile(file);
            drawWaveform(file);
        }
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

    const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <Card className={cn("flex flex-col shadow-lg", className)}>
            <CardHeader className="flex-row items-center justify-between p-4 space-y-0">
                <CardTitle>Channel {id}</CardTitle>
                <div className="flex items-center gap-4">
                    <Knob label="Brilho" value={brightness} onChange={setBrightness} min={0} max={200} />
                    <Knob label="Contraste" value={contrast} onChange={setContrast} min={0} max={200} />
                    <Knob label="Saturação" value={saturation} onChange={setSaturation} min={0} max={200} />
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
                            className="w-full h-full object-cover rounded-md"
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

                    <div 
                        ref={waveformContainerRef}
                        onClick={handleWaveformClick}
                        className="relative w-full h-[60px] bg-muted/50 rounded cursor-pointer overflow-hidden"
                    >
                        <svg width="100%" height="100%" viewBox="0 0 300 60" preserveAspectRatio="none">
                            <path d={waveformPath} fill="hsl(var(--muted-foreground))" fillOpacity="0.5"/>
                            <path d={waveformPath} fill="hsl(var(--primary))" clipPath={`inset(0 ${100-progressPercent}% 0 0)`}/>
                        </svg>
                        <div className="absolute top-0 left-0 h-full w-px bg-red-500" style={{ transform: `translateX(${progressPercent}%)` }}></div>
                         {Object.values(cuePoints).map((cue, index) => 
                            cue !== null && (
                                <div key={index} className="absolute top-0 h-full w-0.5 bg-blue-400" style={{ left: `${(cue / duration) * 100}%` }}></div>
                            )
                        )}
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

                    <div className="flex justify-between items-center h-8">
                         <div className="text-xs font-mono bg-muted px-2 py-1 rounded-md">{formatTime(currentTime)} / {formatTime(duration)}</div>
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
