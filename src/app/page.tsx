'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Header } from '@/components/layout/header';
import { VideoChannel, type VideoChannelHandle } from '@/components/video-channel';
import { MainControls } from '@/components/main-controls';
import { MixerControls } from '@/components/mixer-controls';
import { ChannelMixer } from '@/components/channel-mixer';
import { MpcSampler, type Sample } from '@/components/mpc-sampler';
import { MixOutput } from '@/components/mix-output';
import type { TextFxState } from '@/components/text-overlay';
import { useToast } from '@/hooks/use-toast';
import type { VideoTransitionType } from '@/components/mixer-controls';
import type { VideoFxState } from '@/components/video-channel';

const NUM_PADS = 16;

export default function VideoMixProPage() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpm] = useState(120.00);
  const [masterTempo, setMasterTempo] = useState(true);
  const [crossfader, setCrossfader] = useState(50);
  const [volume1, setVolume1] = useState(80);
  const [volume2, setVolume2] = useState(80);
  const [eq1, setEq1] = useState({ high: 0, mid: 0, low: 0 });
  const [eq2, setEq2] = useState({ high: 0, mid: 0, low: 0 });
  const [gain1, setGain1] = useState(50);
  const [gain2, setGain2] = useState(50);
  const [cue1, setCue1] = useState(false);
  const [cue2, setCue2] = useState(false);
  const [videoTransition, setVideoTransition] = useState<VideoTransitionType>('blend');
  const [cinemaMode, setCinemaMode] = useState(false);
  
  const [stream1, setStream1] = useState<MediaStream | null>(null);
  const [stream2, setStream2] = useState<MediaStream | null>(null);
  
  const [textFxState, setTextFxState] = useState<TextFxState>({
    text: "VideoMix Pro",
    font: 'Anton',
    fontSize: 72,
    color: '#FFFFFF',
    isKnockout: true,
    visible: false,
    position: { x: 50, y: 50 }
  });

  const [viewMode, setViewMode] = useState<'mixer' | 'mpc'>('mixer');

  const channel1Ref = useRef<VideoChannelHandle>(null);
  const channel2Ref = useRef<VideoChannelHandle>(null);
  const outputCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [originalBpm1, setOriginalBpm1] = useState<number | null>(null);
  const [originalBpm2, setOriginalBpm2] = useState<number | null>(null);
  
  const [videoFx1, setVideoFx1] = useState<VideoFxState>({ brightness: 100, contrast: 100, saturation: 100 });
  const [videoFx2, setVideoFx2] = useState<VideoFxState>({ brightness: 100, contrast: 100, saturation: 100 });

  // Recording state
  const [isRecording, setIsRecording] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const { toast } = useToast();

  // Audio Context
  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamDestinationRef = useRef<MediaStreamAudioDestinationNode | null>(null);
  
  // MPC Sampler State
  const [samples, setSamples] = useState<Record<string, Sample>>({});
  const [activeSampleOutput, setActiveSampleOutput] = useState<{videoElement: HTMLVideoElement} | null>(null);
  
  const samplePlayerRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const sampleAudioNodes = useRef<(MediaElementAudioSourceNode | null)[]>([]);


  useEffect(() => {
    // Initialize the master AudioContext
    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        mediaStreamDestinationRef.current = audioContextRef.current.createMediaStreamDestination();
    }
  }, []);

  // Connect sample players to the master destination
  useEffect(() => {
    if (!audioContextRef.current || !mediaStreamDestinationRef.current) return;
    
    const audioCtx = audioContextRef.current;
    const destination = mediaStreamDestinationRef.current;

    samplePlayerRefs.current.forEach((player, index) => {
        if (player && !sampleAudioNodes.current[index]) {
            try {
                if (audioCtx.state === 'suspended') {
                    audioCtx.resume();
                }
                const source = audioCtx.createMediaElementSource(player);
                source.connect(audioCtx.destination); // Play through speakers
                source.connect(destination);       // Connect to recording destination
                sampleAudioNodes.current[index] = source;
            } catch (error) {
                // This can happen if the element is not ready, we'll retry on next render.
                console.warn(`Could not connect audio for sample player ${index}:`, error);
            }
        }
    });

  });

  // Connect channel outputs to the master destination
  useEffect(() => {
    if (!audioContextRef.current || !mediaStreamDestinationRef.current) return;

    const ch1Output = channel1Ref.current?.getAudioOutputNode();
    const ch2Output = channel2Ref.current?.getAudioOutputNode();
    
    if (ch1Output) {
      ch1Output.disconnect();
      ch1Output.connect(audioContextRef.current.destination); // Play through speakers
      ch1Output.connect(mediaStreamDestinationRef.current); // Connect to recording destination
    }
    if (ch2Output) {
      ch2Output.disconnect();
      ch2Output.connect(audioContextRef.current.destination); // Play through speakers
      ch2Output.connect(mediaStreamDestinationRef.current); // Connect to recording destination
    }

  }, [stream1, stream2, isPlaying]);


  useEffect(() => {
    if (originalBpm1 && originalBpm2) {
      const averageBpm = (originalBpm1 + originalBpm2) / 2;
      setBpm(averageBpm);
    }
  }, [originalBpm1, originalBpm2]);


  const handleSyncBpm = () => {
    const ch1 = channel1Ref.current;
    const ch2 = channel2Ref.current;

    const ch1Bpm = ch1?.getOriginalBpm();
    const ch2Bpm = ch2?.getOriginalBpm();

    if (ch1Bpm && ch1?.setPitch) {
        const newPitch = ((bpm / ch1Bpm) - 1) * 100;
        ch1.setPitch(newPitch);
    }

    if (ch2Bpm && ch2?.setPitch) {
        const newPitch = ((bpm / ch2Bpm) - 1) * 100;
        ch2.setPitch(newPitch);
    }
  };


  useEffect(() => {
    channel1Ref.current?.setVolume(volume1);
  }, [volume1]);

  useEffect(() => {
    channel2Ref.current?.setVolume(volume2);
  }, [volume2]);

  useEffect(() => {
    channel1Ref.current?.setEq(eq1);
  }, [eq1]);

  useEffect(() => {
    channel2Ref.current?.setEq(eq2);
  }, [eq2]);
  
  useEffect(() => {
    channel1Ref.current?.setGain(gain1);
  }, [gain1]);

  useEffect(() => {
    channel2Ref.current?.setGain(gain2);
  }, [gain2]);

  useEffect(() => {
    const ch1Vol = crossfader <= 50 ? 1 : 1 - (crossfader - 50) / 50;
    const ch2Vol = crossfader >= 50 ? 1 : crossfader / 50;
    channel1Ref.current?.setCrossfaderVolume(ch1Vol);
    channel2Ref.current?.setCrossfaderVolume(ch2Vol);
  }, [crossfader]);

  useEffect(() => {
    if (isPlaying) {
      channel1Ref.current?.play();
      channel2Ref.current?.play();
    } else {
      channel1Ref.current?.pause();
      channel2Ref.current?.pause();
    }
  }, [isPlaying]);

  const startRecording = useCallback(() => {
    if (!outputCanvasRef.current || !mediaStreamDestinationRef.current) return;

    const videoStream = outputCanvasRef.current.captureStream(30);
    const audioStream = mediaStreamDestinationRef.current.stream;

    const combinedStream = new MediaStream([
      ...videoStream.getVideoTracks(),
      ...audioStream.getAudioTracks()
    ]);

    mediaRecorderRef.current = new MediaRecorder(combinedStream);
    
    mediaRecorderRef.current.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorderRef.current.onstop = () => {
      setIsRendering(true);
      toast({
        title: 'Renderizando vídeo...',
        description: 'Por favor, aguarde enquanto o arquivo é preparado.',
      });

      const blob = new Blob(recordedChunksRef.current, { type: 'video/mp4' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      document.body.appendChild(a);
      a.style.display = 'none';
      a.href = url;
      a.download = 'videomix-output.mp4';
      a.click();
      window.URL.revokeObjectURL(url);
      recordedChunksRef.current = [];
      setIsRendering(false);
    };

    recordedChunksRef.current = [];
    mediaRecorderRef.current.start();
    setIsRecording(true);
  }, [toast]);

  const stopRecording = useCallback(() => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  }, []);
  
  const handleToggleRecording = useCallback(() => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  }, [isRecording, startRecording, stopRecording]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }
      
      if (event.key.toLowerCase() === 'r') {
        event.preventDefault();
        handleToggleRecording();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleToggleRecording]);


  const handleSetSample = (padId: string) => {
    const video1File = channel1Ref.current?.getVideoFile();
    const video2File = channel2Ref.current?.getVideoFile();

    let activeChannelRef: React.RefObject<VideoChannelHandle> | null = null;

    if (video1File && !video2File) {
        activeChannelRef = channel1Ref;
    } else if (!video1File && video2File) {
        activeChannelRef = channel2Ref;
    } else if (video1File && video2File) {
        activeChannelRef = crossfader <= 50 ? channel1Ref : channel2Ref;
    } else {
      toast({ variant: 'destructive', title: 'Nenhum vídeo carregado', description: 'Carregue um vídeo em um dos canais para criar um sample.' });
      return;
    }

    const videoFile = activeChannelRef.current?.getVideoFile();
    const currentTime = activeChannelRef.current?.getCurrentTime();
    const padIndex = parseInt(padId.split(' ')[1]) - 1;
    const samplePlayer = samplePlayerRefs.current[padIndex];

    if (!videoFile || typeof currentTime === 'undefined' || !samplePlayer) {
        toast({ variant: 'destructive', title: 'Erro ao criar sample', description: 'Não foi possível obter os dados do vídeo.' });
        return;
    }

    const objectURL = URL.createObjectURL(videoFile);
    samplePlayer.src = objectURL;
    samplePlayer.load();
    
    setSamples(prev => ({
        ...prev,
        [padId]: { cueTime: currentTime, videoName: videoFile.name, padIndex }
    }));

    toast({ title: 'Sample Definido!', description: `${padId} atribuído ao vídeo "${videoFile.name}" em ${currentTime.toFixed(2)}s.`});
  };

  const handleTriggerSample = (padId: string) => {
    const sample = samples[padId];
    if (!sample) return;

    const samplePlayer = samplePlayerRefs.current[sample.padIndex];
    if (!samplePlayer || !samplePlayer.src) {
         toast({
            variant: 'destructive',
            title: 'Erro no Sample',
            description: `O vídeo do sample não está carregado.`
        });
        return;
    }
    
    samplePlayer.currentTime = sample.cueTime;
    samplePlayer.play().catch(e => console.error("Error playing sample:", e));
    setActiveSampleOutput({ videoElement: samplePlayer });

    setTimeout(() => {
        samplePlayer.pause();
        if (activeSampleOutput?.videoElement === samplePlayer) {
            setActiveSampleOutput(null);
        }
    }, 8000);
  };

  const handleClearSample = (padId: string) => {
      const sample = samples[padId];
      if (!sample) return;
      
      const samplePlayer = samplePlayerRefs.current[sample.padIndex];
      if (samplePlayer) {
          samplePlayer.pause();
          samplePlayer.removeAttribute('src');
          samplePlayer.load(); // Important to release memory
          // Also disconnect the audio node if it exists
          if(sampleAudioNodes.current[sample.padIndex]) {
            sampleAudioNodes.current[sample.padIndex]?.disconnect();
            sampleAudioNodes.current[sample.padIndex] = null;
          }
      }

      const newSamples = {...samples};
      delete newSamples[padId];
      setSamples(newSamples);
      
      toast({ title: 'Sample Limpo', description: `${padId} está agora vazio.`});
  }


  return (
    <div className="flex flex-col h-screen bg-background text-foreground font-body antialiased">
      <Header />

      {/* Hidden Sample Players */}
      <div className="hidden">
          {Array.from({ length: NUM_PADS }).map((_, i) => (
              <video 
                  key={i} 
                  ref={el => samplePlayerRefs.current[i] = el}
                  crossOrigin="anonymous"
              />
          ))}
      </div>

      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 p-6 items-start overflow-y-auto">
        <VideoChannel
          ref={channel1Ref}
          id="1"
          onStreamReady={setStream1}
          onBpmDetected={setOriginalBpm1}
          onFxChange={setVideoFx1}
          audioContext={audioContextRef.current}
        />
        <div className="flex flex-col gap-4 items-center h-full">
            <div className="relative w-full">
              <MixOutput
                ref={outputCanvasRef}
                videoEl1={channel1Ref.current?.getVideoElement()}
                videoEl2={channel2Ref.current?.getVideoElement()}
                videoFx1={videoFx1}
                videoFx2={videoFx2}
                crossfader={crossfader}
                transitionType={videoTransition}
                cinemaMode={cinemaMode}
                textFxState={textFxState}
                activeSample={activeSampleOutput}
              />
            </div>
            {viewMode === 'mixer' ? (
              <ChannelMixer
                  volume1={volume1}
                  setVolume1={setVolume1}
                  volume2={volume2}
                  setVolume2={setVolume2}
                  eq1={eq1}
                  setEq1={setEq1}
                  eq2={eq2}
                  setEq2={setEq2}
                  gain1={gain1}
                  setGain1={setGain1}
                  gain2={gain2}
                  setGain2={setGain2}
                  cue1={cue1}
                  setCue1={setCue1}
                  cue2={cue2}
                  setCue2={setCue2}
              />
            ) : (
              <MpcSampler 
                samples={samples}
                onSetSample={handleSetSample}
                onTriggerSample={handleTriggerSample}
                onClearSample={handleClearSample}
              />
            )}
        </div>
        <VideoChannel
          ref={channel2Ref}
          id="2"
          onStreamReady={setStream2}
          onBpmDetected={setOriginalBpm2}
          onFxChange={setVideoFx2}
          audioContext={audioContextRef.current}
        />
      </main>
      <footer className="bg-card/70 border-t border-border backdrop-blur-sm">
        <div className="grid grid-cols-3 items-center p-4 max-w-7xl mx-auto">
            <div className="flex justify-start">
                <MainControls 
                    isPlaying={isPlaying} 
                    onPlayPauseToggle={() => setIsPlaying(!isPlaying)}
                />
            </div>
            <div className="flex justify-center">
                 <MixerControls 
                    bpm={bpm} 
                    onBpmChange={setBpm}
                    masterTempo={masterTempo} 
                    onMasterTempoChange={setMasterTempo} 
                    crossfader={crossfader}
                    onCrossfaderChange={setCrossfader}
                    onSyncBpm={handleSyncBpm}
                    videoTransition={videoTransition}
                    onVideoTransitionChange={setVideoTransition}
                    cinemaMode={cinemaMode}
                    onCinemaModeChange={setCinemaMode}
                    textFxState={textFxState}
                    onTextFxChange={setTextFxState}
                    isRecording={isRecording}
                    onRecToggle={handleToggleRecording}
                    isRendering={isRendering}
                    viewMode={viewMode}
                    onViewModeChange={setViewMode}
                />
            </div>
            <div className="flex justify-end">
                {/* Placeholder for right side controls if needed */}
            </div>
        </div>
      </footer>
    </div>
  );
}
