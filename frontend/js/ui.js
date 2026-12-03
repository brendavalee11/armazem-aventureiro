const ROTULOS_RARIDADE = {
  COMUM: "Comum",
  INCOMUM: "Incomum",
  RARO: "Raro",
  EPICO: "Épico",
  LENDARIO: "Lendário"
};
const formatadorPreco = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
let temporizadorAlerta = null;

function elemento(id) {
  return document.getElementById(id);
}

function mostrarAlerta(tipo, mensagens) {
  const caixa = elemento("alerta");
  clearTimeout(temporizadorAlerta);
  caixa.className = "alerta " + tipo;
  caixa.replaceChildren();
  if (mensagens.length === 1) {
    caixa.textContent = mensagens[0];
  } else {
    const lista = document.createElement("ul");
    mensagens.forEach((mensagem) => {
      const linha = document.createElement("li");
      linha.textContent = mensagem;
      lista.appendChild(linha);
    });
    caixa.appendChild(lista);
  }
  if (tipo === "sucesso") {
    temporizadorAlerta = setTimeout(esconderAlerta, 4000);
  }
}

function esconderAlerta() {
  const caixa = elemento("alerta");
  caixa.className = "alerta oculto";
  caixa.replaceChildren();
}

function criarCelula(texto, classe) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  if (classe) {
    celula.className = classe;
  }
  return celula;
}

function criarBotao(texto, classe, aoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.textContent = texto;
  botao.className = classe;
  botao.addEventListener("click", aoClicar);
  return botao;
}

function renderizarTabela(itens, aoEditar, aoExcluir) {
  const corpo = elemento("corpo-tabela");
  corpo.replaceChildren();
  itens.forEach((item) => {
    const linha = document.createElement("tr");
    linha.appendChild(criarCelula(item.nome));
    linha.appendChild(criarCelula(item.tipo ? item.tipo.nome : "-"));
    
    const celulaRaridade = document.createElement("td");
    const selo = document.createElement("span");
    selo.className = "selo raridade-" + String(item.raridade).toLowerCase();
    selo.textContent = ROTULOS_RARIDADE[item.raridade] || item.raridade;
    celulaRaridade.appendChild(selo);
    linha.appendChild(celulaRaridade);
    
    linha.appendChild(criarCelula(formatadorPreco.format(item.preco), "num"));
    linha.appendChild(criarCelula(item.nivelMinimo === null ? "-" : item.nivelMinimo, "num"));
    
    const celulaAcoes = document.createElement("td");
    celulaAcoes.className = "acoes";
    celulaAcoes.appendChild(criarBotao("Editar", "secundario", () => aoEditar(item)));
    celulaAcoes.appendChild(criarBotao("Excluir", "perigo", () => aoExcluir(item)));
    linha.appendChild(celulaAcoes);
    
    corpo.appendChild(linha);
  });
  elemento("mensagem-vazia").classList.toggle("oculto", itens.length > 0);
  elemento("tabela-itens").classList.toggle("oculto", itens.length === 0);
}

function popularTipos(tipos) {
  const seletor = elemento("item-tipo");
  seletor.replaceChildren();
  const padrao = document.createElement("option");
  padrao.value = "";
  padrao.textContent = "Selecione o tipo";
  seletor.appendChild(padrao);
  tipos.forEach((tipo) => {
    const opcao = document.createElement("option");
    opcao.value = tipo.id;
    opcao.textContent = tipo.nome;
    seletor.appendChild(opcao);
  });
}

function abrirFormulario(item) {
  elemento("form-item").reset();
  elemento("item-id").value = "";
  elemento("titulo-form").textContent = "Nova mercadoria";
  if (item) {
    elemento("titulo-form").textContent = "Editar mercadoria";
    elemento("item-id").value = item.id;
    elemento("item-nome").value = item.nome;
    elemento("item-tipo").value = item.tipo ? item.tipo.id : "";
    elemento("item-raridade").value = item.raridade;
    elemento("item-preco").value = item.preco;
    elemento("item-nivel").value = item.nivelMinimo === null ? "" : item.nivelMinimo;
  }
  elemento("painel-form").classList.remove("oculto");
  elemento("item-nome").focus();
}

function fecharFormulario() {
  elemento("painel-form").classList.add("oculto");
  elemento("form-item").reset();
  elemento("item-id").value = "";
}

function lerFormulario() {
  const idTipo = elemento("item-tipo").value;
  const preco = elemento("item-preco").value;
  const nivel = elemento("item-nivel").value;
  const raridade = elemento("item-raridade").value;
  return {
    id: elemento("item-id").value,
    dados: {
      nome: elemento("item-nome").value.trim(),
      raridade: raridade === "" ? null : raridade,
      preco: preco === "" ? null : Number(preco),
      nivelMinimo: nivel === "" ? null : Number(nivel),
      tipo: idTipo === "" ? null : { id: Number(idTipo) }
    }
  };
}