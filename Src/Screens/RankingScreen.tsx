import React, { useCallback, useState } from 'react';

import {
  ScrollView,
  View,
  Text,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

import { Theme } from '../Theme/Theme';
import { globalStyles } from '../Theme/GlobalStyles';
import { useAuth } from '../Context/AuthContext';
import { api } from '../Services/api';

type Morador = {
  id: string;
  nome: string;
  apartamento: string;
  pontos: number;
  souEu?: boolean;
};

const { colors, spacing, typography, borderRadius } = Theme;

const formatarPontos = (pontos: number) =>
  pontos.toLocaleString('pt-BR');

function iniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte.charAt(0))
    .join('')
    .toUpperCase();
}

function corPosicao(posicao: number) {
  if (posicao === 1) return colors.ranking.gold;
  if (posicao === 2) return colors.ranking.silver;
  if (posicao === 3) return colors.ranking.bronze;

  return colors.primary;
}

export const RankingScreen: React.FC = () => {
  const { user } = useAuth();
  const { width } = useWindowDimensions();

  const desktop = width >= 1000;
  const compacto = width < 420;

  const [ranking, setRanking] = useState<Morador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [tentativa, setTentativa] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      async function carregarRanking() {
        setCarregando(true);
        setErro('');

        try {
          const dados = await api('/ranking');

          if (!Array.isArray(dados)) {
            throw new Error('Ranking inválido.');
          }

          if (ativo) {
            setRanking(dados);
          }
        } catch {
          if (ativo) {
            setRanking([]);
            setErro(
              'Não foi possível carregar o ranking. Verifique sua conexão.'
            );
          }
        } finally {
          if (ativo) {
            setCarregando(false);
          }
        }
      }

      carregarRanking();

      return () => {
        ativo = false;
      };
    }, [tentativa, user])
  );

  const meuIndice = ranking.findIndex(
    (morador) => morador.souEu
  );

  const minhaPosicao =
    meuIndice >= 0 ? meuIndice + 1 : null;

  const meusPontos =
    meuIndice >= 0 ? ranking[meuIndice].pontos : 0;

  const pontosParaSubir =
    meuIndice > 0
      ? Math.max(
          0,
          ranking[meuIndice - 1].pontos - meusPontos + 1
        )
      : 0;

  const percentualTop =
    minhaPosicao !== null && ranking.length > 0
      ? Math.ceil(
          (minhaPosicao / ranking.length) * 100
        )
      : null;

  const podio = [
    { morador: ranking[1], posicao: 2 },
    { morador: ranking[0], posicao: 1 },
    { morador: ranking[2], posicao: 3 },
  ];

  function renderPodio(
    morador: Morador | undefined,
    posicao: number
  ) {
    const primeiro = posicao === 1;
    const cor = corPosicao(posicao);

    return (
      <View
        key={posicao}
        style={[
          globalStyles.card,
          styles.cardPodio,
          primeiro && styles.cardPrimeiro,
          {
            borderTopColor: cor,
            borderTopWidth: 4,
          },
        ]}
      >
        {primeiro && (
          <Ionicons
            name="trophy"
            size={28}
            color={cor}
            style={styles.trofeu}
          />
        )}

        <View
          style={[
            styles.avatarPodio,
            primeiro && styles.avatarPrimeiro,
            compacto && styles.avatarCompacto,
            { borderColor: cor },
          ]}
        >
          <Text
            style={[
              styles.iniciaisPodio,
              { color: cor },
            ]}
          >
            {morador ? iniciais(morador.nome) : '—'}
          </Text>

          <View
            style={[
              styles.medalha,
              { backgroundColor: cor },
            ]}
          >
            <Text style={styles.textoMedalha}>
              {posicao}º
            </Text>
          </View>
        </View>

        <Text
          style={[
            styles.nomePodio,
            primeiro && styles.nomePrimeiro,
          ]}
          numberOfLines={2}
        >
          {morador?.nome || 'Disponível'}
        </Text>

        <Text
          style={styles.apartamentoPodio}
          numberOfLines={1}
        >
          {morador?.apartamento || 'Sem participante'}
        </Text>

        <Text
          style={[
            styles.pontosPodio,
            primeiro && styles.pontosPrimeiro,
            compacto && styles.pontosCompactos,
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {morador
            ? formatarPontos(morador.pontos)
            : '—'}
        </Text>

        <Text style={globalStyles.mutedText}>
          pontos
        </Text>

        {morador?.souEu && (
          <View style={globalStyles.badge}>
            <Text style={globalStyles.badgeText}>
              Você
            </Text>
          </View>
        )}
      </View>
    );
  }

  function renderMorador(
    morador: Morador,
    index: number
  ) {
    const posicao = index + 1;

    return (
      <View
        key={morador.id}
        style={[
          styles.itemRanking,
          morador.souEu && styles.itemDestaque,
          index === ranking.length - 1 &&
            styles.ultimoItem,
        ]}
      >
        <View style={styles.colunaPosicao}>
          <Text
            style={[
              styles.numeroPosicao,
              { color: corPosicao(posicao) },
            ]}
          >
            {posicao}º
          </Text>
        </View>

        <View style={styles.avatarLista}>
          <Text style={styles.iniciaisLista}>
            {iniciais(morador.nome)}
          </Text>
        </View>

        <View style={styles.infoMorador}>
          <Text
            style={styles.nomeLista}
            numberOfLines={1}
          >
            {morador.nome}
            {morador.souEu ? ' (Você)' : ''}
          </Text>

          <Text
            style={globalStyles.mutedText}
            numberOfLines={1}
          >
            {morador.apartamento}
          </Text>
        </View>

        <View style={styles.colunaPontos}>
          <Text style={styles.pontosLista}>
            {formatarPontos(morador.pontos)}
          </Text>

          <Text style={globalStyles.mutedText}>
            pontos
          </Text>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={colors.background}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.conteudo,
          compacto && styles.conteudoCompacto,
        ]}
      >
        {/* CABEÇALHO */}

        <View style={styles.cabecalho}>
          <View style={styles.cabecalhoTexto}>
            <View style={globalStyles.badge}>
              <Text style={globalStyles.badgeText}>
                COMUNIDADE SUSTENTÁVEL
              </Text>
            </View>

            <Text style={styles.titulo}>
              Ranking do Condomínio
            </Text>

            <Text style={globalStyles.subtitle}>
              Acompanhe a classificação geral dos moradores.
            </Text>
          </View>

          <View style={styles.iconeCabecalho}>
            <Ionicons
              name="trophy-outline"
              size={30}
              color={colors.primary}
            />
          </View>
        </View>

        {/* INTRODUÇÃO */}

        <View style={styles.introducao}>
          <Text style={styles.tituloIntroducao}>
            Quem recicla, faz a diferença.
          </Text>

          <Text style={styles.descricao}>
            Cada atitude sustentável contribui para
            transformar nosso condomínio em um lugar melhor.
          </Text>
        </View>

        {/* INFORMAÇÕES DO RANKING */}

        {!carregando && !erro && ranking.length > 0 && (
          <View style={styles.informacoes}>
            <View style={styles.infoBadge}>
              <Ionicons
                name="calendar-outline"
                size={18}
                color={colors.primary}
              />

              <Text style={styles.infoBadgeTexto}>
                Classificação geral
              </Text>
            </View>

            <View style={styles.infoBadge}>
              <Ionicons
                name="people-outline"
                size={18}
                color={colors.primary}
              />

              <Text style={styles.infoBadgeTexto}>
                {ranking.length}{' '}
                {ranking.length === 1
                  ? 'morador'
                  : 'moradores'}
              </Text>
            </View>
          </View>
        )}

        {/* CARREGAMENTO E ERROS */}

        {carregando ? (
          <View style={styles.estado}>
            <ActivityIndicator
              size="large"
              color={colors.primary}
            />

            <Text style={globalStyles.subtitle}>
              Carregando classificação...
            </Text>
          </View>
        ) : erro ? (
          <View
            style={[
              globalStyles.card,
              styles.estado,
            ]}
          >
            <Ionicons
              name="cloud-offline-outline"
              size={42}
              color={colors.primary}
            />

            <Text style={styles.textoEstado}>
              {erro}
            </Text>

            <TouchableOpacity
              accessibilityRole="button"
              style={[
                globalStyles.buttonPrimary,
                styles.botaoTentar,
              ]}
              onPress={() =>
                setTentativa((valor) => valor + 1)
              }
            >
              <Text style={globalStyles.buttonPrimaryText}>
                Tentar novamente
              </Text>
            </TouchableOpacity>
          </View>
        ) : ranking.length === 0 ? (
          <View
            style={[
              globalStyles.card,
              styles.estado,
            ]}
          >
            <Ionicons
              name="people-outline"
              size={42}
              color={colors.primary}
            />

            <Text style={globalStyles.title}>
              Nenhum participante
            </Text>

            <Text style={styles.textoEstado}>
              Os moradores aparecerão aqui quando
              estiverem disponíveis no ranking.
            </Text>
          </View>
        ) : (
          <>
            <View
              style={[
                styles.layout,
                desktop && styles.layoutDesktop,
              ]}
            >
              {/* COLUNA DO PÓDIO */}

              <View style={styles.colunaPodio}>
                <View style={styles.tituloSecao}>
                  <Ionicons
                    name="medal-outline"
                    size={22}
                    color={colors.primary}
                  />

                  <Text style={globalStyles.title}>
                    Destaques do ranking
                  </Text>
                </View>

                <View style={styles.podio}>
                  {podio.map(({ morador, posicao }) =>
                    renderPodio(morador, posicao)
                  )}
                </View>

                {/* MINHA POSIÇÃO */}

                <View
                  style={[
                    globalStyles.cardHighlight,
                    styles.minhaPosicao,
                  ]}
                >
                  <View style={styles.tituloSecao}>
                    <Ionicons
                      name="person-circle-outline"
                      size={23}
                      color={colors.primary}
                    />

                    <Text style={globalStyles.title}>
                      Minha posição
                    </Text>
                  </View>

                  <View style={styles.dadosUsuario}>
                    <View style={styles.circuloPosicao}>
                      <Text style={styles.posicaoUsuario}>
                        {minhaPosicao !== null
                          ? `${minhaPosicao}º`
                          : '—'}
                      </Text>
                    </View>

                    <View style={styles.infoMorador}>
                      <Text style={styles.nomeUsuario}>
                        {ranking[meuIndice]?.nome ||
                          user?.name ||
                          'Você'}
                      </Text>

                      <Text style={globalStyles.subtitle}>
                        {percentualTop !== null
                          ? `Entre os ${percentualTop}% primeiros`
                          : 'Sem classificação'}
                      </Text>
                    </View>

                    <View style={styles.colunaPontos}>
                      <Text style={styles.pontosUsuario}>
                        {minhaPosicao !== null
                          ? formatarPontos(meusPontos)
                          : '—'}
                      </Text>

                      <Text style={globalStyles.mutedText}>
                        pontos
                      </Text>
                    </View>
                  </View>

                  <View style={styles.divisor} />

                  <View style={styles.progressoUsuario}>
                    <Ionicons
                      name="trending-up-outline"
                      size={24}
                      color={colors.primary}
                    />

                    <Text style={styles.textoProgresso}>
                      {minhaPosicao === 1
                        ? 'Parabéns! Você está liderando o ranking.'
                        : minhaPosicao !== null
                          ? `Ganhe mais ${formatarPontos(
                              pontosParaSubir
                            )} pontos para superar a posição anterior.`
                          : 'Continue reciclando para participar da classificação.'}
                    </Text>
                  </View>
                </View>

                {/* BANNER SUSTENTÁVEL */}

                <View style={styles.banner}>
                  <View style={styles.bannerIcone}>
                    <Ionicons
                      name="leaf-outline"
                      size={36}
                      color={colors.textLight}
                    />
                  </View>

                  <View style={styles.bannerConteudo}>
                    <Text style={styles.bannerTitulo}>
                      Recicle. Ganhe. Transforme.
                    </Text>

                    <Text style={styles.bannerTexto}>
                      Pequenas atitudes geram grandes
                      mudanças. Continue fazendo a diferença!
                    </Text>
                  </View>
                </View>
              </View>

              {/* COLUNA DA CLASSIFICAÇÃO */}

              <View style={styles.colunaClassificacao}>
                <View style={styles.tituloSecao}>
                  <Ionicons
                    name="list-outline"
                    size={24}
                    color={colors.primary}
                  />

                  <Text style={globalStyles.title}>
                    Classificação
                  </Text>
                </View>

                <View
                  style={[
                    globalStyles.card,
                    styles.cardClassificacao,
                  ]}
                >
                  <View style={styles.cabecalhoLista}>
                    <View>
                      <Text style={styles.tituloLista}>
                        Ranking geral
                      </Text>

                      <Text style={globalStyles.mutedText}>
                        {ranking.length}{' '}
                        {ranking.length === 1
                          ? 'participante'
                          : 'participantes'}
                      </Text>
                    </View>

                    <View style={globalStyles.badge}>
                      <Text style={globalStyles.badgeText}>
                        Geral
                      </Text>
                    </View>
                  </View>

                  <View style={styles.rotulosLista}>
                    <Text style={styles.rotuloPosicao}>
                      POS.
                    </Text>

                    <Text style={styles.rotuloMorador}>
                      MORADOR
                    </Text>

                    <Text style={styles.rotuloPontos}>
                      PONTOS
                    </Text>
                  </View>

                  {ranking.map(renderMorador)}
                </View>
              </View>
            </View>

            {/* RODAPÉ */}

            <View style={styles.rodape}>
              <Ionicons
                name="leaf-outline"
                size={17}
                color={colors.primary}
              />

              <Text style={globalStyles.mutedText}>
                The Recycling — Pequenas atitudes.
                Grandes mudanças.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  conteudo: {
    width: '100%',
    maxWidth: 1440,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxl,
  },

  conteudoCompacto: {
    paddingHorizontal: spacing.sm,
  },

  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    marginBottom: spacing.xl,
  },

  cabecalhoTexto: {
    flex: 1,
  },

  titulo: {
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },

  iconeCabecalho: {
    width: 60,
    height: 60,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.badgeBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  introducao: {
    marginBottom: spacing.xl,
  },

  tituloIntroducao: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },

  descricao: {
    fontSize: typography.sizes.md,
    color: colors.textSecondary,
    lineHeight: 22,
  },

  informacoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },

  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },

  infoBadgeTexto: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
  },

  layout: {
    flexDirection: 'column',
    gap: spacing.xl,
  },

  layoutDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  colunaPodio: {
    flex: 1,
    minWidth: 0,
  },

  colunaClassificacao: {
    flex: 1,
    minWidth: 0,
  },

  tituloSecao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },

  podio: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    paddingTop: spacing.md,
    marginBottom: spacing.xl,
  },

  cardPodio: {
    flex: 1,
    minWidth: 0,
    minHeight: 205,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.lg,
    gap: spacing.xs,
  },

  cardPrimeiro: {
    minHeight: 255,
    backgroundColor: colors.surface,
  },

  trofeu: {
    marginBottom: spacing.sm,
  },

  avatarPodio: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 3,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },

  avatarPrimeiro: {
    width: 70,
    height: 70,
    borderRadius: 35,
  },

  avatarCompacto: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },

  iniciaisPodio: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },

  medalha: {
    position: 'absolute',
    bottom: -10,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  textoMedalha: {
    color: colors.textLight,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },

  nomePodio: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    textAlign: 'center',
    minHeight: 34,
  },

  nomePrimeiro: {
    fontSize: typography.sizes.base,
  },

  apartamentoPodio: {
    fontSize: typography.sizes.xs,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.xs,
  },

  pontosPodio: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    marginTop: spacing.md,
    width: '100%',
    textAlign: 'center',
  },

  pontosPrimeiro: {
    fontSize: typography.sizes.xxl,
  },

  pontosCompactos: {
    fontSize: typography.sizes.lg,
  },

  minhaPosicao: {
    marginBottom: spacing.xl,
  },

  dadosUsuario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
  },

  circuloPosicao: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },

  posicaoUsuario: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },

  nomeUsuario: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },

  pontosUsuario: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },

  divisor: {
    height: 1,
    backgroundColor: colors.highlightBorder,
    marginVertical: spacing.md,
  },

  progressoUsuario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },

  textoProgresso: {
    flex: 1,
    fontSize: typography.sizes.md,
    color: colors.primaryDark,
    lineHeight: 21,
  },

  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },

  bannerIcone: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },

  bannerConteudo: {
    flex: 1,
  },

  bannerTitulo: {
    color: colors.textLight,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    marginBottom: spacing.sm,
  },

  bannerTexto: {
    color: colors.textLight,
    fontSize: typography.sizes.md,
    lineHeight: 21,
  },

  cardClassificacao: {
    padding: spacing.md,
  },

  cabecalhoLista: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    gap: spacing.sm,
  },

  tituloLista: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },

  rotulosLista: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  rotuloPosicao: {
    width: 38,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },

  rotuloMorador: {
    flex: 1,
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
  },

  rotuloPontos: {
    color: colors.textMuted,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    textAlign: 'right',
  },

  itemRanking: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  itemDestaque: {
    backgroundColor: colors.highlightBg,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.sm,
    marginHorizontal: -spacing.sm,
  },

  ultimoItem: {
    borderBottomWidth: 0,
  },

  colunaPosicao: {
    width: 30,
    alignItems: 'center',
  },

  numeroPosicao: {
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },

  avatarLista: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.badgeBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iniciaisLista: {
    color: colors.primary,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.bold,
  },

  infoMorador: {
    flex: 1,
    minWidth: 0,
  },

  nomeLista: {
    color: colors.textPrimary,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
    marginBottom: spacing.xs,
  },

  colunaPontos: {
    alignItems: 'flex-end',
  },

  pontosLista: {
    color: colors.primary,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
  },

  estado: {
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },

  textoEstado: {
    color: colors.textSecondary,
    fontSize: typography.sizes.md,
    textAlign: 'center',
    lineHeight: 22,
  },

  botaoTentar: {
    paddingHorizontal: spacing.xl,
  },

  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xxl,
    paddingVertical: spacing.md,
  },
});