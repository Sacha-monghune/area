import React, { useState } from 'react';
import { View, Button, Text, TextInput, Linking, StyleSheet, ActivityIndicator, Alert, Modal } from 'react-native';
import { jwtDecode } from 'jwt-decode';

const BACKEND_URL = 'http://localhost:8080';

type JWTPayload = {
  sub: number;
  email: string;
  name: string;
};

export default function HomeScreen() {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [showDiscordNotionForm, setShowDiscordNotionForm] = useState(false);
  const [discordChannelId, setDiscordChannelId] = useState('');
  const [notionDatabaseId, setNotionDatabaseId] = useState('');
  const [showGoogleDiscordForm, setShowGoogleDiscordForm] = useState(false);
  const [showGmailDiscordForm, setShowGmailDiscordForm] = useState(false);
  // const [gmailLabel, setGmailLabel] = useState('INBOX'); // Label Gmail à surveiller


  const getUserIdFromJwt = (): number | null => {
    const token = localStorage.getItem('accessToken');
    if (!token) return null;
    try {
      const decoded = jwtDecode<JWTPayload>(token);
      return decoded.sub;
    } catch (err) {
      console.error('Erreur décodage JWT:', err);
      return null;
    }
  };

  const handleConnect = async (provider: string) => {
    const userId = getUserIdFromJwt();
    if (!userId) return Alert.alert('Erreur', 'Utilisateur non connecté.');
    const url = `${BACKEND_URL}/auth/${provider}/login/${userId}`;
    Linking.openURL(url);
  };

  const handleCreateSpotifyGoogleArea = async () => {
    setLoading(true);
    setStatus('');

    const userId = getUserIdFromJwt();
    if (!userId) {
      setStatus('Utilisateur non connecté.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/area/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify({
          userId,
          action: {
            provider: 'spotify',
            type: 'liked_tracks',
            params: {},
          },
          reaction: {
            provider: 'google',
            type: 'add_to_sheet',
            params: {
              spreadsheetId: 'TON_SPREADSHEET_ID_ICI',
            },
          },
          name: 'Spotify liked tracks → Google Sheet',
        }),
      });

      if (res.ok) setStatus('AREA Spotify → Google Sheet créée !');
      else setStatus('Erreur création AREA.');
    } catch (err) {
      console.error(err);
      setStatus('Erreur réseau.');
    }
    setLoading(false);
  };

  const handleCreateGmailDiscordArea = async () => {
  if (!discordChannelId)
    return Alert.alert('Champ manquant', 'Merci de renseigner le canal Discord.');

  setLoading(true);
  setShowGmailDiscordForm(false);
  setStatus('');

  const userId = getUserIdFromJwt();
  if (!userId) {
    setStatus('Utilisateur non connecté.');
    setLoading(false);
    return;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/area/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        action: {
          provider: 'google',
          type: 'new_email',
          // params: { label: gmailLabel },
        },
        reactions: {
          provider: 'discord',
          type: 'send_message',
          params: { channelId: discordChannelId },
        },
        name: `Gmail → Discord`,
      }),
    });

    if (res.ok) setStatus('AREA Gmail → Discord créée !');
    else setStatus('Erreur création AREA.');
  } catch (err) {
    console.error(err);
    setStatus('Erreur réseau.');
  }
  setLoading(false);
};


  const handleCreateDiscordNotionArea = async () => {
    if (!discordChannelId || !notionDatabaseId)
      return Alert.alert('Champs manquants', 'Merci de remplir tous les champs.');
    
    setLoading(true);
    setShowDiscordNotionForm(false);
    setStatus('');

    const userId = getUserIdFromJwt();
    if (!userId) {
      setStatus('Utilisateur non connecté.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${BACKEND_URL}/area/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: JSON.stringify({
        userId,
        action: {
          provider: 'discord',
          type: 'message_contains_todo',
        },
        reactions: {
          provider: 'notion',
          type: 'create_task',
          params: { databaseId: notionDatabaseId, channelId: discordChannelId },
        },
        name: 'Discord #todo → Notion Task',
      }),
    });

    const json = await res.json();

    if (json.redirect) {
      const url = `${BACKEND_URL}${json.redirect}`;
      Linking.openURL(url);
      setStatus('Veuillez vous connecter au service requis...');
      setLoading(false);
      return;
    }
      if (res.ok) setStatus('AREA Discord → Notion créée !');
      else setStatus('Erreur création AREA.');
    } catch (err) {
      console.error(err);
      setStatus('Erreur réseau.');
    }
    setLoading(false);
  };

  const handleCreateGoogleCalendarDiscordArea = async () => {
  if (!discordChannelId)
    return Alert.alert('Champ manquant', 'Merci de renseigner l\'id ud channel Discord.');

  setLoading(true);
  setShowGoogleDiscordForm(false);
  setStatus('');

  const userId = getUserIdFromJwt();
  if (!userId) {
    setStatus('Utilisateur non connecté.');
    setLoading(false);
    return;
  }

  try {
    const res = await fetch(`${BACKEND_URL}/area/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
      },
      body: JSON.stringify({
        userId,
        action: {
          provider: 'google',
          type: 'new_event',
          params: {},
        },
        reactions: {
          provider: 'discord',
          type: 'send_message',
          params: { channelId: discordChannelId },
        },
        name: 'Google Calendar → Discord',
      }),
    });

    if (res.ok) setStatus('AREA Google Calendar → Discord créée !');
    else setStatus('Erreur création AREA.');
  } catch (err) {
    console.error(err);
    setStatus('Erreur réseau.');
  }
  setLoading(false);
};

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Connecte tes comptes</Text>

      <Button title="Connecter Google" onPress={() => handleConnect('google')} />
      <Button title="Connecter Spotify" onPress={() => handleConnect('spotify')} />
      <Button title="Connecter Discord" onPress={() => handleConnect('discord')} />
      <Button title="Connecter Notion" onPress={() => handleConnect('notion')} />

      <View style={{ marginVertical: 20 }} />

      {loading ? (
        <ActivityIndicator size="large" color="blue" />
      ) : (
        <>
          <Button
            title="Créer AREA : Spotify → Google Sheet"
            onPress={handleCreateSpotifyGoogleArea}
          />
          <View style={{ marginVertical: 10 }} />
          <Button
            title="Créer AREA : Discord #todo → Notion"
            onPress={() => setShowDiscordNotionForm(true)}
          />
          <View style={{ marginVertical: 10 }} />
          <Button
            title="Créer AREA : Google Calendar → Discord"
            onPress={() => setShowGoogleDiscordForm(true)}
          />
          <Button
            title="Créer AREA : Gmail → Discord"
            onPress={() => setShowGmailDiscordForm(true)}
          />

        </>
      )}

      <Text style={styles.status}>{status}</Text>

      <Modal visible={showGmailDiscordForm} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Configurer ton AREA Gmail → Discord</Text>

            <Text>🔹 ID du canal Discord :</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: 128547915..."
              value={discordChannelId}
              onChangeText={setDiscordChannelId}
            />

            {/* <Text style={{ marginTop: 10 }}>🔹 Label Gmail :</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: INBOX, IMPORTANT..."
              value={gmailLabel}
              onChangeText={setGmailLabel}
            /> */}

            <View style={{ flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' }}>
              <Button title="Annuler" color="gray" onPress={() => setShowGmailDiscordForm(false)} />
              <Button title="Créer" onPress={handleCreateGmailDiscordArea} />
            </View>
          </View>
        </View>
      </Modal>


      {/* Modale pour AREA Discord → Notion */}
      <Modal visible={showDiscordNotionForm} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Configurer ton AREA Discord → Notion</Text>
            
            <Text>🔹 ID du canal Discord :</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: 128547915..."
              value={discordChannelId}
              onChangeText={setDiscordChannelId}
            />

            <Text style={{ marginTop: 10 }}>🔹 ID de la base Notion :</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: b1e3f5e928654aa2bdf9d1e..."
              value={notionDatabaseId}
              onChangeText={setNotionDatabaseId}
            />

            <Text style={styles.hint}>
              💡 Pour trouver ton <Text style={{ fontWeight: 'bold' }}>database ID Notion</Text> :
              ouvre ta base sur notion.so et copie la partie entre “notion.so/” et “?v=”.
            </Text>

            <View style={{ flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' }}>
              <Button title="Annuler" color="gray" onPress={() => setShowDiscordNotionForm(false)} />
              <Button title="Créer" onPress={handleCreateDiscordNotionArea} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={showGoogleDiscordForm} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Configurer ton AREA Google Calendar → Discord</Text>
            <Text>🔹 ID du canal Discord :</Text>
            <TextInput
              style={styles.input}
              placeholder="ex: 128547915..."
              value={discordChannelId}
              onChangeText={setDiscordChannelId}
            />
            <View style={{ flexDirection: 'row', marginTop: 20, justifyContent: 'space-between' }}>
              <Button title="Annuler" color="gray" onPress={() => setShowGoogleDiscordForm(false)} />
              <Button title="Créer" onPress={handleCreateGoogleCalendarDiscordArea} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 30 },
  status: { marginTop: 20, fontSize: 16, color: 'green', textAlign: 'center' },
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { backgroundColor: 'white', borderRadius: 12, padding: 20, width: '90%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 8, marginTop: 5 },
  hint: { fontSize: 12, color: '#555', marginTop: 10 },
});
