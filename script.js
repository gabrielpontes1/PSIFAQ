document.addEventListener("DOMContentLoaded", function () {

    // Remove acentos e deixa em minúsculas, para a busca ignorar "é" x "e"
    function normalizar(texto) {
        return texto
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
    }


    // PESQUISA DO FAQ

    const pesquisa = document.getElementById("pesquisa");
    const perguntas = document.querySelectorAll("#perguntas details");
    const semResultado = document.getElementById("semResultado");
    const contagem = document.getElementById("contagem");

    // Destaca no título o trecho encontrado (mesmo ignorando acentos)
    function realcar(el, busca) {
        const original = el.dataset.original;
        if (!busca) { el.textContent = original; return; }
        const norm = normalizar(original);
        const frag = document.createDocumentFragment();
        let i = 0, idx;
        while ((idx = norm.indexOf(busca, i)) !== -1) {
            frag.append(original.slice(i, idx));
            const m = document.createElement("mark");
            m.textContent = original.slice(idx, idx + busca.length);
            frag.append(m);
            i = idx + busca.length;
        }
        frag.append(original.slice(i));
        el.replaceChildren(frag);
    }

    perguntas.forEach(function (item) {
        const titulo = item.querySelector("summary");
        titulo.dataset.original = titulo.textContent;
    });

    pesquisa.addEventListener("input", function () {

        const busca = normalizar(this.value.trim());
        let encontrados = 0;

        perguntas.forEach(function (item) {
            // textContent lê também as respostas que estão fechadas
            const corresponde = normalizar(item.textContent).includes(busca);
            item.hidden = !corresponde;
            if (corresponde) { encontrados++; }
            item.open = busca !== "" && corresponde;
            realcar(item.querySelector("summary"), busca);
        });

        semResultado.hidden = encontrados > 0;
        contagem.textContent = busca === ""
            ? ""
            : encontrados + (encontrados === 1 ? " resultado" : " resultados");

    });

    document.querySelectorAll(".chip").forEach(function (chip) {
        chip.addEventListener("click", function () {
            pesquisa.value = chip.dataset.busca;
            pesquisa.dispatchEvent(new Event("input"));
            document.getElementById("faq").scrollIntoView();
        });
    });

      // LINK ATIVO NO MENU

    const links = document.querySelectorAll("nav a");
    const secoes = Array.from(links).map(function (link) {
        return document.querySelector(link.getAttribute("href"));
    });

    if ("IntersectionObserver" in window) {

        const observador = new IntersectionObserver(function (entradas) {

            entradas.forEach(function (entrada) {

                if (entrada.isIntersecting) {

                    links.forEach(function (link) {
                        const ativo = link.getAttribute("href") === "#" + entrada.target.id;
                        link.classList.toggle("ativo", ativo);
                        if (ativo) {
                            link.setAttribute("aria-current", "true");
                        } else {
                            link.removeAttribute("aria-current");
                        }
                    });

                }

            });

        }, { rootMargin: "-40% 0px -55% 0px" });

        secoes.forEach(function (secao) {
            if (secao) {
                observador.observe(secao);
            }
        });

    }

     // FORMULÁRIO

    const formulario = document.getElementById("formContato");
    const mensagem = document.getElementById("mensagem");
    const contador = document.getElementById("contador");
    const status = document.getElementById("status");
    const botaoCopiar = document.getElementById("copiar");

    mensagem.addEventListener("input", function () {
        contador.textContent = mensagem.value.length + " / " + mensagem.maxLength;
    });

    // Erro só aparece depois que o campo perde o foco (ou no envio) e some ao voltar a editar
    formulario.querySelectorAll("input, select, textarea").forEach(function (campo) {
        campo.addEventListener("blur", function () { campo.classList.add("tocado"); });
        campo.addEventListener("focus", function () { campo.classList.remove("tocado"); });
    });
    formulario.addEventListener("invalid", function (e) {
        e.target.classList.add("tocado");
    }, true);

    function valor(id) {
        return document.getElementById(id).value.trim();
    }

    function montarCorpo() {
        return (
            `Nome: ${valor("nome")}\n` +
            `Período: ${valor("periodo")}\n` +
            `E-mail do estudante: ${valor("email")}\n` +
            `Disciplina: ${valor("disciplina")}\n\n` +
            `Dúvida:\n${valor("mensagem")}`
        );
    }

    function mostrarStatus(texto) {
        status.textContent = texto;
    }

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();

        // O "@" do destinatário não deve ser codificado
        const link =
            `mailto:${valor("professor")}` +
            `?subject=${encodeURIComponent(valor("assunto"))}` +
            `&body=${encodeURIComponent(montarCorpo())}`;

        window.location.href = link;

        mostrarStatus(
            "Se o seu aplicativo de e-mail não abriu, use o botão " +
            "\"Copiar mensagem\" e cole no seu e-mail."
        );

    });

    // Alternativa para quem não tem app de e-mail configurado (comum em computadores)
    botaoCopiar.addEventListener("click", function () {

        if (!formulario.checkValidity()) {
            formulario.reportValidity();
            return;
        }

        const texto =
            `Para: ${valor("professor")}\n` +
            `Assunto: ${valor("assunto")}\n\n` +
            montarCorpo();

        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(texto).then(function () {
                mostrarStatus("Mensagem copiada! Cole no seu e-mail.");
            }).catch(function () {
                mostrarStatus("Não foi possível copiar. Selecione e copie o texto manualmente.");
            });
        } else {
            mostrarStatus("Seu navegador não permite copiar automaticamente.");
        }

    });

});