import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { buscarEstados, buscarMunicipios, normalizar, Estado, Municipio } from '../api';
import { Aviso, Etiqueta, cartao, cores } from '../ui';

// Mostra os estados do IBGE; ao tocar em um, mostra os municípios dele.
// Os dois modos têm um campo de busca que ignora acentos.
export default function IbgeScreen() {
  const [estados, setEstados] = useState<Estado[]>([]);
  const [escolhido, setEscolhido] = useState<Estado | null>(null);
  const [municipios, setMunicipios] = useState<Municipio[]>([]);
  const [busca, setBusca] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  // Carrega os estados quando a tela abre.
  useEffect(() => {
    carregarEstados();
  }, []);

  async function carregarEstados() {
    try {
      setErro('');
      setCarregando(true);
      setEstados(await buscarEstados());
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  // Ao tocar em um estado: busca os municípios dele.
  async function abrirEstado(estado: Estado) {
    try {
      setErro('');
      setBusca('');
      setMunicipios([]);
      setEscolhido(estado);
      setCarregando(true);
      setMunicipios(await buscarMunicipios(estado.sigla));
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  function voltar() {
    setEscolhido(null);
    setBusca('');
    setErro('');
  }

  // Lista atual (estados ou municípios) já filtrada pela busca.
  const lista: (Estado | Municipio)[] = escolhido ? municipios : estados;
  const filtrados = useMemo(
    () => lista.filter((item) => normalizar(item.nome).includes(normalizar(busca))),
    [lista, busca]
  );

  return (
    <View style={styles.tela}>
      {escolhido && (
        <View style={styles.cabecalho}>
          <Pressable onPress={voltar} style={styles.voltar} accessibilityRole="button">
            <Ionicons name="chevron-back" size={20} color={cores.azul} />
            <Text style={styles.voltarTexto}>Estados</Text>
          </Pressable>
          <Text style={styles.titulo}>{escolhido.nome}</Text>
          <Text style={styles.sub}>
            Região {escolhido.regiao.nome}
            {municipios.length > 0 && ` · ${municipios.length} municípios`}
          </Text>
        </View>
      )}

      <TextInput
        style={styles.busca}
        placeholder={escolhido ? 'Buscar município' : 'Buscar estado'}
        placeholderTextColor={cores.textoClaro}
        value={busca}
        onChangeText={setBusca}
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {carregando || erro ? (
        <Aviso
          carregando={carregando}
          erro={erro}
          aoTentarDeNovo={escolhido ? () => abrirEstado(escolhido) : carregarEstados}
        />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, paddingTop: 8, gap: 10 }}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Aviso vazio="Nada encontrado para essa busca." />}
          renderItem={({ item }) =>
            'sigla' in item ? (
              // Cartão de estado
              <Pressable
                style={({ pressed }) => [styles.item, pressed && { opacity: 0.7 }]}
                onPress={() => abrirEstado(item)}
              >
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.itemTitulo}>{item.nome}</Text>
                  <Text style={styles.itemSub}>Região {item.regiao.nome}</Text>
                </View>
                <Etiqueta texto={item.sigla} />
                <Ionicons name="chevron-forward" size={20} color={cores.textoClaro} />
              </Pressable>
            ) : (
              // Cartão de município
              <View style={styles.item}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.itemTitulo}>{item.nome}</Text>
                  <Text style={styles.itemSub}>Código IBGE: {item.id}</Text>
                </View>
              </View>
            )
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  cabecalho: { padding: 16, paddingBottom: 0, gap: 2 },
  voltar: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingVertical: 4, marginLeft: -4 },
  voltarTexto: { color: cores.azul, fontSize: 16, fontWeight: '600' },
  titulo: { fontSize: 24, fontWeight: '800', color: cores.texto, marginTop: 4 },
  sub: { fontSize: 14, color: cores.textoClaro },
  busca: {
    ...cartao,
    margin: 16,
    marginBottom: 8,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  item: { ...cartao, flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemTitulo: { fontSize: 16, fontWeight: '600', color: cores.texto },
  itemSub: { fontSize: 13, color: cores.textoClaro },
});
