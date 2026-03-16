import { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, Alert, ScrollView } from 'react-native';
import { Appbar, useTheme, ActivityIndicator, List, IconButton, Divider, Text, Surface, Button } from 'react-native-paper';
import { router } from 'expo-router';
import { getClients, Client, getArticles, Article, deleteArticle, deleteClient, clearClientAccount, clearAllTransactions } from '../src/database/queries';

export default function AdminScreen() {
  const theme = useTheme();
  const [loading, setLoading] = useState(true);
  const [articles, setArticles] = useState<Article[]>([]);
  const [clients, setClients] = useState<Client[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const dbArticles = await getArticles();
      const dbClients = await getClients();
      setArticles(dbArticles);
      setClients(dbClients);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteArticle = (article: Article) => {
    Alert.alert(
      "Eliminar Artículo",
      `¿Estás seguro de que deseas eliminar permanentemente '${article.name}'? Esto también eliminará las ventas en el historial de este artículo.`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sí, eliminar", 
          style: "destructive",
          onPress: async () => {
            await deleteArticle(article.id);
            loadData();
          }
        }
      ]
    );
  };

  const handleDeleteClient = (client: Client) => {
    Alert.alert(
      "Eliminar Cliente",
      `¿Estás seguro de que deseas eliminar a '${client.name}'? Esto eliminará todo su historial, su deuda actual y borrará todas sus transacciones.`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sí, eliminar", 
          style: "destructive",
          onPress: async () => {
            await deleteClient(client.id);
            loadData();
          }
        }
      ]
    );
  };

  const handleClearAccount = (client: Client) => {
    Alert.alert(
      "Limpiar Cuenta",
      `¿Estás seguro de que deseas eliminar el historial de transacciones de '${client.name}' y llevar su deuda a CERO?`,
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Sí, limpiar", 
          style: "destructive",
          onPress: async () => {
            await clearClientAccount(client.id);
            loadData();
            Alert.alert("Éxito", "La cuenta ha sido restablecida a \$0.00.");
          }
        }
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      "Peligro: Borrado Masivo",
      "Esto eliminará TODAS las transacciones, ventas y gastos del sistema, y volverá los saldos de todos los clientes a CERO. Los Clientes y el Inventario NO se borrarán. ¿Proceder?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "VACIAR LIBRO DIARIO", 
          style: "destructive",
          onPress: async () => {
            await clearAllTransactions();
            loadData();
            Alert.alert("Éxito", "Historial financiero restablecido a CERO globalmente.");
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: theme.colors.background }]}>
         <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f4f6f8' }}>
      <Appbar.Header elevated style={{ backgroundColor: '#212121' }}>
        <Appbar.BackAction color="#fff" onPress={() => router.back()} />
        <Appbar.Content title="Panel de Administrador" titleStyle={{ color: '#fff' }} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Limpieza Global</Text>
          <Text variant="bodyMedium" style={{ marginBottom: 16 }}>Si deseas comenzar el mes desde CERO, puedes pulsar el siguiente botón para eliminar todas las transacciones generadas en la app y perdonar la deuda a todos los clientes a la vez.</Text>
          <Button icon="alert" mode="contained" buttonColor="#d32f2f" onPress={handleClearAll}>
            VACIAR LIBRO O CUENTAS GLOBALES
          </Button>
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Gestionar Artículos</Text>
          {articles.length === 0 ? <Text style={{ color: '#757575', padding: 16 }}>No hay artículos registrados.</Text> : null}
          {articles.map(article => (
            <View key={article.id}>
              <List.Item
                title={article.name}
                description={`Costo: $${article.cost} - Precio: $${article.price}`}
                right={props => (
                  <IconButton icon="delete" iconColor="#d32f2f" onPress={() => handleDeleteArticle(article)} />
                )}
              />
              <Divider/>
            </View>
          ))}
        </Surface>

        <Surface style={styles.section} elevation={1}>
          <Text variant="titleMedium" style={styles.sectionTitle}>Gestionar Clientes y Cuentas</Text>
          {clients.length === 0 ? <Text style={{ color: '#757575', padding: 16 }}>No hay clientes registrados.</Text> : null}
          {clients.map(client => (
            <View key={client.id}>
              <List.Item
                title={client.name}
                description={`Deuda: $${client.balance.toFixed(2)}`}
                right={props => (
                  <View style={{ flexDirection: 'row' }}>
                    <IconButton icon="history" iconColor="#1976d2" size={20} onPress={() => handleClearAccount(client)} />
                    <IconButton icon="account-off" iconColor="#d32f2f" size={20} onPress={() => handleDeleteClient(client)} />
                  </View>
                )}
              />
              <Divider/>
            </View>
          ))}
          <Text variant="labelSmall" style={{ color: '#757575', padding: 8, textAlign: 'center' }}>
             (Reloj = Limpiar la deuda a $0.00 del cliente | Basura = Borrar cliente por completo)
          </Text>
        </Surface>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll: { padding: 16 },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  sectionTitle: { fontWeight: 'bold', marginBottom: 12, color: '#212121' }
});
