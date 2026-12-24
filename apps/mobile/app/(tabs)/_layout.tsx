import { Pressable, Text, View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { colors } from '../../src/theme';

const TITLES: Record<string, string> = {
  index: 'Hoy',
  practice: 'Práctica',
  guide: 'Guía',
  profile: 'Perfil',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <View style={styles.bar}>
          {props.state.routes.map((route, i) => {
            const active = props.state.index === i;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => props.navigateToTab(route.key)}
                style={[styles.item, active && styles.itemActive]}
              >
                <Text style={[styles.label, active && styles.labelActive]}>
                  {TITLES[route.name] ?? route.name}
                </Text>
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
    backgroundColor: colors.night,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 14,
    gap: 4,
  },
  item: {
    flex: 1,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemActive: { backgroundColor: colors.nightRaised },
  label: { color: colors.muted, fontSize: 16, fontWeight: '700' },
  labelActive: { color: colors.gold },
});
