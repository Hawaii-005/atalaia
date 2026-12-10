import React from 'react';
import { StyleSheet, View } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import {
  SettingsScreen,
  HistoryScreen,
  FilesScreen,
  StatsScreen,
} from '../screens';
import { PrinterDetailsScreen } from '../screens/PrinterDetailsScreen';
import { AddEditPrinterScreen } from '../screens/AddEditPrinterScreen';
import { DiscoveryScreen } from '../screens/DiscoveryScreen';
import { ResinScreen } from '../screens/ResinScreen';
import { CameraScreen } from '../screens/CameraScreen';
import WhereIsIpScreen from '../screens/WhereIsIpScreen';
import { InicioScreen } from '../screens/InicioScreen';
import { FilaScreen } from '../screens/FilaScreen';
import { InventarioScreen } from '../screens/InventarioScreen';
import { useConsumoFilamento } from '../hooks/useConsumoFilamento';
import { PrinterTabScreen } from '../screens/PrinterTabScreen';
import { EditarIpScreen } from '../screens/EditarIpScreen';
import { fatiadorDisponivel } from '../utils/fatiador/ponte';
import { FatiadorScreen } from '../screens/fatiador/FatiadorScreen';
import PrinterIcon from '../components/icons/PrinterIcon';
import { RailLateral } from '../components/RailLateral';
import { BibliotecaScreen } from '../screens/BibliotecaScreen';
import { DESTINOS } from './estrutura';
import { tamanho } from '../theme/tokensV6';
import { BarraImpressaoActiva } from '../components/BarraImpressaoActiva';
import { useJanela } from '../theme/layout';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { hexDe } from '../theme/temas';
import { t, useIdioma } from '../i18n';

const Tab = createBottomTabNavigator();
const Gaveta = createDrawerNavigator();
const Root = createStackNavigator();

/**
 * Quatro destinos da Precisão Laranja (fase 1): Agora, Máquinas, Biblioteca
 * e Ajustes. Os nomes de rota internos antigos mantêm-se (ver estrutura.ts)
 * para deep links e partilha continuarem a funcionar.
 *
 * Tudo o que se abre por cima — câmara, histórico, adicionar, descobrir, IP,
 * detalhe antigo — vive num único stack raiz, para não haver o mesmo ecrã
 * registado em vários sítios.
 */
const Abas = () => {
  useIdioma();
  const { tema } = useTheme();
  // Área do gesto: entra no padding e na altura, uma única vez.
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          const destino = DESTINOS.find(d => d.rota === route.name);
          if (route.name === 'Impressora') {
            return (
              <PrinterIcon
                variant={focused ? 'filled' : 'outline'}
                size={size}
                color={color}
              />
            );
          }
          return (
            <Ionicons
              name={
                (focused ? destino?.iconeActivo : destino?.iconeInactivo) as any
              }
              size={size}
              color={color}
            />
          );
        },
        tabBarActiveTintColor: hexDe(tema.paleta.acentoTexto),
        tabBarActiveBackgroundColor: hexDe(tema.paleta.acentoSuave),
        tabBarItemStyle: {
          borderRadius: 18,
          marginHorizontal: 4,
          marginVertical: 6,
          justifyContent: 'center',
        },
        tabBarInactiveTintColor: hexDe(tema.paleta.tintaSoft),
        tabBarLabelStyle: {
          fontSize: 12,
          lineHeight: 16,
          fontWeight: '600',
          letterSpacing: 0.4,
          // O tab bar reserva ~9 dp entre ícone e legenda; sem compensar, o
          // grupo ícone+legenda transborda a pílula e encosta ao fundo.
          marginTop: -5,
          marginBottom: 0,
        },
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          // Material translúcido estilo Apple (sem blur nativo: RN-safe).
          backgroundColor: tema.paleta.barraMaterial,
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: hexDe(tema.paleta.linha),
          // Folga simétrica: o grupo ícone+legenda precisa de ~42 dp; a altura
          // tem de os acomodar e ainda deixar o mesmo ar em cima e em baixo.
          paddingTop: 8,
          paddingBottom: 8 + insets.bottom,
          height: tamanho.barraNav.altura + insets.bottom,
        },
      })}
    >
      <Tab.Screen
        name="Inicio"
        component={InicioScreen}
        options={{ title: t('nav.agora') }}
      />
      <Tab.Screen
        name="Impressora"
        component={PrinterTabScreen}
        options={{ title: t('nav.maquinas') }}
      />
      <Tab.Screen
        name="Biblioteca"
        component={BibliotecaScreen}
        options={{ title: t('nav.biblioteca') }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: t('nav.ajustes') }}
      />
    </Tab.Navigator>
  );
};

/** Tablet: rail à esquerda em vez da barra inferior. */
const ShellLargo = () => {
  const { tema } = useTheme();

  return (
    <Gaveta.Navigator
      drawerContent={props => <RailLateral {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'permanent',
        drawerStyle: {
          width: 88,
          backgroundColor: tema.paleta.barraMaterial,
        },
      }}
    >
      <Gaveta.Screen name="Inicio" component={InicioScreen} />
      <Gaveta.Screen name="Impressora" component={PrinterTabScreen} />
      <Gaveta.Screen name="Biblioteca" component={BibliotecaScreen} />
      <Gaveta.Screen name="Settings" component={SettingsScreen} />
    </Gaveta.Navigator>
  );
};

const Conteudo = () => {
  const { compacta } = useJanela();
  useConsumoFilamento();
  return (
    <View style={{ flex: 1 }}>
      {compacta ? <Abas /> : <ShellLargo />}
      {/* Progresso sempre à vista, seja qual for a aba. */}
      <BarraImpressaoActiva />
    </View>
  );
};

export const AppNavigator = () => (
  <Root.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
    <Root.Screen name="Abas" component={Conteudo} />
    <Root.Screen name="Camera" component={CameraScreen} />
    <Root.Screen name="History" component={HistoryScreen} />
    <Root.Screen name="Files" component={FilesScreen} />
    <Root.Screen name="Stats" component={StatsScreen} />
    <Root.Screen name="PrinterDetails" component={PrinterDetailsScreen} />
    <Root.Screen name="AddEditPrinter" component={AddEditPrinterScreen} />
    <Root.Screen name="Discovery" component={DiscoveryScreen} />
    <Root.Screen name="WhereIsIp" component={WhereIsIpScreen} />
    <Root.Screen name="EditarIp" component={EditarIpScreen} />
    <Root.Screen name="Resina" component={ResinScreen} />
    <Root.Screen name="Fila" component={FilaScreen} />
    <Root.Screen name="Inventario" component={InventarioScreen} />
    {/* Só na edição `completa`: a `lite` não tem o motor nativo. */}
    {fatiadorDisponivel() ? (
      <Root.Screen name="Fatiador" component={FatiadorScreen} />
    ) : null}
  </Root.Navigator>
);
