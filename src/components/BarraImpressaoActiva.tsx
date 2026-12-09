import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { usePrinterConnections } from '../contexts/PrinterConnectionsContext';
import { useSelectedPrinter } from '../contexts/SelectedPrinterContext';
import { useTheme } from '../contexts/ThemeContext';
import { hexDe } from '../theme/temas';
import { fonteNumeros, raio, sombraCartao, temas } from '../theme/tokensV6';
import { useJanela } from '../theme/layout';
import { impressaoActiva } from '../utils/barraImpressao';
import {
  formatarPercentagem,
  formatarRestante,
} from '../utils/inicio/formatadores';
import { navegacaoRef } from '../navigation/navegacaoRef';
import { t, useIdioma } from '../i18n';

/**
 * Barra persistente da impressão activa: progresso, tempo restante e
 * temperaturas sempre à vista sobre as três abas, sem ter de voltar ao
 * Início. Tocar abre a aba Impressora já na máquina certa. Sem trabalho
 * a correr, não renderiza nada.
 */
export const BarraImpressaoActiva = () => {
  useIdioma();
  const { tema } = useTheme();
  const paleta = tema.paleta;
  const { printers } = usePrinterConnections();
  const { mudarMaquina } = useSelectedPrinter();
  const { compacta } = useJanela();
  const insets = useSafeAreaInsets();

  const activa = impressaoActiva(printers);
  if (!activa) return null;

  const { printer, estado, progresso, restanteSeg, bico, mesa } = activa;
  const falta = formatarRestante(restanteSeg);
  const corEstado =
    estado === 'imprimindo' ? hexDe(paleta.ok) : hexDe(paleta.aviso);

  const abrir = () => {
    mudarMaquina(printer.id);
    if (navegacaoRef.isReady()) {
      navegacaoRef.navigate('Abas', { screen: 'Impressora' });
    }
  };

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: compacta ? 16 : 104,
        right: 16,
        // Acima da barra de abas (66 + área do gesto); no tablet, acima do fundo.
        bottom: compacta ? 66 + insets.bottom + 10 : 16 + insets.bottom,
      }}
    >
      <TouchableOpacity
        onPress={abrir}
        activeOpacity={0.85}
        accessibilityRole="button"
        accessibilityLabel={t('barra.abrir', {
          nome: printer.printerName,
          progresso: formatarPercentagem(progresso),
        })}
        style={{
          minHeight: 56,
          borderRadius: raio.cartao,
          borderWidth: 1,
          borderColor: hexDe(paleta.linha),
          backgroundColor: hexDe(paleta.cartao),
          paddingHorizontal: 16,
          paddingVertical: 10,
          ...sombraCartao(temas[tema.id]),
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          }}
        >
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
                fontFamily: fonteNumeros,
                fontVariant: ['tabular-nums'],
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
              fontFamily: fonteNumeros,
              fontVariant: ['tabular-nums'],
            }}
          >
            {formatarPercentagem(progresso)}
          </Text>
          <Ionicons
            name="chevron-forward"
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
                fontFamily: fonteNumeros,
                fontVariant: ['tabular-nums'],
              }}
            >
              {t('inicio.falta', { t: falta })}
            </Text>
          ) : null}
        </View>
      </TouchableOpacity>
    </View>
  );
};
