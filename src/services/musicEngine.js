import TrackPlayer, { Capability, Event } from 'react-native-track-player';
import { resolveStream } from './api';

let ready;
const setup = () => ready || (ready = (async () => {
  await TrackPlayer.setupPlayer();
  const caps = [Capability.Play, Capability.Pause, Capability.SkipToNext, Capability.SkipToPrevious, Capability.SeekTo];
  await TrackPlayer.updateOptions({ capabilities: caps, compactCapabilities: caps.slice(0, 3), notificationCapabilities: caps });
  TrackPlayer.addEventListener(Event.PlaybackActiveTrackChanged, () => TrackPlayer.setRate(1));
  TrackPlayer.addEventListener(Event.PlaybackError, () => TrackPlayer.skipToNext().catch(() => {}));
})().catch(e => { ready = null; throw e; }));

export async function playFrom(list, index) {
  await setup();
  await TrackPlayer.reset();
  // Resolve YouTube stream URLs on-demand (they expire fast)
  const resolved = await Promise.all(list.map(async s => {
    const url = s.needsResolve ? await resolveStream(s) : s.streamUrl;
    return { ...s, url: url || s.streamUrl, artwork: s.cover };
  }));
  const playable = resolved.filter(s => s.url);
  if (!playable.length) throw new Error('No playable streams');
  await TrackPlayer.add(playable);
  await TrackPlayer.skip(Math.min(index, playable.length - 1));
  await TrackPlayer.play();
}

export async function shuffleUpcoming() {
  const i = await TrackPlayer.getActiveTrackIndex();
  const rest = (await TrackPlayer.getQueue()).slice(i + 1).sort(() => Math.random() - 0.5);
  await TrackPlayer.removeUpcomingTracks();
  await TrackPlayer.add(rest);
}
