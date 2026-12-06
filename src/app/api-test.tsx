import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { getStations } from '@/services/api/stations';
import type { Station, StationConnection } from '@/types/station';
import { Spacing } from '@/theme';
import { useTheme } from '@/hooks/use-theme';

const NOT_INFORMED = 'Não informado';

function displayValue(value: string | number | undefined | null) {
  return value === undefined || value === null || value === '' ? NOT_INFORMED : String(value);
}

function formatAddress(station: Station) {
  const address = station.AddressInfo;
  const lines = [address?.AddressLine1, address?.AddressLine2, address?.Town]
    .filter(Boolean)
    .join(', ');

  return lines || NOT_INFORMED;
}

function formatCoordinates(station: Station) {
  const latitude = station.AddressInfo?.Latitude;
  const longitude = station.AddressInfo?.Longitude;

  if (latitude === undefined || latitude === null || longitude === undefined || longitude === null) {
    return NOT_INFORMED;
  }

  return `${latitude}, ${longitude}`;
}

function ConnectionDetails({ connection }: { connection: StationConnection }) {
  return (
    <View style={styles.connectionRow}>
      <ThemedText type="small">
        Tipo: {displayValue(connection.ConnectionType?.Title)}
      </ThemedText>
      <ThemedText type="small">
        Potência: {connection.PowerKW === undefined ? NOT_INFORMED : `${connection.PowerKW} kW`}
      </ThemedText>
      <ThemedText type="small">
        Conectores: {displayValue(connection.Quantity)}
      </ThemedText>
    </View>
  );
}

export default function ApiTestScreen() {
  const theme = useTheme();
  const [stations, setStations] = useState<Station[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hasFetched, setHasFetched] = useState(false);

  const loadStations = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await getStations({ countrycode: 'BR', maxresults: 20 });
      setStations(result);
      setHasFetched(true);
    } catch (error) {
      setStations([]);
      setHasFetched(true);
      setErrorMessage(error instanceof Error ? error.message : 'Falha ao consultar as estações.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <ThemedText type="title" style={styles.title}>
          Diagnóstico da API
        </ThemedText>
        <ThemedText themeColor="textSecondary" style={styles.description}>
          Consulta temporária à Open Charge Map para estações no Brasil.
        </ThemedText>

        <Pressable
          disabled={isLoading}
          onPress={loadStations}
          style={({ pressed }) => [
            styles.button,
            { backgroundColor: theme.backgroundSelected },
            pressed && styles.pressed,
            isLoading && styles.disabled,
          ]}>
          {isLoading ? (
            <ActivityIndicator color={theme.text} />
          ) : (
            <ThemedText type="smallBold">{hasFetched ? 'Atualizar consulta' : 'Consultar estações'}</ThemedText>
          )}
        </Pressable>

        {isLoading && (
          <ThemedText themeColor="textSecondary" style={styles.statusMessage}>
            Consultando estações...
          </ThemedText>
        )}

        {errorMessage && (
          <ThemedView style={[styles.messageBox, { backgroundColor: '#FDECEC' }]}>
            <ThemedText type="smallBold">Erro na consulta</ThemedText>
            <ThemedText>{errorMessage}</ThemedText>
          </ThemedView>
        )}

        {hasFetched && !isLoading && !errorMessage && (
          <ThemedText type="subtitle" style={styles.resultCount}>
            {stations.length} estação{stations.length === 1 ? '' : 'ões'} recebida
            {stations.length === 1 ? '' : 's'}
          </ThemedText>
        )}

        {stations.map((station, index) => (
          <ThemedView key={`${station.ID}-${index}`} type="backgroundElement" style={styles.card}>
            <ThemedText type="subtitle" style={styles.stationTitle}>
              {displayValue(station.AddressInfo?.Title)}
            </ThemedText>
            <ThemedText type="small">ID: {displayValue(station.ID)}</ThemedText>
            <ThemedText type="small">Endereço: {formatAddress(station)}</ThemedText>
            <ThemedText type="small">
              País: {displayValue(station.AddressInfo?.Country?.Title)}
            </ThemedText>
            <ThemedText type="small">Coordenadas: {formatCoordinates(station)}</ThemedText>
            <ThemedText type="small">
              Operadora: {displayValue(station.OperatorInfo?.Title)}
            </ThemedText>
            <ThemedText type="small">
              Status: {displayValue(station.StatusType?.Title)}
            </ThemedText>
            <ThemedText type="small">
              Pontos de recarga: {displayValue(station.NumberOfPoints)}
            </ThemedText>

            {station.Connections && station.Connections.length > 0 ? (
              <View style={styles.connections}>
                <ThemedText type="smallBold">Conexões</ThemedText>
                {station.Connections.map((connection, connectionIndex) => (
                  <ConnectionDetails
                    key={`${connection.ID ?? 'connection'}-${connectionIndex}`}
                    connection={connection}
                  />
                ))}
              </View>
            ) : (
              <ThemedText type="small">Conexões: {NOT_INFORMED}</ThemedText>
            )}
          </ThemedView>
        ))}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    gap: Spacing.three,
    padding: Spacing.four,
    paddingBottom: Spacing.six,
  },
  title: {
    fontSize: 32,
    lineHeight: 40,
  },
  description: {
    lineHeight: 22,
  },
  button: {
    alignItems: 'center',
    borderRadius: Spacing.two,
    justifyContent: 'center',
    minHeight: 48,
    paddingHorizontal: Spacing.three,
  },
  pressed: {
    opacity: 0.7,
  },
  disabled: {
    opacity: 0.6,
  },
  statusMessage: {
    textAlign: 'center',
  },
  messageBox: {
    borderRadius: Spacing.two,
    gap: Spacing.one,
    padding: Spacing.three,
  },
  resultCount: {
    fontSize: 24,
    lineHeight: 32,
  },
  card: {
    borderRadius: Spacing.two,
    gap: Spacing.one,
    padding: Spacing.three,
  },
  stationTitle: {
    fontSize: 22,
    lineHeight: 28,
  },
  connections: {
    borderTopColor: '#D0D0D0',
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.one,
    marginTop: Spacing.two,
    paddingTop: Spacing.two,
  },
  connectionRow: {
    gap: Spacing.half,
  },
});
