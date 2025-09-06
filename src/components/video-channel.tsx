'use client';

import type { FC } from 'react';
import { useState, useEffect, useRef } from 'react';
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Music, Video, Bookmark, Play, Pause, Square, Rewind, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { detectFirstBeat } from '@/ai/flows/detect-first-beat';

interface VideoChannelProps {
  id: string;
  className?: string;
}

function fileToDataUri(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const VideoChannel: FC<VideoChannelProps> = ({ id, className }) => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [audioFile, setAudioFile] = useState<File | null>(null);
    const [pitch, setPitch] = useState(0);
    const [isChannelPlaying, setIsChannelPlaying] = useState(false);
    const [cuePoint, setCuePoint] = useState(0);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const { toast } = useToast();
    const [isDetectingBeat, setIsDetectingBeat] = useState(false);
    const [firstBeatTime, setFirstBeatTime] = useState<number | null>(null);

    const handleVideoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files ? e.target.files[0] : null;
        setVideoFile(file);
        setFirstBeatTime(null); // Reset beat time when new video is loaded
    };

    const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setAudioFile(e.target.files ? e.target.files[0] : null);
    };

    const generateThumbnail = (videoEl: HTMLVideoElement) => {
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
            }
        }
    }

    const handleSetCue = () => {
        if (videoRef.current) {
            const newCuePoint = videoRef.current.currentTime;
            setCuePoint(newCuePoint);
            toast({
                description: `Cue point set at ${newCuePoint.toFixed(2)}s for Channel ${id}.`,
            });
        }
    };
    
    const handlePlayPause = () => {
        if (videoRef.current) {
            if (isChannelPlaying) {
                videoRef.current.pause();
            } else {
                if (videoRef.current.currentTime < cuePoint) {
                    videoRef.current.currentTime = cuePoint;
                }
                videoRef.current.play();
            }
            setIsChannelPlaying(!isChannelPlaying);
        }
    }
    
    const handleStop = () => {
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
            setIsChannelPlaying(false);
            setCuePoint(0);
        }
    }

    const handleRewind = () => {
        if (videoRef.current) {
            videoRef.current.currentTime = 0;
            if (!isChannelPlaying) {
                generateThumbnail(videoRef.current);
            }
        }
    }

    const handleBeatClick = async () => {
      if (!videoFile) {
        toast({
          variant: "destructive",
          title: "No Video",
          description: "Please load a video first.",
        });
        return;
      }

      if (firstBeatTime !== null) {
        if (videoRef.current) {
          videoRef.current.currentTime = firstBeatTime;
          videoRef.current.play();
          setIsChannelPlaying(true);
        }
        return;
      }
      
      setIsDetectingBeat(true);
      try {
        const videoDataUri = await fileToDataUri(videoFile);
        const result = await detectFirstBeat({ videoDataUri });
        const beatTime = result.beatTimestamp;

        setFirstBeatTime(beatTime);
        toast({
          title: "Beat Detected!",
          description: `First beat found at ${beatTime.toFixed(2)}s.`,
        });

        if (videoRef.current) {
          videoRef.current.currentTime = beatTime;
          videoRef.current.play();
          setIsChannelPlaying(true);
        }

      } catch (error) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Beat Detection Failed",
          description: "Could not analyze the video. Please try again.",
        });
      } finally {
        setIsDetectingBeat(false);
      }
    };

    useEffect(() => {
        if (videoFile) {
            const url = URL.createObjectURL(videoFile);
            setVideoUrl(url);

            return () => {
                URL.revokeObjectURL(url);
                setVideoUrl(null);
            };
        }
    }, [videoFile]);

    return (
        <Card className={cn("flex flex-col shadow-lg", className)}>
            <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Clip {id}</CardTitle>
                <div className="text-xs font-mono bg-muted px-2 py-1 rounded-md">00:00</div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4">
                <div className="aspect-video bg-muted rounded-md flex items-center justify-center p-2 text-center overflow-hidden">
                    {videoUrl ? (
                        <>
                            <video 
                                ref={videoRef}
                                src={videoUrl}
                                className={cn("w-full h-full object-cover rounded-md", !isChannelPlaying && "hidden")}
                                onLoadedData={(e) => generateThumbnail(e.currentTarget)}
                                onPause={(e) => generateThumbnail(e.currentTarget)}
                                onEnded={() => setIsChannelPlaying(false)}
                            />
                             <canvas ref={canvasRef} className={cn("w-full h-full object-cover rounded-md", isChannelPlaying && "hidden")} width="640" height="360"></canvas>
                        </>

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
                        <Button variant="outline" size="sm">Intro</Button>
                        <Button variant="outline" size="sm" onClick={handleBeatClick} disabled={isDetectingBeat}>
                          {isDetectingBeat ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                          Beat
                        </Button>
                        <Button variant="outline" size="sm">Voice</Button>
                        <Button variant="outline" size="sm">Break</Button>
                    </div>
                    <div className="grid gap-2">
                        <div className="flex justify-between items-center">
                            <Label>Pitch</Label>
                            <span className="text-xs font-mono text-muted-foreground">{pitch > 0 ? '+' : ''}{pitch.toFixed(2)}%</span>
                        </div>
                        <Slider value={[pitch]} onValueChange={v => setPitch(v[0])} max={16} min={-16} step={0.01} />
                    </div>
                     <div className="grid grid-cols-4 gap-2">
                        <Button variant="outline" onClick={handleSetCue}>
                            <Bookmark className="mr-2" /> Cue
                        </Button>
                        <Button variant="outline" onClick={handlePlayPause}>
                            {isChannelPlaying ? <Pause className="mr-2" /> : <Play className="mr-2" />}
                            {isChannelPlaying ? 'Pause' : 'Play'}
                        </Button>
                        <Button variant="outline" onClick={handleStop}>
                            <Square className="mr-2" /> Stop
                        </Button>
                        <Button variant="outline" onClick={handleRewind}>
                            <Rewind className="mr-2" /> Início
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
