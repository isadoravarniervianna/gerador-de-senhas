(function() {
    // Elementos DOM
    const senhaInput = document.getElementById('senha');
    const btnCopiar = document.getElementById('btnCopiar');
    const btnGerar = document.getElementById('gerarBtn');
    const tamanhoSlider = document.getElementById('tamanho');
    const tamanhoValor = document.getElementById('tamanhoValor');
    const maiusculasCb = document.getElementById('maiusculas');
    const minusculasCb = document.getElementById('minusculas');
    const numerosCb = document.getElementById('numeros');
    const especiaisCb = document.getElementById('especiais');
    const forcaBarra = document.getElementById('forcaBarra');
    const forcaTexto = document.getElementById('forcaTexto');

    // Conjuntos de caracteres
    const CHARS = {
        maiusculas: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        minusculas: 'abcdefghijklmnopqrstuvwxyz',
        numeros: '0123456789',
        especiais: '!@#$%^&*()_+-=[]{}|;:,.<>?/'
    };

    // Estado atual da senha
    let senhaAtual = '';

    // Atualiza o valor exibido do comprimento
    tamanhoSlider.addEventListener('input', function() {
        tamanhoValor.textContent = this.value;
    });

    // Função principal para gerar senha
    function gerarSenha() {
        // Coleta de opções
        const comprimento = parseInt(tamanhoSlider.value, 10);
        const incluirMaiusculas = maiusculasCb.checked;
        const incluirMinusculas = minusculasCb.checked;
        const incluirNumeros = numerosCb.checked;
        const incluirEspeciais = especiaisCb.checked;

        // Validação: pelo menos um conjunto deve estar ativo
        if (!incluirMaiusculas && !incluirMinusculas && !incluirNumeros && !incluirEspeciais) {
            // Se nenhum estiver marcado, ativa minúsculas por padrão
            minusculasCb.checked = true;
            alert('Selecione pelo menos uma opção de caracteres. Ativando minúsculas automaticamente.');
            return gerarSenha(); // recursão para gerar com minúsculas
        }

        // Monta o pool de caracteres
        let pool = '';
        if (incluirMaiusculas) pool += CHARS.maiusculas;
        if (incluirMinusculas) pool += CHARS.minusculas;
        if (incluirNumeros) pool += CHARS.numeros;
        if (incluirEspeciais) pool += CHARS.especiais;

        // Garantir que o pool tenha pelo menos 1 caractere (segurança)
        if (pool.length === 0) {
            // fallback
            pool = CHARS.minusculas;
        }

        // Geração da senha com distribuição uniforme
        let senha = '';
        const poolLength = pool.length;
        // Usar crypto.getRandomValues para maior segurança
        const randomValues = new Uint32Array(comprimento);
        window.crypto.getRandomValues(randomValues);

        for (let i = 0; i < comprimento; i++) {
            const randomIndex = randomValues[i] % poolLength;
            senha += pool.charAt(randomIndex);
        }

        // Forçar pelo menos um caractere de cada tipo selecionado (melhora distribuição)
        // Mas apenas se o comprimento for suficiente para todos os tipos
        const tiposSelecionados = [];
        if (incluirMaiusculas) tiposSelecionados.push(CHARS.maiusculas);
        if (incluirMinusculas) tiposSelecionados.push(CHARS.minusculas);
        if (incluirNumeros) tiposSelecionados.push(CHARS.numeros);
        if (incluirEspeciais) tiposSelecionados.push(CHARS.especiais);

        // Se o comprimento for maior ou igual ao número de tipos, substituímos alguns caracteres
        if (tiposSelecionados.length > 0 && comprimento >= tiposSelecionados.length) {
            // Converte a senha para array para manipulação
            const senhaArray = senha.split('');
            // Embaralha os índices para não ficar previsível
            const indices = Array.from({ length: comprimento }, (_, i) => i);
            // Embaralha os índices usando Fisher-Yates com crypto
            for (let i = indices.length - 1; i > 0; i--) {
                const randomIdx = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[randomIdx]] = [indices[randomIdx], indices[i]];
            }

            // Para cada tipo, coloca um caractere nos primeiros 'tiposSelecionados.length' índices
            for (let t = 0; t < tiposSelecionados.length; t++) {
                const tipoPool = tiposSelecionados[t];
                const charIndex = Math.floor(Math.random() * tipoPool.length);
                const pos = indices[t] % comprimento; // usa índices embaralhados
                senhaArray[pos] = tipoPool.charAt(charIndex);
            }
            senha = senhaArray.join('');
        }

        senhaAtual = senha;
        senhaInput.value = senha;

        // Atualizar indicador de força
        atualizarForca(senha);

        return senha;
    }

    // Função para avaliar a força da senha
    function atualizarForca(senha) {
        if (!senha || senha.length === 0) {
            forcaBarra.style.width = '0%';
            forcaBarra.style.background = '#6a6a8e';
            forcaTexto.textContent = '—';
            return;
        }

        let score = 0;
        const comprimento = senha.length;

        // Critérios de pontuação
        if (comprimento >= 8) score += 1;
        if (comprimento >= 12) score += 1;
        if (comprimento >= 16) score += 1;
        if (comprimento >= 20) score += 1;

        if (/[A-Z]/.test(senha)) score += 1;
        if (/[a-z]/.test(senha)) score += 1;
        if (/\d/.test(senha)) score += 1;
        if (/[^A-Za-z0-9]/.test(senha)) score += 1;

        // Penalidade se não tiver variedade
        const tipos = [/[A-Z]/, /[a-z]/, /\d/, /[^A-Za-z0-9]/];
        let tiposUsados = 0;
        tipos.forEach(regex => {
            if (regex.test(senha)) tiposUsados++;
        });
        if (tiposUsados >= 3) score += 1;
        if (tiposUsados === 4) score += 1;

        // Normaliza entre 0 e 10 para exibição
        const maxScore = 10;
        let percentual = Math.min((score / maxScore) * 100, 100);

        let label = 'Fraca';
        let cor = '#f87171'; // vermelho

        if (percentual >= 80) {
            label = 'Excelente';
            cor = '#4ade80'; // verde
        } else if (percentual >= 60) {
            label = 'Boa';
            cor = '#facc15'; // amarelo
        } else if (percentual >= 40) {
            label = 'Média';
            cor = '#fb923c'; // laranja
        } else {
            label = 'Fraca';
            cor = '#f87171'; // vermelho
        }

        forcaBarra.style.width = percentual + '%';
        forcaBarra.style.background = cor;
        forcaTexto.textContent = label;
    }

    // Função para copiar a senha
    function copiarSenha() {
        const senha = senhaInput.value;
        if (!senha) {
            alert('Nenhuma senha gerada para copiar.');
            return;
        }

        navigator.clipboard.writeText(senha).then(() => {
            // Feedback visual no botão
            btnCopiar.classList.add('copied');
            setTimeout(() => {
                btnCopiar.classList.remove('copied');
            }, 1500);
        }).catch(() => {
            // fallback para navegadores antigos
            senhaInput.select();
            document.execCommand('copy');
            btnCopiar.classList.add('copied');
            setTimeout(() => {
                btnCopiar.classList.remove('copied');
            }, 1500);
        });
    }

    // Eventos
    btnGerar.addEventListener('click', function() {
        gerarSenha();
    });

    btnCopiar.addEventListener('click', copiarSenha);

    // Atualiza a senha ao alterar as opções (exceto tamanho que já atualiza ao soltar)
    maiusculasCb.addEventListener('change', gerarSenha);
    minusculasCb.addEventListener('change', gerarSenha);
    numerosCb.addEventListener('change', gerarSenha);
    especiaisCb.addEventListener('change', gerarSenha);

    // Gera uma senha ao carregar a página
    window.addEventListener('load', function() {
        gerarSenha();
    });

    // Atualiza senha ao mudar o tamanho (ao soltar o slider)
    tamanhoSlider.addEventListener('change', function() {
        gerarSenha();
    });

    // Também ao mover o slider (opcional, mas pode gerar muitas vezes)
    // Vamos usar 'input' para atualizar em tempo real, mas com leve debounce
    let timeoutTamanho;
    tamanhoSlider.addEventListener('input', function() {
        tamanhoValor.textContent = this.value;
        clearTimeout(timeoutTamanho);
        timeoutTamanho = setTimeout(() => {
            gerarSenha();
        }, 120);
    });

    // Tecla de atalho: Enter no campo de senha (ou na página) gera nova
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') {
            gerarSenha();
            e.preventDefault();
        }
    });

    // Expõe para debug (opcional)
    window.gerarSenha = gerarSenha;
})();
