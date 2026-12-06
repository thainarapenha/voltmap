import Mapbox from '@rnmapbox/maps';
import { StyleSheet } from 'react-native';

const mapboxAccessToken = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;

if (mapboxAccessToken) {
  Mapbox.setAccessToken(mapboxAccessToken);
}

export function VoltraMap() {
  return (
    <Mapbox.MapView
      style={styles.map}
      styleURL={Mapbox.StyleURL.Street}
      scrollEnabled
      zoomEnabled
      rotateEnabled
      attributionEnabled
      logoEnabled>
      <Mapbox.Camera centerCoordinate={[-51.9253, -14.235]} zoomLevel={3.3} />
    </Mapbox.MapView>
  );
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
