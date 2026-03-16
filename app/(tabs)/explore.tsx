import { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, FAB, List, Divider, Text } from 'react-native-paper';
import { getArticles, Article } from '../../src/database/queries';
import { useNavigation, router } from 'expo-router';

export default function InventoryScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);

  useEffect(() => {
    loadArticles();
    const unsubscribe = navigation.addListener('focus', () => {
      loadArticles();
    });
    return unsubscribe;
  }, [navigation]);

  const loadArticles = async () => {
    setLoading(true);
    try {
      const data = await getArticles();
      setArticles(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Article }) => (
    <List.Item
      title={item.name}
      titleStyle={{ fontWeight: 'bold' }}
      description={`Costo: $${item.cost.toFixed(2)}  |  Precio: $${item.price.toFixed(2)}`}
      left={props => <List.Icon {...props} icon="package-variant" color="#424242" />}
      right={props => (
        <View style={{ justifyContent: 'center', alignItems: 'flex-end', paddingRight: 8 }}>
          <Text variant="labelSmall" style={{ color: '#2e7d32', fontWeight: 'bold' }}>Margen</Text>
          <Text variant="titleMedium" style={{ color: '#2e7d32' }}>${(item.price - item.cost).toFixed(2)}</Text>
        </View>
      )}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: '#f4f6f8' }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content title="Inventario" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : articles.length === 0 ? (
        <View style={styles.center}>
          <List.Icon icon="package-variant-closed" color="#9e9e9e" />
          <Text variant="titleMedium" style={{ color: '#9e9e9e', marginTop: 16 }}>No hay artículos en el inventario.</Text>
        </View>
      ) : (
        <FlatList
          data={articles}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <FAB
        icon="plus"
        style={[styles.fab, { backgroundColor: '#1976d2' }]}
        color="#ffffff"
        onPress={() => router.push('/article-modal')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
});
