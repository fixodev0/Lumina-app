import React, { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../firebase';
import { addSong, watchPlaylists } from '../services/library';
import { Tap, head, body } from './ui';

export default function AddToPlaylist({ song }) {
  const [open, setOpen] = useState(false), [lists, setLists] = useState([]);
  const uid = auth.currentUser?.uid;
  const fail = () => Alert.alert('Could not reach your library', 'Check your connection and try again.');
  useEffect(() => (open && uid ? watchPlaylists(uid, setLists, fail) : undefined), [open, uid]);
  const add = (list) => { setOpen(false); addSong(uid, list, song).then(() => Alert.alert('Saved', `Added to ${list.name}`)).catch(fail); };

  return (
    <View>
      <Tap onPress={() => (uid ? setOpen(true) : Alert.alert('Sign in required', 'Sign in from Settings to save songs.'))}
        style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', padding: 16 }}>
        <Ionicons name="add-circle-outline" size={22} color="#fff" /><Text style={head}>Add to Playlist</Text>
      </Tap>
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, justifyContent: 'flex-end' }}>
          <ScrollView style={{ maxHeight: 360, flexGrow: 0, backgroundColor: '#2a1450', borderTopLeftRadius: 24, borderTopRightRadius: 24 }} contentContainerStyle={{ padding: 20 }}>
            {lists.map((l) => <Tap key={l.id} onPress={() => add(l)} style={{ paddingVertical: 14 }}><Text style={head}>{l.name}</Text></Tap>)}
            <Tap onPress={() => setOpen(false)} style={{ paddingVertical: 14 }}><Text style={body}>Cancel</Text></Tap>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}
