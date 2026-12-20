import React, { useCallback, useState } from 'react';
import { FlatList, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { listarRegistros, Registro } from '../api';
import { Aviso, Etiqueta, cartao, cores } from '../ui';

// Mostra os registros salvos no backend (GET /registros).
export default function HistoricoScreen() {
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');

  // Busca os registros. `puxando` indica que veio do gesto de puxar a lista.
  async function carregar(puxando = false) {
    try {
      setErro('');
      if (puxando) setAtualizando(true);
      setRegistros(await listarRegistros());
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  // Recarrega toda vez que a aba é aberta.
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  // Abre o ponto no aplicativo de mapas do aparelho.
  function verNoMapa(r: Registro) {
    const { latitude, longitude } = r.localizacao;
    Linking.openURL(`https://www.google.com/maps?q=${latitude},${longitude}`);
  }

  if (carregando) return <Aviso carregando />;
  if (erro && registros.length === 0) return <Aviso erro={erro} aoTentarDeNovo={() => carregar()} />;

  return (
    <FlatList
      style={styles.tela}
      data={registros}
      keyExtractor={(r) => r._id}
      contentContainerStyle={{ padding: 16, gap: 10 }}
      // Puxar a lista para baixo atualiza.
      refreshControl={<RefreshControl refreshing={atualizando} onRefresh={() => carregar(true)} />}
      ListHeaderComponent={
        registros.length > 0 ? (
          <Text style={styles.contador}>
            {registros.length} {registros.length === 1 ? 'registro salvo' : 'registros salvos'}
          </Text>
        ) : undefined
      }
      ListEmptyComponent={<Aviso vazio="Nenhum registro ainda. Capture e salve uma localização na aba Localização." />}
      renderItem={({ item }) => (
        <View style={styles.item}>
          <View style={styles.linha}>
            <Text style={styles.cidade}>{item.ibge.municipioNome}</Text>
            <Etiqueta texto={item.ibge.estadoSigla} />
          </View>
          <Text style={styles.sub}>
            {item.localizacao.latitude.toFixed(4)}, {item.localizacao.longitude.toFixed(4)}
          </Text>
          <View style={[styles.linha, { justifyContent: 'space-between' }]}>
            <Text style={styles.data}>{new Date(item.createdAt).toLocaleString('pt-BR')}</Text>
            <Pressable onPress={() => verNoMapa(item)} style={styles.mapa} accessibilityRole="link">
              <Ionicons name="map-outline" size={16} color={cores.azul} />
              <Text style={styles.mapaTexto}>Ver no mapa</Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  contador: { fontSize: 14, color: cores.textoClaro, marginBottom: 4 },
  item: { ...cartao, gap: 6 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cidade: { fontSize: 18, fontWeight: '700', color: cores.texto },
  sub: { fontSize: 14, color: cores.textoClaro },
  data: { fontSize: 12, color: cores.textoClaro },
  mapa: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  mapaTexto: { color: cores.azul, fontWeight: '600', fontSize: 14 },
});
