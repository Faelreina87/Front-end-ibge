import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text } from 'react-native';
import { buscarEstados, buscarMunicipios, Estado, Municipio } from '../api';

// Mostra os estados do IBGE; ao tocar em um, mostra os municípios dele.
export default function IbgeScreen() {
  const [estados, setEstados] = useState<Estado[]>([]);
  const [escolhido, setEscolhido] = useState<Estado | null>(null);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [erro, setErro] = useState('');

  // Carrega os estados quando a tela abre.
  useEffect(() => {
    buscarEstados().then(setEstados).catch((e) => setErro(e.message));
  }, []);

  function abrirEstado(estado: Estado) {
    setEscolhido(estado);
    setMunicipios([]);
    buscarMunicipios(estado.sigla).then(setMunicipios).catch((e) => setErro(e.message));
  }

  if (erro) return <Text style={styles.erro}>{erro}</Text>;
  if (estados.length === 0) return <ActivityIndicator size="large" style={styles.centro} />;

  if (escolhido) {
    return (
      <FlatList
        data={municipios}
        keyExtractor={(m) => String(m.id)}
        ListHeaderComponent={
          <Pressable onPress={() => setEscolhido(null)} style={styles.item}>
            <Text style={styles.voltar}>‹ Voltar | {escolhido.nome}</Text>
          </Pressable>
        }
        ListEmptyComponent={<ActivityIndicator style={styles.centro} />}
        renderItem={({ item }) => (
          <Text style={styles.item}>
            {item.nome} (código {item.id})
          </Text>
        )}
      />
    );
  }

  return (
    <FlatList
      data={estados}
      keyExtractor={(e) => String(e.id)}
      renderItem={({ item }) => (
        <Pressable onPress={() => abrirEstado(item)}>
          <Text style={styles.item}>
            {item.nome} ({item.sigla}) - {item.regiao.nome}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, marginTop: 40 },
  item: { padding: 16, fontSize: 16, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#ddd' },
  voltar: { fontSize: 16, fontWeight: '700', color: '#0b4f8a' },
  erro: { color: '#b42318', padding: 24, textAlign: 'center' },
});
