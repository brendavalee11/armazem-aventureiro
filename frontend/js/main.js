let termoBusca = "";

function tratarErro(erro) {
  if (erro instanceof ErroApi) {
    mostrarAlerta(erro.status === 0 ? "aviso" : "erro", erro.mensagens);
  } else {
    mostrarAlerta("erro", ["Algo inesperado aconteceu na tela. Recarregue a página e tente de novo."]);
  }
}

async function carregarTipos() {
  try {
    popularTipos(await api.listarTipos());
  } catch (erro) {
    popularTipos([]);
    tratarErro(erro);
  }
}

async function carregarItens() {
  try {
    renderizarTabela(await api.listarItens(termoBusca), iniciarEdicao, excluirItem);
  } catch (erro) {
    renderizarTabela([], iniciarEdicao, excluirItem);
    tratarErro(erro);
  }
}

function iniciarEdicao(item) {
  esconderAlerta();
  abrirFormulario(item);
}

async function excluirItem(item) {
  if (!window.confirm('Retirar "' + item.nome + '" do livro de registros?')) {
    return;
  }
  try {
    await api.removerItem(item.id);
    mostrarAlerta("sucesso", ['"' + item.nome + '" foi retirado do livro de registros.']);
  } catch (erro) {
    tratarErro(erro);
  }
  await carregarItens();
}

async function salvarItem(evento) {
  evento.preventDefault();
  const { id, dados } = lerFormulario();
  try {
    if (id === "") {
      await api.criarItem(dados);
      mostrarAlerta("sucesso", ['"' + dados.nome + '" foi registrado no livro.']);
    } else {
      await api.atualizarItem(id, dados);
      mostrarAlerta("sucesso", ['"' + dados.nome + '" foi atualizado.']);
    }
    fecharFormulario();
    await carregarItens();
  } catch (erro) {
    tratarErro(erro);
  }
}

function buscar(evento) {
  evento.preventDefault();
  termoBusca = elemento("busca-nome").value.trim();
  esconderAlerta();
  carregarItens();
}

function limparBusca() {
  elemento("busca-nome").value = "";
  termoBusca = "";
  esconderAlerta();
  carregarItens();
}

document.addEventListener("DOMContentLoaded", () => {
  elemento("form-item").addEventListener("submit", salvarItem);
  elemento("form-busca").addEventListener("submit", buscar);
  elemento("btn-limpar-busca").addEventListener("click", limparBusca);
  elemento("btn-novo").addEventListener("click", () => {
    esconderAlerta();
    abrirFormulario(null);
  });
  elemento("btn-cancelar").addEventListener("click", () => {
    esconderAlerta();
    fecharFormulario();
  });
  carregarTipos();
  carregarItens();
});