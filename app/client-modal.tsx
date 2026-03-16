import { useState } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform } from 'react-native';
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

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={80}
      >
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
      </KeyboardAvoidingView>

      <Snackbar visible={errorVisible} onDismiss={() => setErrorVisible(false)} duration={3000}>
        Por favor ingresa un nombre válido.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  container: { padding: 24, flex: 1, justifyContent: 'center' },
  input: { marginBottom: 24 },
  button: { borderRadius: 8, alignSelf: 'center', width: '80%' }
});
