import { useEffect, useState } from 'react';
import { StyleSheet, View, FlatList } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, List, Divider, Text } from 'react-native-paper';
import { getTransactions, Transaction } from '../../src/database/queries';
import { useNavigation } from 'expo-router';

export default function TransactionsScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', () => loadData());
    return unsubscribe;
  }, [navigation]);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getTransactions();
      setTransactions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const getTypeDesc = (type: string) => {
    switch (type) {
      case 'income': return { name: 'Ingreso', icon: 'arrow-down-circle', color: '#2e7d32' };
      case 'expense': return { name: 'Gasto', icon: 'arrow-up-circle', color: '#c62828' };
      case 'sale': return { name: 'Venta a Crédito', icon: 'cart-check', color: '#1976d2' };
      case 'payment': return { name: 'Abono Recibido', icon: 'cash-multiple', color: '#ff9800' };
      default: return { name: 'Otro', icon: 'help-circle', color: '#757575' };
    }
  };

  const renderItem = ({ item }: { item: Transaction }) => {
    const info = getTypeDesc(item.type);
    const dateStr = new Date(item.date).toLocaleString('es-ES', {
      day: '2-digit', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    });
    return (
      <List.Item
        title={info.name}
        titleStyle={{ fontWeight: 'bold' }}
        description={`${item.description ? item.description + '\n' : ''}${dateStr}`}
        descriptionNumberOfLines={2}
        left={props => <List.Icon {...props} icon={info.icon} color={info.color} />}
        right={props => (
          <View style={{ justifyContent: 'center' }}>
            <Text variant="titleMedium" style={{ color: info.color, fontWeight: 'bold' }}>
              ${item.amount.toFixed(2)}
            </Text>
          </View>
        )}
      />
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: '#f4f6f8' }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content title="Libro Diario" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" /></View>
      ) : transactions.length === 0 ? (
        <View style={styles.center}>
          <List.Icon icon="book-open-blank-variant" color="#9e9e9e" />
          <Text variant="titleMedium" style={{ color: '#9e9e9e', marginTop: 16 }}>No hay transacciones.</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          ItemSeparatorComponent={() => <Divider />}
          contentContainerStyle={{ paddingBottom: 24 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
