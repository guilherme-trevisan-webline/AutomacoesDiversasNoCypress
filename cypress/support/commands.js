
const today = new Date();

function formatDate(d) {
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${year}-${month}-${day}`;
}

const formattedDate = formatDate(today);
function addDays(date, days) {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
}

/**
 * Preenche os campos da página com base em um objeto de mapeamento.
 * @param {Object} fields - Objeto contendo os campos e valores a serem preenchidos.
 */


Cypress.Commands.add("esperar", (time) => { 
  return cy.wait(time*1000);

});


Cypress.Commands.add("getReady", (selector, timeout = 15000) => {
    const aguardarCarregamento = () => {
        return cy.get('body').then(($body) => {
            if ($body.find('.blockUI.blockOverlay').length > 0) {
                return cy.get('.blockUI.blockOverlay', { timeout })
                    .should('not.exist')
                    .then(() => aguardarCarregamento());
            }
        });
    };

    return aguardarCarregamento().then(() => {
        return cy.get(selector, { timeout })
            .should('be.visible')
            .and('not.be.disabled');
    });
});


Cypress.Commands.add("abrirAba", (identificadorAba, tempoEsperaTimeout = 60000) => { 

    // Acessa a devida aba
    // cy.get('.blockUI.blockOverlay').should('be.disabled');
    
    cy.contains('.nav-link', identificadorAba, { timeout: tempoEsperaTimeout })
        .should('be.visible')
        .and('not.be.disabled')
        .click();
});

Cypress.Commands.add('existeSessao', (nome) => {
    return cy.task('existeSessao', nome);
});

Cypress.Commands.add('faltaEsseDocumentoNaSessao', (nomeSessao, quantidadeDocumento, idTipoDocumento) => {
    return cy.task('faltaEsseDocumentoNaSessao', {
        nomeSessao,
        quantidadeDocumento,
        idTipoDocumento
    });
});

Cypress.Commands.add("cadastraDocumentoNaSessão", (nomeSessao, tempoEsperaTimeout = 60000) => { 

    // Coleta das abas da sessão e os devidos campos
    const botaoAdicionarSessao = '#abaSessoes > .card > .card-header > .row > .col-md-4 > .btn';
const campoSessao = '#formInsertDocumentoSessaoTabSessao > :nth-child(4) > :nth-child(1) > .select2-container > .selection > .select2-selection';
    const campoOrdemDoDia = ':nth-child(4) > :nth-child(2) > .select2-container > .selection > .select2-selection';
    const campoPesquisa = '.select2-dropdown > .select2-search > .select2-search__field';
    const primeiraOpcao = '.select2-results__option';
    const botaoIncluir = '#btnIncluirDocumentoSessaoAbaSessao';
    const botaoConfirmar = '.swal2-confirm';

    // Acessa a devida aba
    cy.abrirAba('Sessões');

    // Vincula no expediente
    cy.getReady(botaoAdicionarSessao).click();
    cy.getReady(campoSessao).click();
    cy.getReady(campoPesquisa).type(nomeSessao);
    cy.getReady(primeiraOpcao).filter(':visible').first().click();
    cy.getReady(botaoIncluir).click();
    cy.getReady(botaoConfirmar).click();

    cy.esperar(5);

    // Vincula na ordem do dia
    cy.getReady(botaoAdicionarSessao).click();
    cy.getReady(campoSessao).click();
    cy.getReady(campoPesquisa).type(nomeSessao);
    cy.getReady(primeiraOpcao).filter(':visible').first().click();
    cy.getReady(campoOrdemDoDia).click();
    cy.getReady(campoPesquisa).type("Ordem");
    cy.getReady(primeiraOpcao).filter(':visible').first().click();
    cy.getReady(botaoIncluir).click();
    cy.getReady(botaoConfirmar).click();

});


Cypress.Commands.add('fillFields', (fields) => {
    Object.keys(fields).forEach((selector) => {
        const value = fields[selector];
        cy.get('body').then(($body) => {
            if ($body.find(selector).length > 0) {
                const element = cy.get(selector, { timeout: 10000 });
                element.should('exist').should('be.visible').then(($el) => {

                    if ($el.is('input[type="text"], textarea')) {
                        element.clear({ force: true }).type(value, { force: true });

                    } else if ($el.is('input[type="number"]')) {
                        element.clear({ force: true }).type(value.toString(), { force: true });

                    } else if ($el.is('input[list]')) {
                        element.clear({ force: true }).type(value, { force: true }).then(() => {
                            cy.get(`#${$el.attr('list')} option`).contains(value).should('exist');
                        });

                    } else if ($el.is('select')) {
                        element.select(value, { force: true });

                    } else if ($el.is('input[type="checkbox"], input[type="radio"]')) {
                        if (value) {
                            element.check({ force: true });
                        } else {
                            element.uncheck({ force: true });
                        }

                    } else if ($el.hasClass('select2-selection--single')) {
                        element.click({ force: true });
                        cy.get('.select2-search--dropdown .select2-search__field').first().clear().type(value, { force: true });

                        cy.get('.select2-results__option').contains(value).click({ force: true });
                    } else if ($el.hasClass('select2-selection--multiple')) {
                        element.click({ force: true });
                        cy.get('.select2-selection__choice__remove').each(($removeButton) => {
                            cy.wrap($removeButton).click({ force: true });
                        });
                        cy.get('.select2-search__field').type(value, { force: true });
                        cy.get('.select2-results__option').contains(value).click({ force: true });
                    } else {
                        cy.log(`Campo não identificado: ${selector}`);
                    }
                });
            } else {
                cy.log(`Campo não encontrado no DOM: ${selector}`);
            }
        });
    });
    cy.wait(500);
});

