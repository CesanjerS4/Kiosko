import { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList, Alert } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, FAB, List, Divider, Text, Avatar, IconButton } from 'react-native-paper';
import { getClients, Client } from '../../src/database/queries';
import { useNavigation, router } from 'expo-router';

export default function ClientsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    loadClients();
    const unsubscribe = navigation.addListener('focus', () => {
      loadClients();
    });
    return unsubscribe;
  }, [navigation]);

  const loadClients = async () => {
    setLoading(true);
    try {
      const data = await getClients();
      setClients(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: Client }) => (
    <List.Item
      title={item.name}
      titleStyle={{ fontWeight: 'bold' }}
      description={`Deuda Actual: $${item.balance.toFixed(2)}`}
      left={props => <Avatar.Text {...props} size={40} label={item.name.substring(0, 2).toUpperCase()} />}
      right={props => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="cart-plus" iconColor="#1976d2" onPress={() => router.push({ pathname: '/sale-modal', params: { clientId: item.id, clientName: item.name } })} />
          <IconButton icon="cash-register" iconColor="#2e7d32" onPress={() => router.push({ pathname: '/payment-modal', params: { clientId: item.id, clientName: item.name, balance: item.balance } })} />
        </View>
      )}
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: '#f4f6f8' }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content title="Clientes y Deudas" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
        </View>
      ) : clients.length === 0 ? (
        <View style={styles.center}>
          <List.Icon icon="account-group" color="#9e9e9e" />
          <Text variant="titleMedium" style={{ color: '#9e9e9e', marginTop: 16 }}>No hay clientes registrados.</Text>
        </View>
      ) : (
        <FlatList
          data={clients}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={{ paddingBottom: 100 }}
        />
      )}

      <FAB
        icon="account-plus"
        style={[styles.fab, { backgroundColor: '#ff9800' }]}
        color="#ffffff"
        onPress={() => router.push('/client-modal')}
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
