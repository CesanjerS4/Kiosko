import { StyleSheet, View, ScrollView, Image } from 'react-native';
import { Appbar, Text, Button, useTheme, Surface, Divider } from 'react-native-paper';
import { router } from 'expo-router';

export default function DashboardScreen() {
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: '#f4f6f8' }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.primary }}>
        <Appbar.Content title="Mi Kiosko" titleStyle={{ color: '#fff', fontWeight: 'bold' }} />
        <Appbar.Action icon="cog" color="#fff" onPress={() => router.push('/admin')} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>
        
        {/* Lógo central e Imagen descriptiva */}
        <Surface style={styles.logoContainer} elevation={4}>
           {/* Intentamos cargar la imagen generada, si falla React Native la ignora sin crashear la app */}
           <Image
             source={require('../../assets/images/kiosko_logo.png')}
             style={styles.logo}
             resizeMode="contain"
           />
           <Text variant="titleLarge" style={{ fontWeight: 'bold', color: theme.colors.primary, marginTop: 12 }}>¡Bienvenido a Kiosko!</Text>
           <Text variant="bodyMedium" style={{ color: '#757575', textAlign: 'center', marginTop: 4 }}>Organiza tus artículos y gestiona tus clientes fácilmente.</Text>
        </Surface>

        <Divider style={styles.divider} />

        <Text variant="titleMedium" style={styles.sectionTitle}>Acciones Principales</Text>

        <Button 
          icon="cart-arrow-up" 
          mode="contained" 
          onPress={() => router.push('/new-sale-modal')}
          style={styles.actionBtn}
          contentStyle={{ height: 60 }}
          labelStyle={{ fontSize: 18 }}
          buttonColor="#1976d2"
        >
          NUEVA VENTA POS
        </Button>
        
        <View style={styles.row}>
          <Button 
            icon="plus-circle" 
            mode="contained-tonal" 
            onPress={() => router.push({ pathname: '/modal', params: { type: 'income' } })}
            style={styles.halfBtn}
            buttonColor="#c8e6c9"
            textColor="#2e7d32"
          >
            Ingreso Rápido
          </Button>
          <Button 
            icon="minus-circle" 
            mode="contained-tonal" 
            onPress={() => router.push({ pathname: '/modal', params: { type: 'expense' } })}
            style={styles.halfBtn}
            buttonColor="#ffcdd2"
            textColor="#c62828"
          >
            Gasto Rápido
          </Button>
        </View>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: 16 },
  sectionTitle: { marginBottom: 12, fontWeight: 'bold', color: '#333' },
  logoContainer: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    marginTop: 8,
    marginBottom: 8,
  },
  logo: {
    width: 150,
    height: 150,
    borderRadius: 24,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16, gap: 12 },
  divider: { marginVertical: 24, height: 1, backgroundColor: '#e0e0e0' },
  actionBtn: { borderRadius: 12, marginBottom: 12, elevation: 4 },
  halfBtn: { flex: 1, borderRadius: 12, paddingVertical: 8, elevation: 2 }
});
