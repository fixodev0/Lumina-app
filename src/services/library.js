import { collection, deleteDoc, doc, onSnapshot, runTransaction, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

const col = (uid) => collection(db, 'users', uid, 'playlists');
const ref = (uid, id) => doc(db, 'users', uid, 'playlists', id);

// Firestore rejects undefined values, so every field has a default.
const clean = (s) => ({
  id: s.id, title: s.title || '', artist: s.artist || '', album: s.album || '',
  cover: s.cover || s.artwork || '', streamUrl: s.streamUrl || s.url || '',
  duration: s.duration || 0, source: s.source || '', isPreview: !!s.isPreview, downloadUrl: s.downloadUrl || '',
});

export const watchPlaylists = (uid, onData, onError) => onSnapshot(col(uid), (snap) => {
  const lists = snap.docs.map((d) => ({ songs: [], ...d.data(), id: d.id }));
  const liked = lists.find((l) => l.id === 'liked') || { id: 'liked', name: 'Liked Songs', songs: [] };
  onData([liked, ...lists.filter((l) => l.id !== 'liked')]);
}, onError);

export const createPlaylist = (uid, name) => setDoc(doc(col(uid)), { name, songs: [] });
export const renamePlaylist = (uid, id, name) => updateDoc(ref(uid, id), { name });
export const deletePlaylist = (uid, id) => deleteDoc(ref(uid, id));

const change = (uid, list, edit) => runTransaction(db, async (tx) => {
  const snap = await tx.get(ref(uid, list.id));
  const data = snap.exists() ? snap.data() : { name: list.name, songs: [] };
  tx.set(ref(uid, list.id), { name: data.name, songs: edit(data.songs || []) });
});
export const addSong = (uid, list, song) => change(uid, list, (songs) => [...songs.filter((s) => s.id !== song.id), clean(song)]);
export const removeSong = (uid, list, id) => change(uid, list, (songs) => songs.filter((s) => s.id !== id));
