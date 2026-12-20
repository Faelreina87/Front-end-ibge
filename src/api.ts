// URL do backend (vem do arquivo .env) e da API pública do IBGE.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
const IBGE = 'https://servicodados.ibge.gov.br/api/v1/localidades';

// Tipos dos dados usados no app.
export type Estado = { id: number; sigla: string; nome: string; regiao: { nome: string } };
export type Municipio = { id: number; nome: string };
export type Registro = {
  _id: string;
  createdAt: string;
  localizacao: { latitude: number; longitude: number };
  ibge: { estadoId: number; estadoSigla: string; estadoNome: string; municipioId: number; municipioNome: string };
};
export type NovoRegistro = Pick<Registro, 'localizacao' | 'ibge'>;

// Faz a requisição e devolve o JSON. Se algo der errado, lança um erro com
// uma mensagem em português que pode ser mostrada direto para o usuário.
async function pedir<T>(url: string, opcoes?: RequestInit): Promise<T> {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 15000); // desiste depois de 15 s

  try {
    const resposta = await fetch(url, { ...opcoes, signal: controle.signal });
    if (!resposta.ok) throw new Error(`O servidor respondeu com erro ${resposta.status}.`);
    return await resposta.json();
  } catch (e: any) {
    if (e.name === 'AbortError') throw new Error('A conexão demorou demais. Tente de novo.');
    if (e instanceof TypeError) throw new Error('Sem conexão. Confira a internet e a URL do backend (.env).');
    if (e instanceof SyntaxError) throw new Error('O endereço respondeu, mas não é a API. A porta 3000 está pública?');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// --- API do IBGE ---
export const buscarEstados = () => pedir<Estado[]>(`${IBGE}/estados?orderBy=nome`);
export const buscarMunicipios = (uf: string) => pedir<Municipio[]>(`${IBGE}/estados/${uf}/municipios?orderBy=nome`);

// --- Backend ---
// GET /registros: lista o histórico salvo.
export const listarRegistros = () => pedir<Registro[]>(`${API_URL}/registros`);

// POST /registros: salva a localização + dados do IBGE.
export const salvarRegistro = (dados: NovoRegistro) =>
  pedir<Registro>(`${API_URL}/registros`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });

// Tira acentos e deixa minúsculo, para comparar "São Paulo" com "sao paulo".
export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
