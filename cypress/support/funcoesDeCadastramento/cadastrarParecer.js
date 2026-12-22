export function cadastrarParecer(tempoEsperaTimeout = 60000, configuracao = null) {

    const opcoesPadrao = {
        dataTramitacao: true,
        regimeTramitacao: true,
        tipoQuorum: true,
        processoVotacao: true,
        subtipoDocumento: true,
        situacao: true,
        autoria: true,
        arquivo: true,
        camposDinamicos: true,
        documento: true,
        camposTexto: true
    };

    const opcoes = {
        ...opcoesPadrao,
        ...configuracao
    };

    cy.visit('/');
    cy.getReady('.mobile-toggle-menu > .bx').click();
    cy.getReady('#input-busca-menu').type('Pareceres');
    cy.getReady('.menu-title').contains('Projetos');

    cy.getReady('.item-sub-menu')
        .filter(':contains("Pareceres")')
        .click();

    cy.get('.btn-primary')
        .should('be.visible')
        .contains('Novo')
        .click();

    cy.esperar(5);

    // Preenchimentos configuráveis
    if (opcoes.dataTramitacao) {cy.DefineData('#doc_data_inicio_tramitacao');}
    if (opcoes.regimeTramitacao) {cy.SorteiaOpcao('#doc_regimes_tramitacoes_id_fk');}
    if (opcoes.tipoQuorum) {cy.SorteiaOpcao('#doc_tipo_quorum_id_fk');}
    if (opcoes.situacao) {cy.SorteiaOpcao('#doc_tipo_situacao_id_fk');}
    if (opcoes.processoVotacao) {cy.SorteiaOpcao('#doc_processo_votacao_id_fk');}
    if (opcoes.subtipoDocumento) {cy.SorteiaOpcao('#doc_subtipo_documento_id_fk');}
    if (opcoes.autoria) {cy.SelecionaAutoria();}
    if (opcoes.arquivo) {cy.UpaArquivo();}
    if (opcoes.camposDinamicos) {cy.SorteiaDinamico();}

    // Sorteio do campo Documento
    if (opcoes.documento) {
        cy.get('.col-lg')
            .contains('label', 'Documento')
            .closest('.col-lg')
            .find('.select2-selection')
            .last()
            .click({ force: true });

        cy.get('.select2-results__option:visible')
            .not('.select2-results__message')
            .should('have.length.gt', 0)
            .then(($options) => {
                const sorteio = Math.floor(
                    Math.random() * $options.length
                );

                cy.wrap($options[sorteio]).click({ force: true });
            });
    }

    // Campos de texto
    if (opcoes.camposTexto) {
        cy.preencherAleatorio('ementas/documentos/Parecer.json', [
            ['#doc_ementa', 'ementa']
        ]);
    }
    cy.esperar(2);
    // Salva o documento
    cy.getReady('#btnInsereDocumento').should('be.visible').contains('Salvar').click();
    cy.log('Parecer cadastrado com sucesso.');
}