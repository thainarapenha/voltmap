import { StyleSheet, View } from 'react-native';

export function VoltmapMap() {
  return <View accessibilityLabel="Mapa disponível no aplicativo nativo" style={styles.map} />;
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
