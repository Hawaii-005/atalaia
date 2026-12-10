import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Alert,
  Animated,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePrinterConnections } from '../contexts/PrinterConnectionsContext';
import { useSelectedPrinter } from '../contexts/SelectedPrinterContext';
import { useTheme } from '../contexts/ThemeContext';
import { hexDe } from '../theme/temas';
import {
  duracaoMovimento,
  fonteNumeros,
  movimento,
  raio,
  sombraCartao,
  tamanho,
  temas,
} from '../theme/tokensV6';
import { useJanela } from '../theme/layout';
import {
  accaoMiniPlayer,
  impressaoActiva,
  podeParar,
} from '../utils/barraImpressao';
import {
  formatarPercentagem,
  formatarRestante,
} from '../utils/inicio/formatadores';
import {
  pausePrintCommand,
  resumePrintCommand,
  stopPrintCommand,
} from '../utils/commands';
import { urlMiniatura } from '../utils/miniatura';
import { navegacaoRef } from '../navigation/navegacaoRef';
import { t, useIdioma } from '../i18n';

/**
 * Mini-player da impressão activa (Precisão Laranja, fase 1): evolução da
 * barra persistente. Fechado mostra estado, temperaturas e %; tocar
 * expande para progresso, camada, tempo restante, miniatura e controlos
 * (pausar/retomar; parar afastado, com confirmação destrutiva). Tocar no
 * nome abre Máquinas na máquina certa. Sem trabalho a correr, não existe.
 */
