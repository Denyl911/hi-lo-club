import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts } from '../../src/theme';

const TITLES: Record<string, { label: string; icon: keyof typeof Feather.glyphMap }> = {
  index: { label: 'Hoy', icon: 'home' },
  practice: { label: 'Práctica', icon: 'zap' },
  guide: { label: 'Guía', icon: 'book-open' },
  profile: { label: 'Perfil', icon: 'user' },
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <View style={[styles.bar, { paddingBottom: insets.bottom + 8 }]}>
          {props.state.routes.map((route, i) => {
            const active = props.state.index === i;
            const tab = TITLES[route.name] ?? { label: route.name, icon: 'circle' as const };
            const color = active ? colors.accent : colors.textMuted;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => props.navigateToTab(route.key)}
                style={[styles.item, active && styles.itemActive]}
              >
                <Feather name={tab.icon} size={20} color={color} />
                <Text style={[styles.label, active && styles.labelActive]}>{tab.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    >
      <Tabs.Screen name="index" options={{ href: '/(tabs)' as const }} />
      <Tabs.Screen name="practice" />
      <Tabs.Screen name="guide" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bgDeep,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 4,
  },
  item: {
    flex: 1,
    minHeight: 52,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  itemActive: { backgroundColor: colors.raised },
  label: { color: colors.textMuted, fontFamily: fonts.body, fontSize: 12 },
  labelActive: { color: colors.accent, fontFamily: fonts.semibold },
});
