import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Appbar, TextInput, Button, useTheme, Snackbar } from 'react-native-paper';
import { router } from 'expo-router';
import { addArticle } from '../src/database/queries';

export default function ArticleModalScreen() {
  const theme = useTheme();

  const [name, setName] = useState('');
  const [cost, setCost] = useState('');
  const [price, setPrice] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSave = async () => {
    const parsedCost = parseFloat(cost.replace(',', '.'));
    const parsedPrice = parseFloat(price.replace(',', '.'));

    if (!name.trim()) {
      setErrorMessage('El nombre del artículo es obligatorio.');
      setErrorVisible(true);
      return;
    }
    if (isNaN(parsedCost) || parsedCost <= 0) {
      setErrorMessage('El costo debe ser un número mayor a 0.');
      setErrorVisible(true);
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setErrorMessage('El precio de venta debe ser un número mayor a 0.');
      setErrorVisible(true);
      return;
    }

    setLoading(true);
    try {
      await addArticle(name.trim(), parsedCost, parsedPrice);
      router.back();
    } catch (e) {
      console.error(e);
      setErrorMessage('Ocurrió un error al guardar el artículo.');
      setErrorVisible(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="Nuevo Artículo" />
      </Appbar.Header>

      <View style={styles.container}>
        <TextInput
          label="Nombre del Artículo *"
          value={name}
          onChangeText={setName}
          mode="outlined"
          style={styles.input}
          autoFocus
        />

        <View style={styles.row}>
          <TextInput
            label="Costo (USD) *"
            value={cost}
            onChangeText={setCost}
            keyboardType="numeric"
            mode="outlined"
            style={[styles.input, { flex: 1 }]}
            left={<TextInput.Affix text="$" />}
          />
          <View style={{ width: 16 }} />
          <TextInput
            label="Precio de Venta (USD) *"
            value={price}
            onChangeText={setPrice}
            keyboardType="numeric"
            mode="outlined"
            style={[styles.input, { flex: 1 }]}
            left={<TextInput.Affix text="$" />}
          />
        </View>

        <Button
          mode="contained"
          onPress={handleSave}
          loading={loading}
          disabled={loading}
          style={styles.button}
          contentStyle={{ height: 50 }}
          buttonColor="#1976d2"
        >
          Guardar Artículo
        </Button>
      </View>

      <Snackbar
        visible={errorVisible}
        onDismiss={() => setErrorVisible(false)}
        duration={3000}
      >
        {errorMessage}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, flex: 1 },
  input: { marginBottom: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  button: { marginTop: 16, borderRadius: 8 }
});
