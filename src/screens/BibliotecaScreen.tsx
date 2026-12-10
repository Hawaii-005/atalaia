import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { useSelectedPrinter } from '../contexts/SelectedPrinterContext';
import { hexDe } from '../theme/temas';
import { espaco } from '../theme/tokensV6';
import { t, useIdioma } from '../i18n';
import { fatiadorDisponivel } from '../utils/fatiador/ponte';
import { ListaAgrupada, TituloGrande } from '../components/estrutura';

/**
 * Biblioteca (Precisão Laranja, fase 1): a casa do trabalho guardado —
 * ficheiros, fila, histórico, estatísticas, inventário e fatiador — em
 * listas agrupadas. Cada linha abre o ecrã que já existia; nada muda de
 * comportamento, só de casa.
 */
export const BibliotecaScreen = ({ navigation }: any) => {
  useIdioma();
  const { tema } = useTheme();
  const paleta = tema.paleta;
  const { maquina } = useSelectedPrinter();

  return (
    <SafeAreaView
      edges={['top']}
      style={{ flex: 1, backgroundColor: hexDe(paleta.fundo) }}
    >
      <TituloGrande
        titulo={t('nav.biblioteca')}
        subtitulo={t('biblioteca.subtitulo')}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <ListaAgrupada
          titulo={t('biblioteca.trabalho')}
          linhas={[
            {
              chave: 'ficheiros',
              icone: 'folder-outline',
              titulo: t('secao.ficheiros'),
              descricao: maquina
                ? t('biblioteca.ficheirosDesc', { nome: maquina.printerName })
                : t('biblioteca.semMaquina'),
              aoTocar: () =>
                maquina
                  ? navigation.navigate('Files', { printerId: maquina.id })
                  : navigation.navigate('Impressora'),
            },
            {
              chave: 'fila',
              icone: 'list-outline',
              titulo: t('fila.titulo'),
              descricao: t('biblioteca.filaDesc'),
              aoTocar: () => navigation.navigate('Fila'),
            },
            ...(fatiadorDisponivel()
              ? [
                  {
                    chave: 'fatiador',
                    icone: 'layers-outline' as const,
                    titulo: t('biblioteca.fatiador'),
                    descricao: t('biblioteca.fatiadorDesc'),
                    aoTocar: () => navigation.navigate('Fatiador'),
                  },
                ]
              : []),
          ]}
        />
        <ListaAgrupada
          titulo={t('biblioteca.registo')}
          linhas={[
            {
              chave: 'historico',
              icone: 'time-outline',
              titulo: t('inicio.historico'),
              descricao: t('biblioteca.historicoDesc'),
              aoTocar: () => navigation.navigate('History'),
            },
            {
              chave: 'estatisticas',
              icone: 'stats-chart-outline',
              titulo: t('biblioteca.estatisticas'),
              descricao: t('biblioteca.estatisticasDesc'),
              aoTocar: () => navigation.navigate('Stats'),
            },
            {
              chave: 'inventario',
              icone: 'cube-outline',
              titulo: t('filamentos.inventario'),
              descricao: t('biblioteca.inventarioDesc'),
              aoTocar: () => navigation.navigate('Inventario'),
            },
          ]}
        />
        <ListaAgrupada
          titulo={t('biblioteca.maquinas')}
          linhas={[
            {
              chave: 'detalhes',
              icone: 'information-circle-outline',
              titulo: t('biblioteca.detalhes'),
              descricao: maquina
                ? maquina.printerName
                : t('biblioteca.semMaquina'),
              aoTocar: () =>
                maquina
                  ? navigation.navigate('PrinterDetails', {
                      printerId: maquina.id,
                    })
                  : navigation.navigate('Impressora'),
            },
            ...(maquina?.kind === 'resin'
              ? [
                  {
                    chave: 'resina',
                    icone: 'flask-outline' as const,
                    titulo: t('biblioteca.resina'),
                    descricao: maquina.printerName,
                    aoTocar: () =>
                      navigation.navigate('Resina', { printerId: maquina.id }),
                  },
                ]
              : []),
          ]}
        />
        <ScrollView style={{ height: espaco.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};
