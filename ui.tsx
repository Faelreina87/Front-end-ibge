import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

// Cores usadas em todas as telas.
export const cores = {
  azul: '#0b4f8a',
  azulClaro: '#e5eff8',
  fundo: '#f2f5f9',
  card: '#ffffff',
  texto: '#1b2430',
  textoClaro: '#5b6675',
  borda: '#dde2ea',
  erro: '#b42318',
  sucesso: '#1a7f4b',
  sucessoClaro: '#e3f4ea',
};

// Estilo de "cartão" (caixa branca com borda arredondada), reaproveitado nas telas.
export const cartao = {
  backgroundColor: cores.card,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: cores.borda,
  padding: 16,
} as const;

// Botão padrão. Com `secundario`, fica com fundo claro.
export function Botao({
  titulo,
  onPress,
  desabilitado,
  secundario,
}: {
  titulo: string;
  onPress: () => void;
  desabilitado?: boolean;
  secundario?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.botao,
        secundario && styles.botaoSecundario,
        (pressed || desabilitado) && { opacity: 0.6 },
      ]}
    >
      <Text style={[styles.botaoTexto, secundario && { color: cores.azul }]}>{titulo}</Text>
    </Pressable>
  );
}

// Pequena etiqueta (ex.: "PE", "Nordeste").
export function Etiqueta({ texto }: { texto: string }) {
  return (
    <View style={styles.etiqueta}>
      <Text style={styles.etiquetaTexto}>{texto}</Text>
    </View>
  );
}

// Mostra o estado da tela: carregando, erro (com "Tentar de novo") ou vazio.
export function Aviso({
  carregando,
  erro,
  vazio,
  aoTentarDeNovo,
}: {
  carregando?: boolean;
  erro?: string;
  vazio?: string;
  aoTentarDeNovo?: () => void;
}) {
  return (
    <View style={styles.aviso}>
      {carregando && <ActivityIndicator size="large" color={cores.azul} />}
      {!!erro && (
        <>
          <Text style={styles.avisoErro}>{erro}</Text>
          {aoTentarDeNovo && <Botao titulo="Tentar de novo" onPress={aoTentarDeNovo} />}
        </>
      )}
      {!!vazio && <Text style={styles.avisoVazio}>{vazio}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  botao: { backgroundColor: cores.azul, paddingVertical: 14, paddingHorizontal: 20, borderRadius: 10, alignItems: 'center' },
  botaoSecundario: { backgroundColor: cores.azulClaro },
  botaoTexto: { color: '#fff', fontWeight: '700', fontSize: 16 },
  etiqueta: { backgroundColor: cores.azulClaro, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  etiquetaTexto: { color: cores.azul, fontSize: 12, fontWeight: '700' },
  aviso: { padding: 32, alignItems: 'center', gap: 16 },
  avisoErro: { color: cores.erro, textAlign: 'center', fontSize: 15 },
  avisoVazio: { color: cores.textoClaro, textAlign: 'center', fontSize: 15 },
});
