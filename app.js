let usuarioLogado = null; // Estado inicial: null para não logado
let paginaAtual = 1;
let categoriaFiltro = '';
// Variáveis para simular dados do perfil
let qtdReceitasUsuario = 0;
let totalPorcoesUsuario = 0;

// Seletores do DOM
const feed = document.querySelector('.feed');
const paginaSpan = document.getElementById('paginaAtual');
const btnAnterior = document.getElementById('btnAnterior');
const btnProximo = document.getElementById('btnProximo');
const filtroBtns = document.querySelectorAll('.filtro-btn');
const btnPublicar = document.getElementById('btnPublicar');
const nomeUsuarioSpan = document.getElementById('nomeUsuario');
const qtdReceitasSpan = document.getElementById('qtdReceitas');
const totalPorcoesSpan = document.getElementById('totalPorcoes');

const modalLogin = document.getElementById('modalLogin');
const modalPublicar = document.getElementById('modalPublicar');

// Elementos dos Modais
const erroLoginP = document.getElementById('erroLogin');
const emailLoginInput = document.getElementById('emailLogin');
const senhaLoginInput = document.getElementById('senhaLogin');

// Objeto para armazenar as receitas publicadas (simulação de "banco de dados")
const receitasPublicadas = [];

// ---------- FUNÇÕES ESSENCIAIS ----------

/**
 * Cria o cartão de receita completo usando a estrutura HTML aprimorada.
 * @param {Object} r - Dados da receita.
 */
function criarReceitaCard(r) {
    const card = document.createElement('article');
    card.classList.add('receita');
    card.setAttribute('aria-labelledby', `titulo-receita-${r.id || Date.now()}`); // ID único
    
    // Garantir que todos os campos numéricos tenham valor para exibição
    const tempoPreparo = r.tempoPreparo || 30;
    const tempoCozimento = r.tempoCozimento || 45;
    const rendimento = r.rendimento || 4;

    card.innerHTML = `
        <header class="receita-header">
            <img src="assets/user.png" alt="Foto de Perfil do Autor" class="perfil-img">
            <h3 class="titulo-receita" id="titulo-receita-${r.id || Date.now()}">${r.titulo}</h3>
        </header>
        <img src="assets/receita.jpg" alt="Foto da Receita" class="foto-receita">
        <p>Categoria: <strong>${r.categoria}</strong></p>
        <p>Tempo: Preparo: ${tempoPreparo} min | Cozimento: ${tempoCozimento} min | Rendimento: ${rendimento} porções</p>
        <div class="interacoes">
            <button class="like" aria-label="Curtir receita">
                <img src="assets/favorito.svg" alt="Curtir" class="icon-like">
                <span class="like-count" aria-live="off">${r.likes || 0}</span>
            </button>
            <button class="avaliacao" aria-label="Avaliar receita">
                <img src="assets/avaliacao.svg" alt="Avaliar" class="icon-avaliacao">
                <span class="avaliacao-count" aria-live="off">${r.avaliacoes || 0}</span>
            </button>
        </div>
        <div class="receita-descricao">
            <p>${r.descricao.substring(0, 100)}...</p> </div>
    `;
    return card;
}

/**
 * Atualiza o estado visual do perfil do usuário.
 */
function atualizarPerfil() {
    if (usuarioLogado) {
        nomeUsuarioSpan.innerText = usuarioLogado.nome;
        btnPublicar.disabled = false;
        btnPublicar.setAttribute('aria-disabled', 'false');
    } else {
        nomeUsuarioSpan.innerText = 'Visitante';
        btnPublicar.disabled = true;
        btnPublicar.setAttribute('aria-disabled', 'true');
    }
    qtdReceitasSpan.innerText = qtdReceitasUsuario;
    totalPorcoesSpan.innerText = totalPorcoesUsuario;
}

/**
 * Simula o carregamento de receitas (filtragem e paginação).
 */
