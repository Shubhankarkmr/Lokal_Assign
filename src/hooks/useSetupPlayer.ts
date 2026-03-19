import { useEffect, useRef } from 'react';
import TrackPlayer, { Event, useTrackPlayerEvents } from 'react-native-track-player';
import AudioService from '../services/AudioService';
import { KEYS, storage } from '../store/storage';
import { usePlayerStore } from '../store/usePlayerStore';
import { useQueueStore } from '../store/useQueueStore';

const events = [
  Event.PlaybackState,
  Event.PlaybackError,
  Event.PlaybackActiveTrackChanged,
  Event.PlaybackProgressUpdated,
];

export const useSetupPlayer = () => {
  const isSetup = useRef(false);
  const { setPlayerState, setCurrentTrack, updateProgress } = usePlayerStore();
  const { restoreQueue, queue } = useQueueStore();

  useEffect(() => {
    const setup = async () => {
      if (isSetup.current) return;
      
      await AudioService.setupPlayer();
      await restoreQueue();
      
      isSetup.current = true;
    };
    setup();
  }, []);

  // Save index when track changes
  useTrackPlayerEvents([Event.PlaybackActiveTrackChanged], async (event) => {
      if (event.type === Event.PlaybackActiveTrackChanged && event.index !== undefined) {
          // Find the song from queue that matches this index or track object
          // Since TrackPlayer track object is different from our Song object, we need to correlate.
          // However, simpler is to rely on queue[index] if indexes are synced.
          const track = await TrackPlayer.getActiveTrack();
          
          if (track) {
              // We can reconstruct a partial Song object or find it in queue
              // For display purposes, we need the song metadata.
              // Let's assume queue is in sync.
              const currentSong = queue[event.index] || null;
              setCurrentTrack(currentSong); // Or fallback to track metadata
              
              // Persist logic
              storage.set(KEYS.LAST_PLAYED_INDEX, event.index);
          }
      }
  });

  useTrackPlayerEvents([Event.PlaybackState], async (event) => {
      if (event.type === Event.PlaybackState) {
          setPlayerState(event.state);
      }
  });
  
  // Progress updates are often spammy for the bridge events, 
  // checking if useProgress hook is better for components, 
  // but for global store (MiniPlayer sync) we might want a polling or the built-in hook in components.
  // We will leave progress out of the global store to avoid too many re-renders 
  // and use useProgress() in components locally. 
  // BUT the requirements say "Mini Player and Full Player must reflect the exact same state".
  // Passing progress through store causes high re-renders. 
  // Best practice: Use `useProgress` in both MiniPlayer and FullPlayer components independently.
  
};
