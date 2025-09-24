import { Volume2, VolumeX, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useSound } from '@/hooks/use-sound';

export function SoundControls() {
  const { soundSettings, updateVolume, toggleMute, testSound } = useSound();

  return (
    <div className="bg-secondary rounded-lg p-4 space-y-3">
      <h3 className="text-sm font-semibold text-secondary-foreground mb-2">Sound Controls</h3>
      
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMute}
          className="p-2 h-auto"
          data-testid="button-toggle-mute"
        >
          {soundSettings.isMuted ? (
            <VolumeX className="h-4 w-4 text-muted-foreground" />
          ) : (
            <Volume2 className="h-4 w-4 text-muted-foreground" />
          )}
        </Button>
        
        <div className="flex-1">
          <Slider
            value={[soundSettings.volume]}
            onValueChange={(value) => updateVolume(value[0])}
            max={100}
            step={1}
            className="w-full"
            data-testid="slider-volume"
          />
        </div>
        
        <span 
          className="text-sm text-muted-foreground min-w-[3ch]"
          data-testid="text-volume-percent"
        >
          {soundSettings.volume}%
        </span>
      </div>
      
      <Button
        onClick={testSound}
        className="w-full"
        size="sm"
        data-testid="button-test-sound"
      >
        <Play className="w-4 h-4 mr-2" />
        Test Sound
      </Button>
    </div>
  );
}
