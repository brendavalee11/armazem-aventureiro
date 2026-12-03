const API_BASE = "http://localhost:8080";

class ErroApi extends Error {
  constructor(status, mensagens) {
    super(mensagens[0]);
    this.status = status;
    this.mensagens = mensagens;
  }
}

async function requisitar(caminho, opcoes = {}) {
  const config = { ...opcoes };
  if (config.body) {
    config.headers = { "Content-Type": "application/json" };
  }
  let resposta;
  try {
    resposta = await fetch(API_BASE + caminho, config);
  } catch (erro) {
    throw new ErroApi(0, ["Não foi possível falar com o armazém. Confira se a API está ligada em " + API_BASE + "."]);
  }
  if (resposta.status === 204) {
    return null;
  }
  let corpo = null;
  try {
    corpo = await resposta.json();
  } catch (erro) {
    corpo = null;
  }
  if (!resposta.ok) {
    const temMensagens = corpo && Array.isArray(corpo.mensagens) && corpo.mensagens.length > 0;
    const mensagens = temMensagens ? corpo.mensagens : ["O armazém respondeu com um erro inesperado (código " + resposta.status + ")."];
    throw new ErroApi(resposta.status, mensagens);
  }
  return corpo;
}

const api = {
  listarItens(nome) {
    const consulta = nome ? "?nome=" + encodeURIComponent(nome) : "";
    return requisitar("/api/itens" + consulta);
  },
  criarItem(item) {
    return requisitar("/api/itens", { method: "POST", body: JSON.stringify(item) });
  },
  atualizarItem(id, item) {
    return requisitar("/api/itens/" + id, { method: "PUT", body: JSON.stringify(item) });
  },
  removerItem(id) {
    return requisitar("/api/itens/" + id, { method: "DELETE" });
  },
  listarTipos() {
    return requisitar("/api/tipos");
  }
};