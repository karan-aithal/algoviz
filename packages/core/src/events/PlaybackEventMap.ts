export interface PlaybackEventMap {
  "playback:play": {};
  "playback:pause": {};
  "playback:stepForward": {};
  "playback:stepBackward": {};
  "playback:scrub": { stepIndex: number };
  "playback:speedChanged": { speed: number };
  "playback:breakpointHit": { stepIndex: number };
}