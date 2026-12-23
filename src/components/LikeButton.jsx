import React, { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { auth } from '../firebase';
import { addSong, removeSong, watchPlaylists } from '../services/library';
import ActionButton from './ActionButton';

const LIKED = { id: 'liked', name: 'Liked Songs' };

export default function LikeButton({ song }) {
  const [liked, setLiked] = useState(false);
  const uid = auth.currentUser?.uid;
  useEffect(() => (uid ? watchPlaylists(uid, (lists) => setLiked(lists[0].songs.some((s) => s.id === song.id)), () => {}) : undefined), [uid, song.id]);
  const toggle = () => {
    if (!uid) return Alert.alert('Sign in required', 'Sign in from Settings to like songs.');
    (liked ? removeSong(uid, LIKED, song.id) : addSong(uid, LIKED, song))
      .catch(() => Alert.alert('Could not reach your library', 'Check your connection and try again.'));
  };
  return <ActionButton icon={liked ? 'heart' : 'heart-outline'} color={liked ? '#ec4899' : '#fff'} label={liked ? 'Liked' : 'Like'} onPress={toggle} />;
}
