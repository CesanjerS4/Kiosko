import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, TextInput, Button, useTheme, Snackbar, Text, Surface } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import { addPayment } from '../src/database/queries';

export default function PaymentModalScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const clientId = Number(params.clientId);
  const clientName = params.clientName as string;
  const balance = Number(params.balance || 0);
  
  const [amount, setAmount] = useState(balance.toString());
  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);

  const handleSave = async () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setErrorVisible(true);
      return;
    }
    
    setLoading(true);
    try {
      await addPayment(clientId, amount);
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
        <Appbar.Content title={`Cobrar a ${clientName}`} />
      </Appbar.Header>

      <View style={styles.container}>
        <Surface style={styles.balanceCard} elevation={2}>
          <Text variant="labelLarge" style={{ color: '#757575' }}>Deuda Total Pendiente</Text>
          <Text variant="displaySmall" style={{ color: '#c62828', fontWeight: 'bold' }}>
            ${balance.toFixed(2)}
          </Text>
        </Surface>

        <Text variant="bodyMedium" style={{ marginBottom: 16, color: '#555' }}>
          Si el cliente paga el total, deja el monto. Si hace un abono, ingresa el monto pagado.
        </Text>

        <TextInput
          label="Monto a Cobrar ($)"
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          mode="outlined"
          style={styles.input}
          left={<TextInput.Affix text="$" />}
          autoFocus
        />

        <Button 
          mode="contained" 
          onPress={handleSave} 
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={{ height: 50 }}
          buttonColor="#2e7d32"
          icon="cash-check"
        >
          Registrar Abono
        </Button>
      </View>

      <Snackbar visible={errorVisible} onDismiss={() => setErrorVisible(false)} duration={3000}>
        Por favor ingresa un monto válido mayor a 0.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  balanceCard: { padding: 24, borderRadius: 12, alignItems: 'center', marginBottom: 24, backgroundColor: '#ffebee' },
  input: { marginBottom: 16 },
  button: { marginTop: 16, borderRadius: 8 }
});
