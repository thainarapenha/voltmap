import { View, StyleSheet } from 'react-native';

export function VoltraMap() {
  return <View accessibilityLabel="Mapa disponível no aplicativo nativo" style={styles.map} />;
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
