import { Pressable, ScrollView, Text, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { ExerciseType } from '@bcg/engine';
import { CardBack } from '../src/components/Card';
import { useProgress } from '../src/store';
import { isSkillDone, type Skill } from '../src/progress';
import { colors } from '../src/theme';

type NodeState = 'done' | 'current' | 'locked';

interface Node {
  label: string;
  state: NodeState;
  type?: ExerciseType;
}

interface Section {
  title: string;
  progress: string;
  nodes: Node[];
}

const locked = (label: string): Node => ({ label, state: 'locked' });

const STATIC_SECTIONS: Section[] = [
  {
    title: 'Estrategia',
    progress: '0 de 4',
    nodes: [locked('Duros'), locked('Suaves'), locked('Pares'), locked('Rendirse')],
  },
  {
    title: 'Cuenta verdadera',
    progress: 'Pronto',
    nodes: [locked('Mazos'), locked('Convertir'), locked('Apuestas'), locked('Banca')],
  },
  {
    title: 'Mesa real',
    progress: 'Pronto',
    nodes: [locked('Seguro'), locked('Desvíos'), locked('Mesa'), locked('Examen')],
  },
];

function NodeTile({ node, onPlay }: { node: Node; onPlay: (type: ExerciseType) => void }) {
  if (node.state === 'current') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Jugar ${node.label}`}
        onPress={() => node.type && onPlay(node.type)}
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
  return (
    <View style={styles.nodeWrap} accessibilityLabel={node.label}>
      <View style={styles.nodeInner}>
        {node.state === 'done' ? (
          <View style={styles.nodeDone}>
            <Text style={styles.doneCheck}>✓</Text>
          </View>
        ) : (
          <CardBack width={76} height={108} />
        )}
      </View>
      <Text style={styles.nodeLabel}>{node.label}</Text>
    </View>
  );
}

export default function CaminoScreen() {
  const router = useRouter();
  const mastery = useProgress((s) => s.mastery);
  const play = (type: ExerciseType) => router.push({ pathname: '/drill', params: { type } });

  const chain: Array<{ label: string; skill: Skill; type: ExerciseType }> = [
    { label: 'Valores', skill: 'valores', type: 'value-rapid' },
    { label: 'Pares', skill: 'pares', type: 'cancel-pair' },
    { label: 'Corrida', skill: 'ronda', type: 'count-round' },
    { label: 'Mazo', skill: 'mazo', type: 'count-shoe' },
  ];
  let unlocked = true;
  const nodes: Node[] = chain.map((item) => {
    const done = isSkillDone(mastery[item.skill]);
    const node: Node = !unlocked
      ? locked(item.label)
      : done
        ? { label: item.label, state: 'done' }
        : { label: item.label, state: 'current', type: item.type };
    if (!done) unlocked = false;
    return node;
  });
  const doneCount = nodes.filter((n) => n.state === 'done').length;
  const SECTIONS: Section[] = [
    { title: 'El conteo', progress: `${doneCount} de 4`, nodes },
    ...STATIC_SECTIONS,
  ];

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Camino</Text>
        {SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHead}>
              <Text style={styles.sectionTitle}>{section.title}</Text>
              <Text style={styles.sectionProgress}>{section.progress}</Text>
            </View>
            <View style={styles.row}>
              {section.nodes.map((node) => (
                <NodeTile key={node.label} node={node} onPlay={play} />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  content: { padding: 20, paddingTop: 56, paddingBottom: 32, gap: 26 },
  title: { color: colors.cream, fontSize: 34, fontWeight: '800' },
  section: { gap: 12 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  sectionTitle: { color: colors.cream, fontSize: 24, fontWeight: '800' },
  sectionProgress: { color: colors.muted, fontSize: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  nodeWrap: { width: '23%', alignItems: 'center', gap: 8 },
  nodeInner: { height: 108, justifyContent: 'center' },
  nodeDone: {
    width: 76,
    height: 108,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCheck: { color: colors.felt, fontSize: 34, fontWeight: '900' },
  nodeCurrentOuter: {
    width: 84,
    height: 116,
    borderRadius: 18,
    backgroundColor: 'rgba(245, 185, 33, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrent: {
    width: 76,
    height: 108,
    borderRadius: 14,
    backgroundColor: colors.gold,
    borderWidth: 2,
    borderColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCurrentText: { color: colors.night, fontSize: 17, fontWeight: '900' },
  nodeLabel: { color: colors.cream, fontSize: 14, textAlign: 'center' },
});
