import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, TextInput, Button, useTheme, Snackbar } from 'react-native-paper';
import { router } from 'expo-router';
import { addClient } from '../src/database/queries';

export default function ClientModalScreen() {
  const theme = useTheme();
  
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      setErrorVisible(true);
      return;
    }
    
    setLoading(true);
    try {
      await addClient(name.trim());
      router.back();
    } catch (e) {
      console.error(e);
      setErrorVisible(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Nuevo Cliente" />
      </Appbar.Header>

      <View style={styles.container}>
        <TextInput
          label="Nombre Completo *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
          autoFocus
        />

        <Button 
          mode="contained" 
          onPress={handleSave} 
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={{ height: 50 }}
          buttonColor="#ff9800"
        >
          Guardar Cliente
        </Button>
      </View>

      <Snackbar visible={errorVisible} onDismiss={() => setErrorVisible(false)} duration={3000}>
        Por favor ingresa un nombre válido.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1, alignItems: 'center' },
  input: { marginBottom: 16, width: '100%' },
  button: { marginTop: 16, borderRadius: 8, width: '80%' }
});
