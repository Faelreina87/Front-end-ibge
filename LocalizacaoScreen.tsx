import React, { useState } from 'react';
import { ActivityIndicator, Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { buscarEstados, buscarMunicipios, normalizar, salvarRegistro, NovoRegistro } from '../api';
import { Botao, Etiqueta, cartao, cores } from '../ui';

// Pega o GPS, descobre o município no IBGE e salva no backend.
export default function LocalizacaoScreen() {
  const navigation = useNavigation<any>();
  const [dados, setDados] = useState<NovoRegistro | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [erro, setErro] = useState('');
  const [semPermissao, setSemPermissao] = useState(false);

  // Passo 1: permissão -> GPS -> cidade/estado -> códigos do IBGE.
  async function capturar() {
    try {
      setErro('');
      setSalvo(false);
      setSemPermissao(false);
      setDados(null);
      setCarregando(true);

      // 1) Permissão de localização
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setSemPermissao(true);
        throw new Error('Precisamos da permissão de localização para continuar.');
      }

      // 2) Coordenadas do GPS (se o GPS demorar ou falhar, usa a última posição conhecida)
      let posicao: Location.LocationObject | null = null;
      try {
        posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      } catch {
        posicao = await Location.getLastKnownPositionAsync();
      }
      if (!posicao) throw new Error('Não consegui obter o GPS. Ligue a localização do aparelho e tente de novo.');
      const { latitude, longitude } = posicao.coords;

      // 3) Coordenadas -> cidade/estado (geocodificação reversa)
      const [endereco] = await Location.reverseGeocodeAsync({ latitude, longitude });
      const regiao = normalizar(endereco?.region ?? '');
      const candidatos = [endereco?.city, endereco?.subregion, endereco?.district]
        .filter(Boolean)
        .map((nome) => normalizar(nome as string));

      // 4) Procura o estado e o município na API do IBGE para pegar os códigos oficiais
      const estados = await buscarEstados();
      const estado =
        estados.find((e) => normalizar(e.nome) === regiao || normalizar(e.sigla) === regiao) ??
        // Plano B: o nome do estado aparece dentro do texto (começando pelos nomes maiores,
        // para "Mato Grosso do Sul" não ser confundido com "Mato Grosso").
        [...estados].sort((a, b) => b.nome.length - a.nome.length).find((e) => regiao.includes(normalizar(e.nome)));
      if (!estado) throw new Error('Não consegui identificar o seu estado.');

      const municipios = await buscarMunicipios(estado.sigla);
      const municipio = municipios.find((m) => candidatos.includes(normalizar(m.nome)));
      if (!municipio) throw new Error('Não consegui identificar o seu município. Tente de novo em outro local.');

      setDados({
        localizacao: { latitude, longitude },
        ibge: {
          estadoId: estado.id,
          estadoSigla: estado.sigla,
          estadoNome: estado.nome,
          municipioId: municipio.id,
          municipioNome: municipio.nome,
        },
      });
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  // Passo 2: envia para o backend (POST /registros).
  async function salvar() {
    if (!dados) return;
    try {
      setErro('');
      setCarregando(true);
      await salvarRegistro(dados);
      setSalvo(true);
      setDados(null);
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  return (
    <ScrollView style={styles.tela} contentContainerStyle={{ padding: 16, gap: 16 }}>
      {/* Explicação + botão principal */}
      <View style={[styles.card, { gap: 12 }]}>
        <Ionicons name="navigate-circle-outline" size={40} color={cores.azul} />
        <Text style={styles.titulo}>Onde você está?</Text>
        <Text style={styles.texto}>
          Vamos ler o GPS do seu aparelho, descobrir o município no IBGE e salvar no servidor.
        </Text>
        <Botao titulo="Capturar minha localização" onPress={capturar} desabilitado={carregando} />
      </View>

      {carregando && <ActivityIndicator size="large" color={cores.azul} />}

      {/* Erro (com atalho para as configurações quando a permissão foi negada) */}
      {!!erro && (
        <View style={[styles.card, { gap: 12 }]}>
          <Text style={styles.erro}>{erro}</Text>
          {semPermissao && <Botao titulo="Abrir configurações" secundario onPress={() => Linking.openSettings()} />}
        </View>
      )}

      {/* Resultado da captura */}
      {dados && (
        <View style={[styles.card, { gap: 8 }]}>
          <Etiqueta texto="Município identificado" />
          <Text style={styles.cidade}>{dados.ibge.municipioNome}</Text>
          <Text style={styles.texto}>
            {dados.ibge.estadoNome} ({dados.ibge.estadoSigla}) · código IBGE {dados.ibge.municipioId}
          </Text>
          <Text style={styles.coord}>
            {dados.localizacao.latitude.toFixed(5)}, {dados.localizacao.longitude.toFixed(5)}
          </Text>
          <View style={{ marginTop: 8 }}>
            <Botao titulo="Salvar no servidor" onPress={salvar} desabilitado={carregando} />
          </View>
        </View>
      )}

      {/* Confirmação depois de salvar */}
      {salvo && (
        <View style={[styles.card, styles.cardSucesso, { gap: 12 }]}>
          <Text style={styles.sucesso}>✓ Salvo com sucesso!</Text>
          <Botao titulo="Ver no histórico" secundario onPress={() => navigation.navigate('Histórico')} />
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  card: { ...cartao },
  cardSucesso: { backgroundColor: cores.sucessoClaro, borderColor: cores.sucesso },
  titulo: { fontSize: 22, fontWeight: '800', color: cores.texto },
  texto: { fontSize: 15, color: cores.textoClaro, lineHeight: 21 },
  cidade: { fontSize: 26, fontWeight: '800', color: cores.texto },
  coord: { fontSize: 14, color: cores.textoClaro, fontVariant: ['tabular-nums'] },
  erro: { color: cores.erro, fontSize: 15, lineHeight: 21 },
  sucesso: { color: cores.sucesso, fontSize: 18, fontWeight: '700' },
});
