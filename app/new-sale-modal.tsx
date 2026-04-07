import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, Platform } from 'react-native';
import {
  Appbar, useTheme, Snackbar, Text, Divider, ActivityIndicator,
  Searchbar, Button, Surface, Avatar, IconButton,
} from 'react-native-paper';
import { router, useNavigation } from 'expo-router';
import { getClients, Client, getArticles, Article, addBatchSale, CartItem } from '../src/database/queries';

export default function NewSaleModalScreen() {
  const theme = useTheme();
  const navigation = useNavigation();

  const [step, setStep] = useState<1 | 2>(1); // 1: Select client, 2: POS Cart

  // Step 1: Client selection
  const [clients, setClients] = useState<Client[]>([]);
  const [filteredClients, setFilteredClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  // Step 2: Articles & Cart
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [articleQuery, setArticleQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorVisible, setErrorVisible] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const dbClients = await getClients();
      const dbArticles = await getArticles();
      setClients(dbClients);
      setFilteredClients(dbClients);
      setArticles(dbArticles);
      setFilteredArticles(dbArticles);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  // Recarga datos cuando la pantalla obtiene foco (también dispara en el primer montaje)
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      setStep(1);
      setSelectedClient(null);
      setCart([]);
      setSearchQuery('');
      setArticleQuery('');
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const onChangeSearch = (query: string) => {
    setSearchQuery(query);
    setFilteredClients(
      query ? clients.filter(c => c.name.toLowerCase().includes(query.toLowerCase())) : clients
    );
  };

  const onChangeArticleSearch = (query: string) => {
    setArticleQuery(query);
    setFilteredArticles(
      query ? articles.filter(a => a.name.toLowerCase().includes(query.toLowerCase())) : articles
    );
  };

  const handleSelectClient = (client: Client) => {
    setSelectedClient(client);
    setStep(2);
  };

  const updateQuantity = (article: Article, delta: number) => {
    setCart(prev => {
      const existing = prev.find(item => item.article.id === article.id);
      if (existing) {
        return prev
          .map(item =>
            item.article.id === article.id
              ? { ...item, quantity: Math.max(0, item.quantity + delta) }
              : item
          )
          .filter(item => item.quantity > 0);
      } else if (delta > 0) {
        return [...prev, { article, quantity: delta }];
      }
      return prev;
    });
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.article.price * item.quantity, 0);
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleConfirmSale = async () => {
    if (!selectedClient || cart.length === 0) return;
    setSaving(true);
    try {
      await addBatchSale(selectedClient.id, cart);
      router.back();
    } catch (e) {
      console.error(e);
      setErrorVisible(true);
      setSaving(false);
    }
  };

  const renderClientItem = ({ item }: { item: Client }) => (
    <TouchableOpacity style={styles.itemRow} onPress={() => handleSelectClient(item)}>
      <Avatar.Text size={40} label={item.name.substring(0, 2).toUpperCase()} style={{ marginRight: 16 }} />
      <View style={{ flex: 1 }}>
        <Text variant="titleMedium">{item.name}</Text>
        <Text variant="bodyMedium" style={{ color: '#757575' }}>
          Deuda Actual: ${item.balance.toFixed(2)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderArticleItem = ({ item }: { item: Article }) => {
    const qty = cart.find(c => c.article.id === item.id)?.quantity || 0;
    const isAdded = qty > 0;

    return (
      <View style={[styles.articleRow, isAdded && styles.articleRowActive]}>
        <View style={{ flex: 1 }}>
          <Text
            variant="titleMedium"
            style={{ fontWeight: isAdded ? 'bold' : 'normal', color: isAdded ? theme.colors.primary : '#000' }}
          >
            {item.name}
          </Text>
          <Text variant="bodyMedium" style={{ color: '#757575' }}>
            Precio Ud: ${item.price.toFixed(2)}
          </Text>
        </View>

        {isAdded ? (
          <View style={styles.quantityControl}>
            <IconButton
              icon="minus" size={20} iconColor="#c62828"
              containerColor="#ffebee" mode="contained"
              onPress={() => updateQuantity(item, -1)} disabled={saving}
            />
            <View style={{ alignItems: 'center', minWidth: 40 }}>
              <Text variant="titleLarge" style={{ fontWeight: 'bold' }}>{qty}</Text>
              <Text variant="labelSmall" style={{ color: '#2e7d32', fontWeight: 'bold' }}>
                ${(item.price * qty).toFixed(2)}
              </Text>
            </View>
            <IconButton
              icon="plus" size={20} iconColor="#1976d2"
              containerColor="#e3f2fd" mode="contained"
              onPress={() => updateQuantity(item, 1)} disabled={saving}
            />
          </View>
        ) : (
          <Button
            mode="contained-tonal"
            onPress={() => updateQuantity(item, 1)}
            disabled={saving}
            buttonColor="#f5f5f5"
            textColor={theme.colors.primary}
            style={{ borderRadius: 8 }}
          >
            Agregar
          </Button>
        )}
      </View>
    );
  };

  const dateString = new Date().toLocaleDateString('es-ES', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  return (
    <View style={{ flex: 1, backgroundColor: '#f4f6f8' }}>
      <Appbar.Header elevated style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.BackAction
          color="#fff"
          onPress={() => {
            if (step === 2) { setStep(1); setCart([]); }
            else router.back();
          }}
          disabled={saving}
        />
        <Appbar.Content
          title={step === 1 ? 'Seleccionar Cliente' : 'Nueva Venta POS'}
          titleStyle={{ color: '#fff' }}
        />
      </Appbar.Header>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" /></View>
      ) : step === 1 ? (
        <View style={{ flex: 1, padding: 16 }}>
          <Searchbar
            placeholder="Buscar por nombre..."
            onChangeText={onChangeSearch}
            value={searchQuery}
            style={{ marginBottom: 16, backgroundColor: '#fff' }}
          />
          {clients.length === 0 ? (
            <View style={styles.center}>
              <Text variant="titleMedium" style={{ color: '#9e9e9e', textAlign: 'center', marginTop: 24 }}>
                No hay clientes registrados.{'\n'}Ve a "Clientes" para agregar uno.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredClients}
              keyExtractor={item => item.id.toString()}
              renderItem={renderClientItem}
              ItemSeparatorComponent={() => <Divider />}
              ListEmptyComponent={() => (
                <Text style={{ textAlign: 'center', marginTop: 24, color: '#757575' }}>
                  No se encontraron clientes con ese nombre.
                </Text>
              )}
            />
          )}
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Cabecera Info */}
          <Surface style={styles.headerInfo} elevation={1}>
            <View style={styles.headerRow}>
              <Text variant="labelMedium" style={{ color: '#757575' }}>Cliente de Turno:</Text>
              <Text variant="titleMedium" style={{ fontWeight: 'bold', color: theme.colors.primary }}>
                {selectedClient?.name}
              </Text>
            </View>
            <View style={styles.headerRow}>
              <Text variant="labelSmall" style={{ color: '#9e9e9e' }}>Fecha: {dateString}</Text>
            </View>
          </Surface>

          {/* Buscador de artículos */}
          <View style={{ paddingHorizontal: 16, paddingTop: 16 }}>
            <Searchbar
              placeholder="Buscar artículo para agregar..."
              onChangeText={onChangeArticleSearch}
              value={articleQuery}
              style={{ marginBottom: 8, backgroundColor: '#fff' }}
            />
          </View>

          {articles.length === 0 ? (
            <View style={styles.center}>
              <Text variant="titleMedium" style={{ color: '#9e9e9e', textAlign: 'center' }}>
                No hay artículos en el inventario.{'\n'}Ve a "Inventario" para agregar artículos.
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredArticles}
              keyExtractor={item => item.id.toString()}
              renderItem={renderArticleItem}
              ItemSeparatorComponent={() => <Divider />}
              ListEmptyComponent={() => (
                <Text style={{ textAlign: 'center', marginTop: 24, color: '#757575' }}>
                  No se encontraron artículos.
                </Text>
              )}
              contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
            />
          )}

          {/* Footer Flotante del Carrito */}
          <Surface style={styles.cartFooter} elevation={5}>
            <View style={{ flex: 1 }}>
              <Text variant="labelMedium" style={{ color: '#757575' }}>
                Total: {totalItems} artículo{totalItems !== 1 ? 's' : ''}
              </Text>
              <Text variant="headlineSmall" style={{ color: '#2e7d32', fontWeight: 'bold' }}>
                ${totalAmount.toFixed(2)}
              </Text>
            </View>
            <Button
              mode="contained"
              icon="check-all"
              buttonColor="#ff9800"
              contentStyle={{ height: 50, paddingHorizontal: 8 }}
              style={{ borderRadius: 8 }}
              disabled={cart.length === 0 || saving}
              loading={saving}
              onPress={handleConfirmSale}
            >
              COBRAR
            </Button>
          </Surface>
        </View>
      )}

      <Snackbar visible={errorVisible} onDismiss={() => setErrorVisible(false)} duration={3000}>
        Error procesando la venta. Intenta de nuevo.
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  itemRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 16 },
  headerInfo: {
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  articleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  articleRowActive: { backgroundColor: '#f1f8e9' },
  quantityControl: { flexDirection: 'row', alignItems: 'center' },
  cartFooter: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: Platform.OS === 'ios' ? 24 : 16,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
});