function carregarReceitas() {
    // Simulação de 10 receitas base, mais as publicadas pelo usuário
    const receitasBase = Array.from({ length: 10 }, (_, i) => ({ 
        id: i + 1,
        titulo: `Receita Base Deliciosa ${i + 1}`,
        categoria: ['Entradas', 'Prato Principal', 'Sobremesas'][i % 3],
        descricao: 'Esta é uma descrição padrão de uma receita. Ingredientes e modo de preparo devem ser mais detalhados.',
        autor: 'Chef Culinari',
        likes: Math.floor(Math.random() * 50),
        avaliacoes: Math.floor(Math.random() * 20),
        tempoPreparo: 20 + i * 5,
        tempoCozimento: 10 + i * 5,
        rendimento: 2 + i % 5
    }));

    // Combina receitas base e publicadas
    const todasReceitas = [...receitasPublicadas, ...receitasBase];
    
    // 1. Filtragem
    const receitasFiltradas = categoriaFiltro
        ? todasReceitas.filter(r => r.categoria === categoriaFiltro)
        : todasReceitas;

    // 2. Paginação (4 receitas por página)
    const receitasPorPagina = 4;
    const inicio = (paginaAtual - 1) * receitasPorPagina;
    const fim = inicio + receitasPorPagina;
    const receitasPaginadas = receitasFiltradas.slice(inicio, fim);
    const totalPaginas = Math.ceil(receitasFiltradas.length / receitasPorPagina);

    feed.innerHTML = '';
    
    // Renderiza as receitas
    if (receitasPaginadas.length === 0) {
        feed.innerHTML = '<p class="aviso-feed">Nenhuma receita encontrada nesta categoria ou página.</p>';
    } else {
        receitasPaginadas.forEach(receita => {
            feed.appendChild(criarReceitaCard(receita));
        });
    }

    // 3. Atualiza Paginação
    paginaSpan.innerText = paginaAtual;
    btnAnterior.disabled = paginaAtual === 1;
    btnProximo.disabled = paginaAtual >= totalPaginas;
}

/**
 * Valida o formulário de publicação.
 */
function validarFormularioPublicacao(titulo, categoria, descricao, preparo, cozimento, rendimento) {
    if (!titulo.trim()) return 'O título da receita é obrigatório.';
    if (!categoria) return 'Selecione uma categoria.';
    if (descricao.trim().length < 20) return 'A descrição deve ter pelo menos 20 caracteres.';
    if (preparo <= 0) return 'O tempo de preparo deve ser maior que zero.';
    if (rendimento <= 0) return 'O rendimento deve ser maior que zero.';
    // Cozimento pode ser 0, mas deve ser um número não negativo
    if (cozimento < 0) return 'O tempo de cozimento não pode ser negativo.'; 
    return null; // Retorna null se tudo estiver OK
}

// ---------- EVENT LISTENERS SETUP ----------

