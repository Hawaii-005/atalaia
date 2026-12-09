import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { hexDe } from '../theme/temas';
import { espaco, raio, sombraCartao, temas, texto } from '../theme/tokensV6';

/**
 * Componentes estruturais da Precisão Laranja (fase 1): título grande,
 * lista agrupada inset, ilha de telemetria, pílula de estado e controlo
 * segmentado. Vestem os tokens actuais (Oficina Clara); a pele própria
 * chega na fase 2 sem mexer nestas APIs.
 */

export const TituloGrande = ({
  titulo,
  subtitulo,
  accao,
}: {
  titulo: string;
  subtitulo?: string;
  accao?: React.ReactNode;
}) => {
  const { tema } = useTheme();
  const paleta = tema.paleta;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-end',
        paddingHorizontal: espaco.xl,
        paddingTop: espaco.md,
        paddingBottom: espaco.sm,
        gap: espaco.md,
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          accessibilityRole="header"
          style={{
            fontSize: texto.tituloGrande.fontSize,
            lineHeight: texto.tituloGrande.lineHeight,
            fontWeight: texto.tituloGrande.fontWeight,
            letterSpacing: texto.tituloGrande.letterSpacing,
            color: hexDe(paleta.tinta),
          }}
        >
          {titulo}
        </Text>
        {subtitulo ? (
          <Text
            style={{
              marginTop: 2,
              fontSize: texto.legenda.fontSize,
              color: hexDe(paleta.tintaSoft),
            }}
          >
            {subtitulo}
          </Text>
        ) : null}
      </View>
      {accao}
    </View>
  );
};

export interface LinhaAgrupadaInfo {
  chave: string;
  icone: keyof typeof Ionicons.glyphMap;
  titulo: string;
  descricao?: string;
  valor?: string;
  aoTocar: () => void;
  destrutiva?: boolean;
}

