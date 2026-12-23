import TrackPlayer, { Capability, Event } from 'react-native-track-player';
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
  await TrackPlayer.add(list.map(s => ({ ...s, url: s.streamUrl, artwork: s.cover })));
  await TrackPlayer.skip(index);
  await TrackPlayer.play();
}
export async function shuffleUpcoming() {
  const i = await TrackPlayer.getActiveTrackIndex();
  const rest = (await TrackPlayer.getQueue()).slice(i + 1).sort(() => Math.random() - 0.5);
  await TrackPlayer.removeUpcomingTracks();
  await TrackPlayer.add(rest);
}
