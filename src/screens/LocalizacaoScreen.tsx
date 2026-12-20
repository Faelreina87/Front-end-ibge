import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { buscarEstados, buscarMunicipios, normalizar, salvarRegistro, Registro } from '../api';

type Dados = Pick<Registro, 'localizacao' | 'ibge'>;

// Pega o GPS, descobre o município no IBGE e salva no backend.
export default function LocalizacaoScreen() {
  const [dados, setDados] = useState<Dados | null>(null);
  const [msg, setMsg] = useState('');

  // Passo 1: permissão -> GPS -> cidade/estado -> códigos do IBGE.
  async function capturar() {
    try {
      setDados(null);
      setMsg('Buscando localização...');

      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') throw new Error('Permissão de localização negada.');

      const { coords } = await Location.getCurrentPositionAsync({});
      const [endereco] = await Location.reverseGeocodeAsync(coords); // coordenadas -> cidade/estado

      // Procura o estado e o município na API do IBGE para pegar os códigos oficiais.
      const regiao = normalizar(endereco?.region ?? '');
      const cidade = normalizar(endereco?.city ?? endereco?.subregion ?? '');
      const estado = (await buscarEstados()).find(
        (e) => normalizar(e.nome) === regiao || normalizar(e.sigla) === regiao
      );
      const municipio = estado && (await buscarMunicipios(estado.sigla)).find((m) => normalizar(m.nome) === cidade);
      if (!estado || !municipio) throw new Error('Não consegui identificar o município.');

      setDados({
        localizacao: { latitude: coords.latitude, longitude: coords.longitude },
        ibge: {
          estadoId: estado.id,
          estadoSigla: estado.sigla,
          estadoNome: estado.nome,
          municipioId: municipio.id,
          municipioNome: municipio.nome,
        },
      });
      setMsg('');
    } catch (e: any) {
      setMsg(e.message);
    }
  }

  // Passo 2: envia para o backend (POST /registros).
  async function salvar() {
    try {
      await salvarRegistro(dados!);
      setDados(null);
      setMsg('Salvo! Veja na aba Histórico.');
    } catch (e: any) {
      setMsg('Erro ao salvar: ' + e.message);
    }
  }

  return (
    <View style={styles.tela}>
      <Button title="Capturar minha localização" onPress={capturar} />
      {msg !== '' && <Text style={styles.msg}>{msg}</Text>}

      {dados && (
        <View style={styles.card}>
          <Text style={styles.cidade}>
            {dados.ibge.municipioNome} - {dados.ibge.estadoSigla}
          </Text>
          <Text>Código IBGE: {dados.ibge.municipioId}</Text>
          <Text>Latitude: {dados.localizacao.latitude.toFixed(5)}</Text>
          <Text>Longitude: {dados.localizacao.longitude.toFixed(5)}</Text>
          <Button title="Salvar no servidor" onPress={salvar} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, padding: 16 },
  msg: { marginTop: 16, fontSize: 15 },
  card: { marginTop: 24, padding: 16, gap: 6, backgroundColor: '#fff', borderRadius: 8 },
  cidade: { fontSize: 20, fontWeight: '700' },
});
