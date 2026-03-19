import TrackPlayer, {
  AppKilledPlaybackBehavior,
  Capability,
  RepeatMode,
  Track
} from 'react-native-track-player';

class AudioService {
  static isSetup = false;

  static async setupPlayer() {
    if (this.isSetup) return;

    try {
      await TrackPlayer.setupPlayer({
        autoHandleInterruptions: true,
      });
      await TrackPlayer.updateOptions({
        android: {
          appKilledPlaybackBehavior: AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
          Capability.SkipToPrevious,
          Capability.SeekTo,
        ],
        compactCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.SkipToNext,
        ],
        progressUpdateEventInterval: 2,
      });
      this.isSetup = true;
    } catch (e) {
        // Player might already be set up
        console.log('Player setup error:', e);
    }
  }

  static async addTrack(track: Track) {
    await TrackPlayer.add(track);
  }

  static async setQueue(tracks: Track[]) {
    await TrackPlayer.reset();
    await TrackPlayer.add(tracks);
  }

  static async play() {
    await TrackPlayer.play();
  }

  static async pause() {
    await TrackPlayer.pause();
  }

  static async skipToNext() {
    await TrackPlayer.skipToNext();
  }

  static async skipToPrevious() {
    await TrackPlayer.skipToPrevious();
  }
  
  static async seekTo(position: number) {
      await TrackPlayer.seekTo(position);
  }

  static async setRepeatMode(mode: RepeatMode) {
    await TrackPlayer.setRepeatMode(mode);
  }
}

export default AudioService;
