import { Alert, Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { CardBack } from '../src/components/Card';
import { useProgress } from '../src/store';
import { isSkillDone, type Skill } from '../src/progress';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { colors, fonts } from '../src/theme';

type NodeState = 'done' | 'current' | 'locked';

interface Node {
  label: string;
  state: NodeState;
  lessonId?: string;
  lockedHint?: string;
}

interface Section {
  title: string;
  progress: string;
  nodes: Node[];
}

const locked = (label: string, lockedHint = 'Esta sección aún no está disponible.'): Node => ({
  label,
  state: 'locked',
  lockedHint,
});

const STATIC_SECTIONS: Section[] = [
  {
    title: 'Cuenta verdadera',
    progress: 'Fase 2',
    nodes: [locked('Mazos'), locked('Convertir'), locked('Apuestas'), locked('Banca')],
  },
  {
    title: 'Mesa real',
    progress: 'Fase 2',
    nodes: [locked('Seguro'), locked('Desvíos'), locked('Mesa'), locked('Examen')],
  },
];

function NodeTile({
  node,
  onOpen,
  stars = 0,
}: {
  node: Node;
  onOpen: (lessonId: string) => void;
  stars?: number;
}) {
  if (node.state === 'current') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Jugar ${node.label}`}
        onPress={() => node.lessonId && onOpen(node.lessonId)}
        style={styles.nodeWrap}
      >
        <View style={styles.nodeCurrentOuter}>
          <View style={styles.nodeCurrent}>
            <Text style={styles.nodeCurrentText}>Jugar</Text>
          </View>
        </View>
        <Text style={styles.nodeLabel}>{node.label}</Text>
      </Pressable>
    );
  }
  const inner = (
    <View style={styles.nodeInner}>
      {node.state === 'done' ? (
        <View style={styles.nodeDone}>
          <Feather name="check" size={28} color={colors.felt} />
        </View>
      ) : (
        <CardBack width={76} height={108} />
      )}
    </View>
  );
  if (node.state === 'done' && node.lessonId) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Repasar ${node.label}`}
        onPress={() => onOpen(node.lessonId!)}
        style={styles.nodeWrap}
      >
        {inner}
        <Text style={styles.nodeLabel}>{node.label}</Text>
        {stars > 0 && (
          <Text style={styles.nodeStars}>
            {'★'.repeat(stars)}
            <Text style={styles.nodeStarsEmpty}>{'★'.repeat(3 - stars)}</Text>
          </Text>
        )}
      </Pressable>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${node.label}: bloqueado`}
      onPress={() => Alert.alert('Bloqueado', node.lockedHint ?? 'Completa primero el paso anterior.')}
      style={styles.nodeWrap}
    >
      {inner}
      <Text style={styles.nodeLabel}>{node.label}</Text>
    </Pressable>
  );
}

export default function CaminoScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const mastery = useProgress((s) => s.mastery);
  const completedLessons = useProgress((s) => s.completedLessons);
  const stars = useProgress((s) => s.stars);
  const openLesson = (id: string) => router.push({ pathname: '/lesson', params: { id } });

  const antesChain = [
    { label: 'Qué es', id: 'u0-l1-que-es-contar' },
    { label: 'Cuándo', id: 'u0-l2-cuando-funciona' },
  ];
  let unlockedAntes = true;
  const antesNodes: Node[] = antesChain.map((item, i) => {
    const done = completedLessons.includes(item.id);
    const node: Node = !unlockedAntes
      ? locked(item.label, `Termina antes «${antesChain[i - 1]!.label}» para desbloquear «${item.label}».`)
      : done
        ? { label: item.label, state: 'done', lessonId: item.id }
        : { label: item.label, state: 'current', lessonId: item.id };
    if (!done) unlockedAntes = false;
    return node;
  });

  const chain: { label: string; skill: Skill; lessonId: string }[] = [
    { label: 'Valores', skill: 'valores', lessonId: 'u1-l1-valores' },
    { label: 'Pares', skill: 'pares', lessonId: 'u1-l2-pares-que-se-cancelan' },
    { label: 'Corrida', skill: 'corrida', lessonId: 'u1-l3-cuenta-corrida' },
    { label: 'Mazo', skill: 'mazo', lessonId: 'u1-l4-cuenta-el-mazo' },
  ];
  let unlocked = true;
  const nodes: Node[] = chain.map((item, i) => {
    const done = isSkillDone(mastery[item.skill]);
    const node: Node = !unlocked
      ? locked(item.label, `Domina antes «${chain[i - 1]!.label}» para desbloquear «${item.label}».`)
      : done
        ? { label: item.label, state: 'done', lessonId: item.lessonId }
        : { label: item.label, state: 'current', lessonId: item.lessonId };
    if (!done) unlocked = false;
    return node;
  });
  const doneCount = nodes.filter((n) => n.state === 'done').length;
  const antesDone = antesNodes.filter((n) => n.state === 'done').length;

  const estChain: { label: string; skill: Skill; lessonId: string }[] = [
    { label: 'Duros', skill: 'est-duros', lessonId: 'u2-l1-duros' },
    { label: 'Suaves', skill: 'est-suaves', lessonId: 'u2-l2-suaves' },
    { label: 'Pares', skill: 'est-pares', lessonId: 'u2-l3-pares' },
    { label: 'Rendirse', skill: 'est-rendirse', lessonId: 'u2-l4-rendirse' },
  ];
  let unlockedEst = true;
  const estNodes: Node[] = estChain.map((item, i) => {
    const done = isSkillDone(mastery[item.skill]);
    const node: Node = !unlockedEst
      ? locked(item.label, `Domina antes «${estChain[i - 1]!.label}» para desbloquear «${item.label}».`)
      : done
        ? { label: item.label, state: 'done', lessonId: item.lessonId }
        : { label: item.label, state: 'current', lessonId: item.lessonId };
    if (!done) unlockedEst = false;
    return node;
  });
  const estDone = estNodes.filter((n) => n.state === 'done').length;

  const SECTIONS: Section[] = [
    { title: 'Antes de empezar', progress: `${antesDone} de 2`, nodes: antesNodes },
    { title: 'El conteo', progress: `${doneCount} de 4`, nodes },
    { title: 'Estrategia', progress: `${estDone} de 4`, nodes: estNodes },
    ...STATIC_SECTIONS,
  ];

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Camino</Text>
        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionProgress}>{section.progress}</Text>
            </View>
            <View style={[styles.row, section.nodes.length < 4 && styles.rowStart]}>
              {section.nodes.map((node) => (
                <NodeTile
                  key={node.label}
                  node={node}
                  onOpen={openLesson}
                  stars={node.lessonId ? (stars[node.lessonId] ?? 0) : 0}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 20, paddingBottom: 32, gap: 24 },
  title: { color: colors.text, fontFamily: fonts.semibold, fontSize: 28 },
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { color: colors.text, fontFamily: fonts.semibold, fontSize: 20 },
  sectionProgress: {
    color: colors.textMuted,
    fontFamily: fonts.body,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  rowStart: { justifyContent: 'flex-start', gap: 16 },
  nodeWrap: { width: '23%', alignItems: 'center', gap: 8 },
  nodeInner: { height: 108, justifyContent: 'center' },
  nodeDone: {
    width: 76,
    height: 108,
    borderRadius: 12,
    backgroundColor: colors.cardFace,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrentOuter: {
    width: 84,
    height: 116,
    borderRadius: 16,
    backgroundColor: colors.raised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrent: {
    width: 76,
    height: 108,
    borderRadius: 12,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrentText: { color: colors.bg, fontFamily: fonts.semibold, fontSize: 16 },
  nodeLabel: { color: colors.textSecondary, fontFamily: fonts.body, fontSize: 13, textAlign: 'center' },
  nodeStars: { color: colors.accent, fontSize: 13, letterSpacing: 2 },
  nodeStarsEmpty: { color: colors.textMuted },
});