export const BarraImpressaoActiva = () => {
  useIdioma();
  const { tema } = useTheme();
  const paleta = tema.paleta;
  const { printers, request } = usePrinterConnections();
  const { mudarMaquina } = useSelectedPrinter();
  const { compacta } = useJanela();
  const insets = useSafeAreaInsets();
  const [expandido, setExpandido] = useState(false);
  const [movimentoReduzido, setMovimentoReduzido] = useState(false);
  const opacidadeExpandido = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then(setMovimentoReduzido)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      setMovimentoReduzido
    );
    return () => sub?.remove();
  }, []);

  useEffect(() => {
    Animated.timing(opacidadeExpandido, {
      toValue: expandido ? 1 : 0,
      duration: duracaoMovimento(movimento.miniPlayer, movimentoReduzido),
      useNativeDriver: true,
    }).start();
  }, [expandido, movimentoReduzido, opacidadeExpandido]);
  const [miniaturaFalhou, setMiniaturaFalhou] = useState(false);

  const activa = impressaoActiva(printers);
  if (!activa) return null;

  const {
    printer,
    estado,
    progresso,
    restanteSeg,
    bico,
    mesa,
    ficheiro,
    camadaActual,
    camadaTotal,
  } = activa;
  const falta = formatarRestante(restanteSeg);
  const corEstado =
    estado === 'imprimindo' ? hexDe(paleta.ok) : hexDe(paleta.aviso);
  const accao = accaoMiniPlayer(estado);
  const miniatura =
    ficheiro && printer.kind !== 'resin' && !miniaturaFalhou
      ? urlMiniatura(
          printer.ipAddress,
          ficheiro,
          printer.firmware === 'moonraker'
        )
      : null;

  const abrirMaquina = () => {
    mudarMaquina(printer.id);
    if (navegacaoRef.isReady()) {
      navegacaoRef.navigate('Abas', { screen: 'Impressora' });
    }
  };

  const enviar = async (tipo: 'pausar' | 'retomar' | 'parar') => {
    try {
      await request(
        printer.id,
        tipo === 'parar'
          ? stopPrintCommand({ id: `mini-parar-${Date.now()}` })
          : tipo === 'retomar'
            ? resumePrintCommand({ id: `mini-retomar-${Date.now()}` })
            : pausePrintCommand({ id: `mini-pausar-${Date.now()}` })
      );
    } catch (erro) {
      Alert.alert(
        t('comum.erro'),
        erro instanceof Error ? erro.message : String(erro)
      );
    }
  };

  const confirmarParar = () =>
    Alert.alert(t('comum.cancelarImpressao'), t('comum.interrompeImpressao'), [
      { text: t('comum.continuarImpressao'), style: 'cancel' },
      {
        text: t('comum.cancelarImpressao'),
        style: 'destructive',
        onPress: () => enviar('parar'),
      },
    ]);

  const numeros = {
    fontFamily: fonteNumeros,
    fontVariant: ['tabular-nums'] as ['tabular-nums'],
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: compacta ? 16 : 104,
        right: 16,
        bottom: compacta
          ? tamanho.barraNav.altura + insets.bottom + 8
          : 16 + insets.bottom,
      }}
    >
      <View
        style={{
          borderRadius: raio.cartao,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: hexDe(paleta.linha),
          // Material translúcido sobre o conteúdo (fallback sem blur).
          backgroundColor: paleta.barraMaterial,
          paddingHorizontal: 16,
          paddingVertical: 10,
          ...sombraCartao(temas[tema.id]),
        }}
      >
        <TouchableOpacity
          onPress={() => setExpandido(v => !v)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityState={{ expanded: expandido }}
          accessibilityLabel={t(expandido ? 'mini.recolher' : 'mini.expandir', {
            nome: printer.printerName,
            progresso: formatarPercentagem(progresso),
          })}
          style={{ minHeight: 48, justifyContent: 'center' }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: corEstado,
              }}
            />
            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                fontSize: 14,
                fontWeight: '700',
                color: hexDe(paleta.tinta),
              }}
            >
              {printer.printerName}
            </Text>
            {bico !== null && mesa !== null ? (
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: hexDe(paleta.tintaSoft),
                  ...numeros,
                }}
              >
                {`${bico}° · ${mesa}°`}
              </Text>
            ) : null}
            <Text
              style={{
                fontSize: 16,
                fontWeight: '800',
                color: hexDe(paleta.acentoTexto),
                ...numeros,
              }}
            >
              {formatarPercentagem(progresso)}
            </Text>
            <Ionicons
              name={expandido ? 'chevron-down' : 'chevron-up'}
              size={16}
              color={hexDe(paleta.tintaSoft)}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
            }}
          >
            <View
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: hexDe(paleta.fundoBaixo),
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  width: `${Math.max(2, progresso)}%`,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: corEstado,
                }}
              />
            </View>
            {falta ? (
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color: hexDe(paleta.tintaSoft),
                  ...numeros,
                }}
              >
                {t('inicio.falta', { t: falta })}
              </Text>
            ) : null}
          </View>
        </TouchableOpacity>

        {expandido ? (
          <Animated.View style={{ marginTop: 12, opacity: opacidadeExpandido }}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {miniatura ? (
                <Image
                  source={{ uri: miniatura }}
                  onError={() => setMiniaturaFalhou(true)}
                  accessibilityLabel={ficheiro}
                  style={{
                    width: 64,
                    height: 64,
                    borderRadius: raio.interno,
                    backgroundColor: hexDe(paleta.superficieEscura),
                  }}
                />
              ) : null}
              <View style={{ flex: 1, justifyContent: 'center', gap: 3 }}>
                {ficheiro ? (
                  <Text
                    numberOfLines={1}
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: hexDe(paleta.tinta),
                    }}
                  >
                    {ficheiro.split('/').pop()}
                  </Text>
                ) : null}
                {camadaTotal > 0 ? (
                  <Text
                    style={{
                      fontSize: 12,
                      color: hexDe(paleta.tintaSoft),
                      ...numeros,
                    }}
                  >
                    {t('comum.camada', {
                      actual: camadaActual,
                      total: camadaTotal,
                    })}
                  </Text>
                ) : null}
                <TouchableOpacity
                  onPress={abrirMaquina}
                  accessibilityRole="button"
                  accessibilityLabel={t('barra.abrir', {
                    nome: printer.printerName,
                    progresso: formatarPercentagem(progresso),
                  })}
                  style={{ minHeight: 48, justifyContent: 'center' }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: '700',
                      color: hexDe(paleta.acentoTexto),
                    }}
                  >
                    {t('mini.abrirMaquina')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {accao ? (
              <TouchableOpacity
                onPress={() => enviar(accao)}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={t(
                  accao === 'pausar' ? 'comum.pausar' : 'comum.retomar'
                )}
                style={{
                  minHeight: 52,
                  marginTop: 8,
                  borderRadius: raio.botao,
                  backgroundColor: hexDe(paleta.acento),
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                }}
              >
                <Ionicons
                  name={accao === 'pausar' ? 'pause' : 'play'}
                  size={18}
                  color={temas[tema.id].textoSobrePrimaria}
                />
                <Text
                  style={{
                    fontSize: 15,
                    fontWeight: '800',
                    color: temas[tema.id].textoSobrePrimaria,
                  }}
                >
                  {t(accao === 'pausar' ? 'comum.pausar' : 'comum.retomar')}
                </Text>
              </TouchableOpacity>
            ) : null}

            {podeParar(estado) ? (
              <TouchableOpacity
                onPress={confirmarParar}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={t('comum.pararImpressao')}
                style={{
                  minHeight: 48,
                  marginTop: 16,
                  borderRadius: raio.botao,
                  borderWidth: 1.5,
                  borderColor: hexDe(paleta.perigo),
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: '800',
                    color: hexDe(paleta.perigo),
                  }}
                >
                  {t('comum.pararImpressao')}
                </Text>
              </TouchableOpacity>
            ) : null}
          </Animated.View>
        ) : null}
      </View>
    </View>
  );
};