// Sorteia uma autoria aleatoria usando a legislatura atual, usando regex que permite incluir autoria OU integrantes OU responsável
Cypress.Commands.add('SelecionaAutoria', () => {
    // Abre a tag select2 de autorias, esse campo "esconde" o valor de vdd que o cypress procura
    cy.get('select[name="selectAutoresSelecionados"]').next('.select2').find('.select2-selection').click({ force: true });
    cy.get('.select2-results__option').should('be.visible').then(($options) => {
            const autorAleatorio = Math.floor(Math.random() * $options.length);
            cy.wrap($options[autorAleatorio]).click({ force: true });
        });
    cy.contains('button', /Incluir/i).should('be.visible').click({ force: true });
});

Cypress.Commands.add('AbaDocumento', () => {
    const files = [
        'cypress/fixtures/Projeto de Lei.pdf',
        'cypress/fixtures/Projeto de Lei.doc',
        'cypress/fixtures/Projeto de Lei.docx',
        'cypress/fixtures/Projeto de Lei.odt',
        'cypress/fixtures/Projeto de Lei.html'
    ];

    cy.get('a.nav-link').contains('Documentos').click();
    cy.get('button[data-bs-target="#CadastroArquivoAnexos"]').click();
    cy.wait(1000);

    // Cadastro de arquivos
    cy.get('label.btn-outline-primary').contains('ESCOLHA UM OU MAIS ARQUIVOS').click();
    
    // Seleciona todos os arquivos
    files.forEach(file => {
        cy.get('input[aria-label="Upload"]').selectFile(file, { force: true });
    });
    cy.wait(2000);
    
    // Clica no botão salvar 5 vezes com aguardo entre cliques
    const saveButton = 'button#btnUpdateDocumentoByIdSecundario.btn-salvar';
    for (let i = 0; i < 5; i++) {
        cy.get(saveButton).contains('Salvar').click({ force: true });
        cy.wait(1000);
    }
});

Cypress.Commands.add('AbaSessao', () => {
    cy.get('a.nav-link').contains('Sessões').click();
    cy.get('button[type="button"].btnAdicionaDocumentoSessao').contains('Incluir').click();
    cy.wait(1000);
    
    // Seleciona a Sessão
    cy.get('span[aria-labelledby="select2-ses_id-container"]').click();
    cy.get('input[aria-controls="select2-ses_id-results"]').type('Sessão Extraordinária', { force: true });
    cy.get('.select2-results__option').contains('Sessão Extraordinária').first().click({ force: true });
    
    // Seleciona o Tipo de Documento
    cy.get('span[aria-labelledby="select2-ses_doc_tipo_pertencente-container"]').click();
    cy.get('input[aria-controls="select2-ses_doc_tipo_pertencente-results"]').type('Ordem', { force: true });
    cy.get('.select2-results__option').contains(/^Ordem/).first().click({ force: true });
    
    // Inclui o documento e confirma
    cy.get('button#btnIncluirDocumentoSessaoAbaSessao').click({ multiple: true });
    cy.get('button.swal2-confirm').contains('Sim').click();
    cy.wait(1000);
});