/** Lista agrupada inset estilo Apple: um cartão, linhas com separadores. */
export const ListaAgrupada = ({
  titulo,
  linhas,
}: {
  titulo?: string;
  linhas: LinhaAgrupadaInfo[];
}) => {
  const { tema } = useTheme();
  const paleta = tema.paleta;
  return (
    <View style={{ marginHorizontal: espaco.lg, marginTop: espaco.lg }}>
      {titulo ? (
        <Text
          style={{
            marginLeft: espaco.md,
            marginBottom: espaco.sm,
            fontSize: texto.microForte.fontSize,
            fontWeight: '700',
            letterSpacing: 0.8,
            textTransform: 'uppercase',
            color: hexDe(paleta.tintaSoft),
          }}
        >
          {titulo}
        </Text>
      ) : null}
      <View
        style={{
          borderRadius: raio.cartao,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: hexDe(paleta.linha),
          backgroundColor: hexDe(paleta.cartao),
          overflow: 'hidden',
          ...sombraCartao(temas[tema.id]),
        }}
      >
        {linhas.map((linha, indice) => (
          <TouchableOpacity
            key={linha.chave}
            onPress={linha.aoTocar}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel={
              linha.descricao
                ? `${linha.titulo}. ${linha.descricao}`
                : linha.titulo
            }
            style={{
              minHeight: 56,
              flexDirection: 'row',
              alignItems: 'center',
              gap: espaco.md,
              paddingHorizontal: espaco.lg,
              paddingVertical: espaco.md,
              borderTopWidth: indice === 0 ? 0 : StyleSheet.hairlineWidth,
              borderTopColor: hexDe(paleta.linha),
            }}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: hexDe(
                  linha.destrutiva ? paleta.perigoSuave : paleta.acentoSuave
                ),
              }}
            >
              <Ionicons
                name={linha.icone}
                size={19}
                color={hexDe(
                  linha.destrutiva ? paleta.perigo : paleta.acentoTexto
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: texto.corpoForte.fontSize,
                  fontWeight: '600',
                  color: hexDe(linha.destrutiva ? paleta.perigo : paleta.tinta),
                }}
              >
                {linha.titulo}
              </Text>
              {linha.descricao ? (
                <Text
                  style={{
                    marginTop: 1,
                    fontSize: texto.legenda.fontSize,
                    color: hexDe(paleta.tintaSoft),
                  }}
                >
                  {linha.descricao}
                </Text>
              ) : null}
            </View>
            {linha.valor ? (
              <Text
                style={{
                  fontSize: texto.legenda.fontSize,
                  fontWeight: '600',
                  color: hexDe(paleta.tintaSoft),
                }}
              >
                {linha.valor}
              </Text>
            ) : null}
            <Ionicons
              name="chevron-forward"
              size={16}
              color={hexDe(paleta.tintaSoft)}
            />
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

/**
 * Ilha escura de telemetria: o contentor técnico (Prusa) dentro das
 * superfícies claras (Apple). Pele da fase 2: fundo quase-preto próprio,
 * contorno hairline da ilha e texto claro garantido em qualquer tema.
 */
export const IlhaTelemetria = ({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: object;
}) => {
  const { tema } = useTheme();
  const paleta = tema.paleta;
  return (
    <View
      style={{
        borderRadius: raio.cartao,
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: hexDe(paleta.ilhaLinha),
        backgroundColor: hexDe(paleta.ilha),
        padding: espaco.lg,
        ...style,
      }}
    >
      {children}
    </View>
  );
};

export type TomEstado = 'ok' | 'aviso' | 'perigo' | 'neutro';

export const PilulaEstado = ({
  rotulo,
  tom = 'neutro',
}: {
  rotulo: string;
  tom?: TomEstado;
}) => {
  const { tema } = useTheme();
  const paleta = tema.paleta;
  const cores: Record<TomEstado, { fundo: string; texto: string }> = {
    ok: { fundo: hexDe(paleta.okSuave), texto: hexDe(paleta.ok) },
    aviso: {
      fundo: hexDe(paleta.avisoSuave),
      texto: hexDe(paleta.aviso),
    },
    perigo: {
      fundo: hexDe(paleta.perigoSuave),
      texto: hexDe(paleta.perigo),
    },
    neutro: {
      fundo: hexDe(paleta.fundoBaixo),
      texto: hexDe(paleta.tintaSoft),
    },
  };
  const cor = cores[tom];
  return (
    <View
      accessible
      accessibilityLabel={rotulo}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: raio.chip,
        backgroundColor: cor.fundo,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 4,
          backgroundColor: cor.texto,
        }}
      />
      <Text style={{ fontSize: 12, fontWeight: '700', color: cor.texto }}>
        {rotulo}
      </Text>
    </View>
  );
};

export interface SegmentoInfo<T extends string> {
  valor: T;
  rotulo: string;
  icone?: keyof typeof Ionicons.glyphMap;
}

/** Controlo segmentado com alvos de 48 dp. */
export function Segmentado<T extends string>({
  segmentos,
  activo,
  aoMudar,
  rotuloAcessibilidade,
}: {
  segmentos: SegmentoInfo<T>[];
  activo: T;
  aoMudar: (valor: T) => void;
  rotuloAcessibilidade?: string;
}) {
  const { tema } = useTheme();
  const paleta = tema.paleta;
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={rotuloAcessibilidade}
      style={{
        flexDirection: 'row',
        marginHorizontal: espaco.lg,
        padding: 3,
        borderRadius: raio.chip,
        backgroundColor: hexDe(paleta.cartao),
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: hexDe(paleta.linha),
        gap: 3,
      }}
    >
      {segmentos.map(segmento => {
        const seleccionado = segmento.valor === activo;
        return (
          <TouchableOpacity
            key={segmento.valor}
            onPress={() => aoMudar(segmento.valor)}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityState={{ selected: seleccionado }}
            accessibilityLabel={segmento.rotulo}
            style={{
              flex: 1,
              minHeight: 48,
              borderRadius: raio.chip,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: seleccionado
                ? hexDe(paleta.acento)
                : 'transparent',
            }}
          >
            {segmento.icone ? (
              <Ionicons
                name={segmento.icone}
                size={16}
                color={
                  seleccionado
                    ? temas[tema.id].textoSobrePrimaria
                    : hexDe(paleta.tintaSoft)
                }
              />
            ) : null}
            <Text
              numberOfLines={1}
              style={{
                fontSize: 13,
                fontWeight: seleccionado ? '700' : '600',
                color: seleccionado
                  ? temas[tema.id].textoSobrePrimaria
                  : hexDe(paleta.tintaSoft),
              }}
            >
              {segmento.rotulo}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
