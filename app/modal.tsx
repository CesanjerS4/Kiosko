import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, TextInput, Button, SegmentedButtons, useTheme, Snackbar } from 'react-native-paper';
import { useLocalSearchParams, router } from 'expo-router';
import { addTransaction } from '../src/database/queries';

export default function ModalScreen() {
  const params = useLocalSearchParams();
  const theme = useTheme();
  
  const [type, setType] = useState(params.type === 'expense' ? 'expense' : 'income');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);

  const handleSave = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setErrorVisible(true);
      return;
    }
    
    setLoading(true);
    try {
      await addTransaction(type as 'income'|'expense', Number(amount), description);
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
        <Appbar.Content title="Registrar Transacción" />
      </Appbar.Header>

      <View style={styles.container}>
        <SegmentedButtons
          value={type}
          onValueChange={setType}
          buttons={[
            { value: 'income', label: 'Ingreso', checkedColor: '#2e7d32' },
            { value: 'expense', label: 'Gasto', checkedColor: '#c62828' }
          ]}
          style={styles.segmented}
        />

        <TextInput
          label="Monto ($)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          mode="outlined"
          style={styles.input}
          left={<TextInput.Affix text="$" />}
          autoFocus
        />

        <TextInput
          label="Descripción (Opcional)"
          value={description}
          onChangeText={setDescription}
          mode="outlined"
          style={styles.input}
        />

        <Button 
          mode="contained" 
          onPress={handleSave} 
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={{ height: 50 }}
          buttonColor={type === 'income' ? '#2e7d32' : '#c62828'}
        >
          Guardar {type === 'income' ? 'Ingreso' : 'Gasto'}
        </Button>
      </View>

      <Snackbar
        visible={errorVisible}
        onDismiss={() => setErrorVisible(false)}
        duration={3000}
      >
        Monto inválido o error al guardar.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  segmented: { marginBottom: 24 },
  input: { marginBottom: 16 },
  button: { marginTop: 16, borderRadius: 8 }
});
