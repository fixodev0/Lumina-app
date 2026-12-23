import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FS from 'expo-file-system';

// Only tracks whose artist enabled downloading carry a downloadUrl.
const KEY = 'downloads';
const dir = `${FS.documentDirectory}Lumina/`;

const listeners = new Set();
export const onDownloadsChange = (fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
export const getDownloads = async () => JSON.parse(await AsyncStorage.getItem(KEY) || '[]');

export async function download(song, onProgress) {
  await FS.makeDirectoryAsync(dir, { intermediates: true });
  const path = `${dir}${song.id}.mp3`;
  const task = FS.createDownloadResumable(song.downloadUrl, path, {}, (p) =>
    p.totalBytesExpectedToWrite > 0 && onProgress(Math.round(p.totalBytesWritten / p.totalBytesExpectedToWrite * 100)));
  const res = await task.downloadAsync();
  if (!res || res.status !== 200) {
    await FS.deleteAsync(path, { idempotent: true });
    throw new Error('download failed');
  }
  const saved = {
    id: song.id, title: song.title, artist: song.artist, cover: song.cover || song.artwork,
    duration: song.duration, source: song.source, streamUrl: path, downloadUrl: song.downloadUrl,
  };
  const rest = (await getDownloads()).filter((s) => s.id !== song.id);
  await AsyncStorage.setItem(KEY, JSON.stringify([saved, ...rest]));
  listeners.forEach((fn) => fn());
}

export async function removeDownload(id) {
  await FS.deleteAsync(`${dir}${id}.mp3`, { idempotent: true });
  await AsyncStorage.setItem(KEY, JSON.stringify((await getDownloads()).filter((s) => s.id !== id)));
}
