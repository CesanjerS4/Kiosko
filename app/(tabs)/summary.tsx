import { useEffect, useState } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Appbar, Card, Text, useTheme, ActivityIndicator, Surface } from 'react-native-paper';
import { getDashboardStats } from '../../src/database/queries';
import { useNavigation } from 'expo-router';

export default function SummaryScreen() {
  const theme = useTheme();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ incomes: 0, expenses: 0, sales: 0, profit: 0, balanceMes: 0 });

  useEffect(() => {
    loadStats();
    const unsubscribe = navigation.addListener('focus', () => {
      loadStats();
    });
    return unsubscribe;
  }, [navigation]);

  const loadStats = async () => {
    setLoading(true);
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: '#f4f6f8' }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content title="Resumen" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text variant="titleLarge" style={styles.sectionTitle}>Métricas del Mes</Text>
        
        <Surface style={[styles.profitCard, { backgroundColor: '#2e7d32' }]} elevation={4}>
          <Text style={styles.profitLabel}>Ganancia Neta (Ventas - Costos)</Text>
          <Text style={styles.profitValue}>${stats.profit.toFixed(2)}</Text>
        </Surface>

        <View style={styles.row}>
          <Card style={[styles.halfCard, { backgroundColor: '#e8f5e9' }]}>
            <Card.Content>
              <Text variant="labelMedium" style={{color: '#2e7d32', fontWeight: 'bold'}}>INGRESOS</Text>
              <Text variant="headlineSmall" style={{color: '#2e7d32', marginTop: 4}}>${stats.incomes.toFixed(2)}</Text>
            </Card.Content>
          </Card>
          <Card style={[styles.halfCard, { backgroundColor: '#ffebee' }]}>
            <Card.Content>
              <Text variant="labelMedium" style={{color: '#c62828', fontWeight: 'bold'}}>GASTOS</Text>
              <Text variant="headlineSmall" style={{color: '#c62828', marginTop: 4}}>${stats.expenses.toFixed(2)}</Text>
            </Card.Content>
          </Card>
        </View>

        <Surface style={styles.infoCard} elevation={2}>
            <Text variant="titleMedium" style={{fontWeight: 'bold', marginBottom: 8}}>Balance Total en Caja</Text>
            <Text variant="bodyMedium" style={{color: '#555', marginBottom: 12}}>Corresponde al dinero neto producto de Ingresos y ventas, descontando Gastos y pagos de deudas de transacciones.</Text>
            <Text variant="displaySmall" style={{color: stats.balanceMes >= 0 ? '#1976d2' : '#d32f2f', fontWeight: 'bold'}}>
                ${stats.balanceMes.toFixed(2)}
            </Text>
        </Surface>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 16 },
  sectionTitle: { marginBottom: 12, fontWeight: 'bold', color: '#333' },
  profitCard: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#2e7d32',
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  profitLabel: { color: '#c8e6c9', fontSize: 14, fontWeight: '600', textTransform: 'uppercase', marginBottom: 8 },
  profitValue: { color: '#fff', fontSize: 40, fontWeight: '900' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, gap: 12 },
  halfCard: { flex: 1, borderRadius: 12 },
  infoCard: { padding: 20, borderRadius: 16, backgroundColor: '#fff' }
});
