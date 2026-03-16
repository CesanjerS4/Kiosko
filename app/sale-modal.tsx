import { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity } from 'react-native';
import { Appbar, useTheme, Snackbar, Text, Divider, ActivityIndicator } from 'react-native-paper';
import { router, useLocalSearchParams } from 'expo-router';
import { addSale, getArticles, Article } from '../src/database/queries';

export default function SaleModalScreen() {
  const theme = useTheme();
  const params = useLocalSearchParams();
  const clientId = Number(params.clientId);
  const clientName = params.clientName as string;

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const data = await getArticles();
      setArticles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSell = async (article: Article) => {
    setSaving(true);
    try {
      await addSale(article.id, clientId, article.price.toString());
      router.back();
    } catch (e) {
      console.error(e);
      setErrorVisible(true);
      setSaving(false);
    }
  };

  const renderItem = ({ item }: { item: Article }) => (
    <TouchableOpacity style={styles.itemRow} onPress={() => handleSell(item)} disabled={saving}>
      <View style={{ flex: 1 }}>
        <Text variant="titleMedium">{item.name}</Text>
        <Text variant="bodyMedium" style={{ color: '#757575' }}>Costo: ${item.cost.toFixed(2)}</Text>
      </View>
      <Text variant="titleLarge" style={{ color: '#1976d2', fontWeight: 'bold' }}>
        ${item.price.toFixed(2)}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Appbar.Header elevated>
        <Appbar.BackAction onPress={() => router.back()} disabled={saving} />
        <Appbar.Content title={`Vender a ${clientName}`} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" /></View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={{ padding: 16 }}
          ListHeaderComponent={() => (
            <Text variant="labelLarge" style={{ marginBottom: 16, color: '#1976d2' }}>
              Selecciona el artículo a vender a crédito:
            </Text>
          )}
        />
      )}

      <Snackbar visible={errorVisible} onDismiss={() => setErrorVisible(false)} duration={3000}>
        Error procesando la venta.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
});
