// ===========================
// ESTADO DA APLICACAO
// ===========================
const API = '/api/produtos';
const API_AUTH = '/api/auth';
let token = localStorage.getItem('token');
let paginaAtual = 1;

// ===========================
// INICIALIZACAO
// ===========================
document.addEventListener('DOMContentLoaded', () => {
  atualizarUI();
  carregarProdutos();
});

// ===========================
// AUTENTICACAO
// ===========================
function mostrarLogin() {
  document.getElementById('modal-overlay').classList.add('ativo');
  document.getElementById('form-login-container').style.display = 'block';
  document.getElementById('form-registro-container').style.display = 'none';
}

function mostrarRegistro(e) {
  e.preventDefault();
  document.getElementById('form-login-container').style.display = 'none';
  document.getElementById('form-registro-container').style.display = 'block';
}

function mostrarLoginForm(e) {
  e.preventDefault();
  document.getElementById('form-login-container').style.display = 'block';
  document.getElementById('form-registro-container').style.display = 'none';
}

function fecharModal() {
  document.getElementById('modal-overlay').classList.remove('ativo');
}

async function fazerLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const senha = document.getElementById('login-senha').value;

  try {
    const res = await fetch(`${API_AUTH}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha })
    });

    if (!res.ok) {
      const data = await res.json();
      return mostrarMensagem(data.erro || 'Erro ao entrar', 'erro');
    }

    const data = await res.json();
    token = data.token;
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    fecharModal();
    atualizarUI();
    mostrarMensagem('Login realizado com sucesso!', 'sucesso');
  } catch (err) {
    mostrarMensagem('Erro de conexao', 'erro');
  }
}

async function fazerRegistro(e) {
  e.preventDefault();
  const nome = document.getElementById('reg-nome').value;
  const email = document.getElementById('reg-email').value;
  const senha = document.getElementById('reg-senha').value;

  try {
    const res = await fetch(`${API_AUTH}/registrar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, email, senha })
    });

    if (!res.ok) {
      const data = await res.json();
      return mostrarMensagem(data.erro || 'Erro ao criar conta', 'erro');
    }

    const data = await res.json();
    token = data.token;
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));
    fecharModal();
    atualizarUI();
    mostrarMensagem('Conta criada com sucesso!', 'sucesso');
  } catch (err) {
    mostrarMensagem('Erro de conexao', 'erro');
  }
}

function logout() {
  token = null;
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  atualizarUI();
  mostrarMensagem('Voce saiu da conta', 'sucesso');
}

function atualizarUI() {
  const userArea = document.getElementById('user-area');
  const painel = document.getElementById('painel-admin');

  if (token) {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    userArea.innerHTML = `
      <span class="user-info">
        <span class="material-symbols-outlined" style="font-size:20px;">person</span>
        ${usuario.nome || 'Usuario'}
      </span>
      <button class="btn btn-outline btn-sm" onclick="logout()">
        <span class="material-symbols-outlined">logout</span> Sair
      </button>
    `;
    painel.style.display = 'block';
  } else {
    userArea.innerHTML = `
      <button id="btn-mostrar-login" class="btn btn-outline" onclick="mostrarLogin()">
        <span class="material-symbols-outlined">login</span> Entrar
      </button>
    `;
    painel.style.display = 'none';
  }
}

// ===========================
// PRODUTOS
// ===========================
async function carregarProdutos(pagina) {
  if (pagina) paginaAtual = pagina;
  const lista = document.getElementById('lista-produtos');
  lista.innerHTML = '<p class="loading">Carregando produtos...</p>';

  const categoria = document.getElementById('filtro-categoria').value;
  const ordem = document.getElementById('filtro-ordem').value;

  let url = `${API}?pagina=${paginaAtual}&limite=9`;
  if (categoria) url += `&categoria=${categoria}`;
  if (ordem) url += `&ordem=${ordem}`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Erro ${res.status}`);

    const data = await res.json();

    if (data.produtos.length === 0) {
      lista.innerHTML = '<p class="vazio">Nenhum produto encontrado.</p>';
      document.getElementById('paginacao').innerHTML = '';
      return;
    }

    lista.innerHTML = data.produtos.map(p => `
      <div class="card-produto">
        <h3>${escapeHTML(p.nome)}</h3>
        ${p.descricao ? `<p class="descricao">${escapeHTML(p.descricao)}</p>` : ''}
        <p class="preco">R$ ${p.preco.toFixed(2)}</p>
        <div class="meta">
          <span class="categoria">${escapeHTML(p.categoria)}</span>
          <span class="estoque">Estoque: ${p.estoque}</span>
        </div>
        ${token ? `
          <div class="acoes">
            <button class="btn btn-danger btn-sm" onclick="deletarProduto('${p._id}')">
              <span class="material-symbols-outlined">delete</span> Excluir
            </button>
          </div>
        ` : ''}
      </div>
    `).join('');

    renderizarPaginacao(data.pagina, data.paginas);
  } catch (err) {
    lista.innerHTML = `<p class="vazio" style="color: var(--danger);">${err.message}</p>`;
  }
}

function renderizarPaginacao(atual, totalPaginas) {
  const container = document.getElementById('paginacao');
  if (totalPaginas <= 1) { container.innerHTML = ''; return; }

  let html = `<button ${atual === 1 ? 'disabled' : ''} onclick="carregarProdutos(${atual - 1})">Anterior</button>`;

  for (let i = 1; i <= totalPaginas; i++) {
    html += `<button class="${i === atual ? 'ativo' : ''}" onclick="carregarProdutos(${i})">${i}</button>`;
  }

  html += `<button ${atual === totalPaginas ? 'disabled' : ''} onclick="carregarProdutos(${atual + 1})">Proximo</button>`;
  container.innerHTML = html;
}

async function criarProduto(e) {
  e.preventDefault();
  const form = document.getElementById('form-produto');
  const dados = Object.fromEntries(new FormData(form));
  dados.preco = Number(dados.preco);
  dados.estoque = Number(dados.estoque);

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(dados)
    });

    if (!res.ok) {
      const data = await res.json();
      return mostrarMensagem(data.erro || 'Erro ao criar produto', 'erro');
    }

    form.reset();
    mostrarMensagem('Produto criado com sucesso!', 'sucesso');
    carregarProdutos(1);
  } catch (err) {
    mostrarMensagem('Erro de conexao', 'erro');
  }
}

async function deletarProduto(id) {
  if (!confirm('Tem certeza que deseja excluir este produto?')) return;

  try {
    const res = await fetch(`${API}/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });

    if (!res.ok && res.status !== 204) {
      return mostrarMensagem('Erro ao excluir produto', 'erro');
    }

    mostrarMensagem('Produto excluido!', 'sucesso');
    carregarProdutos();
  } catch (err) {
    mostrarMensagem('Erro de conexao', 'erro');
  }
}

// ===========================
// UTILIDADES
// ===========================
function mostrarMensagem(texto, tipo) {
  const el = document.getElementById('mensagem');
  el.textContent = texto;
  el.className = `mensagem ${tipo}`;
  el.style.display = 'flex';
  setTimeout(() => { el.style.display = 'none'; }, 4000);
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