function setupEventListeners() {
    // Fechar Modais ao clicar no X ou fora
    document.querySelectorAll('.modal .close').forEach(el => {
        el.addEventListener('click', () => {
            el.closest('.modal').style.display = 'none';
        });
    });

    window.addEventListener('click', (event) => {
        if (event.target === modalLogin) { modalLogin.style.display = 'none'; }
        if (event.target === modalPublicar) { modalPublicar.style.display = 'none'; }
    });

    // Login
    document.getElementById('btnLogin').addEventListener('click', () => {
        erroLoginP.innerText = '';
        const email = emailLoginInput.value;
        const senha = senhaLoginInput.value;

        if (!email || !senha) {
            erroLoginP.innerText = 'Email e senha são obrigatórios.';
            return;
        }

        // SIMULAÇÃO DE LOGIN BEM SUCEDIDO
        // Você adicionaria aqui a lógica de API (fetch)
        usuarioLogado = { nome: email.split('@')[0].toUpperCase(), id: 1 };
        
        atualizarPerfil();
        modalLogin.style.display = 'none';
        emailLoginInput.value = ''; // Limpar campos
        senhaLoginInput.value = '';
    });

    // Cancelar Login
    document.getElementById('btnCancelar').addEventListener('click', () => {
        modalLogin.style.display = 'none';
        emailLoginInput.value = ''; 
        senhaLoginInput.value = '';
        erroLoginP.innerText = ''; 
    });

    // Abrir Modal de Publicação
    btnPublicar.addEventListener('click', () => {
        if (!usuarioLogado) { modalLogin.style.display = 'block'; return; }
        modalPublicar.style.display = 'block';
    });

    // Salvar Receita
    document.getElementById('btnSalvarReceita').addEventListener('click', () => {
        const titulo = document.getElementById('tituloReceita').value;
        const categoria = document.getElementById('categoriaReceita').value;
        const descricao = document.getElementById('descricaoReceita').value;
        const preparo = parseInt(document.getElementById('tempoPreparo').value) || 0;
        const cozimento = parseInt(document.getElementById('tempoCozimento').value) || 0;
        const rendimento = parseInt(document.getElementById('rendimento').value) || 0;

        const erro = validarFormularioPublicacao(titulo, categoria, descricao, preparo, cozimento, rendimento);
        if (erro) {
            alert(`Erro na publicação: ${erro}`);
            return;
        }

        const novaReceita = {
            id: Date.now(),
            titulo,
            categoria,
            descricao,
            tempoPreparo: preparo,
            tempoCozimento: cozimento,
            rendimento: rendimento,
            autor: usuarioLogado.nome,
            likes: 0,
            avaliacoes: 0
        };
        
        receitasPublicadas.unshift(novaReceita); // Adiciona ao início da lista
        qtdReceitasUsuario++;
        totalPorcoesUsuario += rendimento;

        // Limpa e fecha modal
        document.getElementById('tituloReceita').value = '';
        document.getElementById('categoriaReceita').value = '';
        document.getElementById('descricaoReceita').value = '';
        document.getElementById('tempoPreparo').value = '';
        document.getElementById('tempoCozimento').value = '';
        document.getElementById('rendimento').value = '';
        modalPublicar.style.display = 'none';
        
        atualizarPerfil();
        carregarReceitas(); // Recarrega o feed para mostrar a nova receita
    });

    // Filtros
    filtroBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            categoriaFiltro = btn.dataset.categoria;
            filtroBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            paginaAtual = 1;
            carregarReceitas();
        });
    });

    // Paginação
    btnAnterior.addEventListener('click', () => {
        if (paginaAtual > 1) { paginaAtual--; carregarReceitas(); }
    });
    btnProximo.addEventListener('click', () => { paginaAtual++; carregarReceitas(); });

    // Interações no Feed (Curtir/Avaliar)
    feed.addEventListener('click', (e) => {
        // CURTIR
        if (e.target.closest('.like')) {
            const likeButton = e.target.closest('.like');
            const countSpan = likeButton.querySelector('.like-count');
            const isLiked = likeButton.classList.toggle('active');

            let currentCount = parseInt(countSpan.textContent) || 0;
            countSpan.textContent = isLiked ? currentCount + 1 : currentCount - 1;
            
            // Pequena animação
            const icon = likeButton.querySelector('.icon-like');
            icon.style.transform = 'scale(1.4)';
            setTimeout(() => { icon.style.transform = 'scale(1)'; }, 200);
        }

        // AVALIAR
        if (e.target.closest('.avaliacao')) {
            const avaliacaoButton = e.target.closest('.avaliacao');
            const countSpan = avaliacaoButton.querySelector('.avaliacao-count');
            
            const comentario = prompt("Digite sua avaliação (mínimo 3 caracteres):");
            if (comentario && comentario.length > 2) {
                countSpan.textContent = (parseInt(countSpan.textContent) || 0) + 1;
            } else if (comentario !== null) { // Evita alertar se o usuário clicou em Cancelar
                alert("Comentário inválido! Deve ter pelo menos 3 caracteres.");
            }
        }
    });
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    atualizarPerfil();
    carregarReceitas(); // Carrega o feed inicial
});