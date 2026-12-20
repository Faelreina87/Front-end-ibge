import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { listarRegistros, Registro } from '../api';

// Mostra os registros salvos no backend (GET /registros).
export default function HistoricoScreen() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [erro, setErro] = useState('');

  function carregar() {
    setErro('');
    listarRegistros().then(setRegistros).catch((e) => setErro(e.message));
  }

  // Recarrega toda vez que a aba é aberta.
  useFocusEffect(useCallback(carregar, []));

  return (
    <FlatList
      data={registros}
      keyExtractor={(r) => r._id}
      // Puxar a lista para baixo atualiza.
      refreshControl={<RefreshControl refreshing={false} onRefresh={carregar} />}
      ListHeaderComponent={erro ? <Text style={styles.erro}>{erro}</Text> : undefined}
      ListEmptyComponent={erro ? undefined : <Text style={styles.vazio}>Nenhum registro salvo ainda.</Text>}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <Text style={styles.cidade}>
            {item.ibge.municipioNome} - {item.ibge.estadoSigla}
          </Text>
          <Text>
            Lat {item.localizacao.latitude.toFixed(4)} | Long {item.localizacao.longitude.toFixed(4)}
          </Text>
          <Text style={styles.data}>{new Date(item.createdAt).toLocaleString('pt-BR')}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  item: { padding: 16, gap: 4, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#ddd' },
  cidade: { fontSize: 17, fontWeight: '700' },
  data: { fontSize: 12, color: '#666' },
  vazio: { textAlign: 'center', padding: 32, color: '#666' },
  erro: { color: '#b42318', padding: 16, textAlign: 'center' },
});
