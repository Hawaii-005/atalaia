import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usePrinterConnections } from '../contexts/PrinterConnectionsContext';
import {
  useSelectedPrinter,
  secoesDaMaquina,
  Secao,
} from '../contexts/SelectedPrinterContext';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { EstadoVazio } from '../ui/EstadoVazio';
import { hexDe } from '../theme/temas';
import {
  espaco,
  raio as raioToken,
  texto as textoToken,
} from '../theme/tokensV6';
import { t, useIdioma } from '../i18n';
import { EstadoSection } from '../sections/EstadoSection';
import { PainelSection } from '../sections/PainelSection';
import { FilamentosScreen } from '../screens/FilamentosScreen';
import { FilesScreen } from '../screens/FilesScreen';
import { ConsolaModal } from '../components/ConsolaModal';
import { Segmentado } from '../components/estrutura';

const ETIQUETAS: Record<Secao, string> = {
  painel: 'secao.painel',
  estado: 'secao.estado',
  ficheiros: 'secao.ficheiros',
  filamentos: 'secao.filamentos',
};

/**
 * Folha da máquina (Precisão Laranja): Painel é a vista de operar; Câmara e
 * Consola são acções da folha, não secções persistentes. Estado e Filamentos
 * ficam como vistas de apoio. Ficheiros saiu daqui — a casa é a Biblioteca;
 * a vista embutida só aparece como aterragem de um G-code partilhado.
 */

/**
 * Máquinas: seletor de máquina + folha da máquina seleccionada. As vistas
 * são componentes, não stacks — trocar de vista não empilha ecrãs nem
 * perde o estado.
 */
export const PrinterTabScreen = ({ navigation }: any) => {
  useIdioma();
  const { tema } = useTheme();
  const paleta = tema.paleta;
  const { printers, removePrinter } = usePrinterConnections();
  const {
    maquina,
    secao,
    mudarMaquina,
    mudarSecao,
    partilhado,
    definirPartilhado,
  } = useSelectedPrinter();

  const [consolaAberta, setConsolaAberta] = useState(false);
  const secoes = secoesDaMaquina(maquina).filter(
    s => s !== 'ficheiros' || partilhado !== null
  );

  const corpo = () => {
    if (!maquina) {
      return (
        <EstadoVazio
          pose="ocioso"
          titulo={t('vazio.semImpressoras.titulo')}
          descricao={t('vazio.semImpressoras.descricao')}
          acaoPrimaria={{
            rotulo: t('home.adicionarImpressora'),
            aoTocar: () => navigation.navigate('AddEditPrinter'),
          }}
          acaoSecundaria={{
            rotulo: t('vazio.analisarRede'),
            aoTocar: () => navigation.navigate('Discovery'),
          }}
        />
      );
    }

    switch (secao) {
      case 'ficheiros':
        return (
          <FilesScreen
            printerId={maquina.id}
            embutido
            navigation={navigation}
            partilhado={partilhado}
            onPartilhadoUsado={() => definirPartilhado(null)}
          />
        );
      case 'filamentos':
        return <FilamentosScreen printerId={maquina.id} embutido />;
      case 'estado':
        return (
          <EstadoSection
            printer={maquina}
            onAbrirCamara={() =>
              navigation.navigate('Camera', { printerId: maquina.id })
            }
          />
        );
      default:
        return (
          <PainelSection
            printer={maquina}
            onAbrirCamara={() =>
              navigation.navigate('Camera', { printerId: maquina.id })
            }
          />
        );
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: hexDe(paleta.fundo) }}
      edges={['top']}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingTop: 8,
          gap: 8,
        }}
      >
        <Text
          style={{
            flex: 1,
            fontSize: textoToken.tituloEcra.fontSize,
            lineHeight: textoToken.tituloEcra.lineHeight,
            fontWeight: '700',
            color: hexDe(paleta.tinta),
          }}
        >
          {t('nav.maquinas')}
        </Text>
        {maquina ? (
          <>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('EditarIp', { printerId: maquina.id })
              }
              accessibilityRole="button"
              accessibilityLabel={t('editarIp.titulo')}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: hexDe(paleta.cartao),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons
                name="pencil"
                size={16}
                color={hexDe(paleta.tintaSoft)}
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('AddEditPrinter')}
              accessibilityRole="button"
              accessibilityLabel={t('home.adicionarImpressora')}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: hexDe(paleta.acento),
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          </>
        ) : null}
      </View>

      <ScrollView
        horizontal
        style={{ flexGrow: 0 }}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: espaco.lg,
          paddingVertical: espaco.md,
          gap: espaco.sm,
        }}
      >
        {printers.map(p => {
          const activa = p.id === maquina?.id;
          const ponto =
            p.connectionStatus === 'connected'
              ? hexDe(paleta.ok)
              : hexDe(paleta.perigo);
          return (
            <TouchableOpacity
              key={p.id}
              onPress={() => mudarMaquina(p.id)}
              onLongPress={() =>
                Alert.alert(p.printerName, `${p.ipAddress}`, [
                  { text: t('comum.cancelar'), style: 'cancel' },
                  {
                    text: t('comum.eliminar'),
                    style: 'destructive',
                    onPress: () => removePrinter(p.id),
                  },
                ])
              }
              accessibilityRole="button"
              accessibilityState={{ selected: activa }}
              style={{
                minHeight: 48,
                paddingHorizontal: espaco.lg,
                borderRadius: raioToken.chip,
                flexDirection: 'row',
                alignItems: 'center',
                gap: espaco.sm,
                backgroundColor: activa
                  ? hexDe(paleta.acentoSuave)
                  : hexDe(paleta.cartao),
                borderWidth: activa ? 1.5 : 0,
                borderColor: hexDe(paleta.acento),
              }}
            >
              <View
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 5,
                  backgroundColor: ponto,
                }}
              />
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '700',
                  color: hexDe(paleta.tinta),
                }}
              >
                {p.printerName}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {maquina ? (
        <Segmentado
          rotuloAcessibilidade={t('folha.titulo')}
          activo={
            secao === 'estado' ||
            secao === 'filamentos' ||
            secao === 'ficheiros'
              ? secao
              : 'painel'
          }
          aoMudar={(vista: string) => {
            if (vista === 'camara') {
              navigation.navigate('Camera', { printerId: maquina.id });
            } else if (vista === 'consola') {
              setConsolaAberta(true);
            } else {
              mudarSecao(vista as Secao);
            }
          }}
          segmentos={[
            {
              valor: 'painel',
              rotulo: t('folha.painel'),
              icone: 'speedometer-outline' as const,
            },
            {
              valor: 'camara',
              rotulo: t('comum.camara'),
              icone: 'videocam-outline' as const,
            },
            ...(maquina.firmware === 'moonraker'
              ? [
                  {
                    valor: 'consola',
                    rotulo: t('folha.consola'),
                    icone: 'terminal-outline' as const,
                  },
                ]
              : []),
            ...secoes
              .filter(s => s !== 'painel')
              .map(s => ({
                valor: s,
                rotulo: t(ETIQUETAS[s] as any),
                icone: (s === 'filamentos'
                  ? 'disc-outline'
                  : s === 'ficheiros'
                    ? 'folder-outline'
                    : 'pulse-outline') as keyof typeof Ionicons.glyphMap,
              })),
          ]}
        />
      ) : null}

      <View style={{ flex: 1, marginTop: maquina ? espaco.md : 0 }}>
        {corpo()}
      </View>
      <ConsolaModal
        visivel={consolaAberta}
        printer={maquina}
        onFechar={() => setConsolaAberta(false)}
      />
    </SafeAreaView>
  );
};