Cypress.Commands.add('AbaLocalPublicacao', () => {
    cy.get('a.nav-link').contains('Locais de publicação').click();
    cy.get('button[type="button"].cadastrarLocalPublicacao').contains('Incluir').click();
    cy.get('#loc_pub_descricao').type('Local de publicação cadastrado via teste automatizado.', { force: true });
    
    // Formata a data diretamente
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();
    const formattedDate = `${year}-${month}-${day}`;
    
    cy.get('#loc_pub_data_publicacao').clear().type(formattedDate, { force: true });
    cy.get('#loc_pub_edicao').type('Edição teste automatizado', { force: true });
    cy.get('#loc_pub_pagina').type('10', { force: true });
    cy.get('button[data-formulario="#formLocalPublicacao"]').contains('Salvar').click();
});
/**
 * Formata a data no padrão YYYY-MM-DD
 * @param {Date} d - Data a ser formatada
 * @returns {string} Data formatada
 */
Cypress.Commands.add('formatDate', (d) => {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${year}-${month}-${day}`;
});

/**
 * Adiciona dias a uma data
 * @param {Date} date - Data inicial
 * @param {number} days - Número de dias a adicionar
 * @returns {Date} Nova data com os dias adicionados
 */
Cypress.Commands.add('addDays', (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
});

// Upar um pdf ou docx
Cypress.Commands.add('UpaArquivo', () => {
    cy.get('input[type="file"]').first().selectFile(['cypress/fixtures/Projeto de Lei.pdf', 'cypress/fixtures/Projeto de Lei.docx'], {force:true});
    cy.wait(2000);
});

// Upar uma imagem
Cypress.Commands.add('UpaImagem', (selector, fixtureName) => {
  cy.get(selector, { log: true }).selectFile(`cypress/fixtures/${fixtureName}`, { 
      force: true, action: 'select' 
    });
});

// Usado para selecionar na lista uma pessoa que tem cadastro único
// Para usar, é preciso passar o nome da classe dentro da tag select2 e logo após o parâmetro de busca → cy.RepresentanteAdd('#select2-doc_cadastro_unico_id_fk', 'aaa');
Cypress.Commands.add('RepresentanteAdd', (selector, search = 'WEB') => {
  cy.get(selector).then($el => {
        if ($el.hasClass('select2-selection') || $el.parents('.select2-container').length > 0) {
            cy.wrap($el).click({ force: true });
        } else {
            cy.wrap($el).next('.select2-container').click();
        }
  });
  
  cy.get('.select2-search__field:visible').first().should('be.visible').type(search);
  cy.get('.select2-results__option:visible').not('.select2-results__message').then(options => {
      const sorteio = Math.floor(Math.random() * options.length);
      cy.wrap(options[sorteio]).click({ force: true });
    });
});

// Preenche o formulario de data (usar para campos input mascarados onde o formato aceito é YYYY-DD-MM)
Cypress.Commands.add('DefineData', (selector, dataValue = null) => {
    cy.get(selector).then(($el) => {
        const isNativeDate = $el.prop('type') === 'date';
        const hoje = new Date();
        const dia = String(hoje.getDate()).padStart(2, '0');
        const mes = String(hoje.getMonth() + 1).padStart(2, '0');
        const ano = hoje.getFullYear();

        let dataFinal = dataValue;

        if (isNativeDate) {
            if (!dataFinal) dataFinal = `${ano}-${mes}-${dia}`;
            cy.wrap($el).clear({ force: true }).type(dataFinal, { force: true }).trigger('change', { force: true });
        } else {
            if (!dataFinal) dataFinal = `${dia}/${mes}/${ano}`;
            cy.wrap($el)
                .invoke('val', dataFinal)
                .trigger('input', { force: true })
                .trigger('change', { force: true })
                .trigger('blur', { force: true });
        }
    });
});

// Preenche o formulario de hora
Cypress.Commands.add('DefineHora', (selector) => {
  const agora = new Date()
  const horas = String(agora.getHours()).padStart(2, '0')
  const minutos = String(agora.getMinutes()).padStart(2, '0')
  const horaAtual = `${horas}:${minutos}`

  cy.get(selector)
    .invoke('val', horaAtual)
    .trigger('input', { force: true })
    .trigger('change', { force: true })
    .trigger('blur', { force: true })
})

// Faz um sorteio de elemento, para usar é preciso passar o nome da classe após a função/ SortOpcao ('#classe_aqui'). Funciona com select e com classes diretas HTML
Cypress.Commands.add('SorteiaOpcao', (selector, termoBusca = 'a') => {
  cy.get(selector).then(($el) => {
    if ($el.is('select')) {
      cy.wrap($el).find('option').then(($options) => {
        const valid = $options.filter((i, opt) => opt.value && !opt.disabled)
        if (!valid.length) return
        const index = Math.floor(Math.random() * valid.length)
        cy.wrap($el).select(valid[index].value, { force: true })
      })
    } 
    
    else if ($el.next('.select2').length || $el.hasClass('select2-hidden-accessible')) {
      const select2 = $el.next('.select2').length ? $el.next('.select2') : $el.parent().find('.select2-selection')
      
      cy.wrap(select2).click({ force: true })

      cy.get('body').then(($body) => {
        const searchField = $body.find('.select2-container--open .select2-search__field')
        if (searchField.length > 0) {
          cy.wrap(searchField).type(termoBusca)
        }
      })

      cy.get('.select2-results__option', { timeout: 10000 }).not('.select2-results__option--loading').not('.select2-results__message').should('have.length.at.least', 1).then(($options) => {
          const valid = $options.filter((i, el) => Cypress.$(el).text().trim() !== '')
          if (!valid.length) {
            cy.get('body').click(0, 0)
            return
          }
          const index = Math.floor(Math.random() * valid.length)
          cy.wrap(valid[index]).scrollIntoView().click({ force: true })
        })
    } 
    
    else {
      cy.wrap($el).click({ force: true })
      cy.get('[role="option"], .dropdown-item', { timeout: 10000 }).then(($options) => {
        if (!$options.length) return
        const index = Math.floor(Math.random() * $options.length)
        cy.wrap($options[index]).click({ force: true })
      })
    }
  })
})

// Sorteio em campos dinamicos (tipo documento → ano documento → documento) --!Por algum motivo, na ultima label (documento) o cypress sempre clicava na primeira (tipo de documento) e por isso foi comentado parte do comando e sorteado manualmente logo em sequencia de onde é chamado no teste !--
Cypress.Commands.add('SorteiaDinamico', () => {
    function selecionarCampo(labelTexto) {
        cy.contains('label', labelTexto).should('be.visible').parent().as('container');
        cy.get('@container').find('.select2-selection').click({force: true});
        cy.get('.select2-results__option:visible').not('.select2-results__message').should('have.length.gt', 0).then($options => {
            const index = Math.floor(Math.random() * $options.length);
            cy.wrap($options[index]).click({force: true});
        });
        cy.get('@container').find('.select2-selection__rendered').should(($div) => {
            const texto = $div.text().trim();
            expect(texto).to.not.equal('Selecione');
            expect(texto).to.not.equal('Selecione uma opção');
        });
        cy.wait(1500);
    }
    selecionarCampo('Tipo de Documento');
    cy.contains('label', 'Ano Documento').should('be.visible');
    selecionarCampo('Ano Documento');
    // cy.contains('label', 'Documento').should('be.visible');
    // selecionarCampo('Documento');
});

Cypress.on('uncaught:exception', (err) => {
  if (err.message.includes('Livewire')) {
    return false;
  }
});


// Sorteio em campos puxando json
Cypress.Commands.add('preencherAleatorio', (caminhoFixture, seletores) => {
    cy.fixture(caminhoFixture).then((lista) => {
        const item = Cypress._.sample(lista);
        const fields = {};

        seletores.forEach((seletor) => {
            // '#doc_ementa' -> chave 'ementa'
            // ['#outro_id', 'ementa'] -> seletor e chave informados à mão
            const [campo, chave] = Array.isArray(seletor)
                ? seletor
                : [seletor, seletor.replace(/^#(doc_)?/, '')];

            if (!(chave in item)) {
                throw new Error(`A chave "${chave}" não existe no JSON ${caminhoFixture}`);
            }
            fields[campo] = item[chave];
        });

        cy.log(`Item sorteado: ${JSON.stringify(item)}`);
        cy.fillFields(fields);
    });
});