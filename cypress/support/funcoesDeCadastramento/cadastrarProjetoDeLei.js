export function cadastrarProjetoDeLei(tempoEsperaTimeout = 60000, configuracao = null) {

    const opcoesPadrao = {
        dataDocumento: true,
        dataTramitacao: true,
        dataLimiteTramitacao: true,
        situacao: true,
        regimeTramitacao: true,
        processoVotacao: true,
        tipoQuorum: true,
        autoria: true,
        arquivo: true,
        camposTexto: true
    };

    const opcoes = {
        ...opcoesPadrao,
        ...configuracao
    };

    cy.visit('/');
    cy.getReady('.mobile-toggle-menu > .bx').click();
    cy.getReady('#input-busca-menu').type('projeto de lei');
    cy.getReady('.menu-title').contains('Projetos');

    cy.getReady('.item-sub-menu')
        .filter(':contains("Projeto de Lei")')
        .not(':contains("Complementar")')
        .not(':contains("Executivo")')
        .click();

    cy.get('.btn-primary')
        .should('be.visible')
        .contains('Novo')
        .click();

    cy.esperar(5);

    // Preenchimento das datas
    if (opcoes.dataDocumento) {cy.DefineData('#doc_data_documento');}
    if (opcoes.dataTramitacao) {cy.DefineData('#doc_data_inicio_tramitacao');}
    if (opcoes.dataLimiteTramitacao) {cy.DefineData('#doc_data_limite_tramitacao');}
    // Preenchimento das opções
    if (opcoes.regimeTramitacao) {cy.SorteiaOpcao('#doc_regimes_tramitacoes_id_fk');}
    if (opcoes.tipoQuorum) {cy.SorteiaOpcao('#doc_tipo_quorum_id_fk');}
    if (opcoes.situacao) {cy.SorteiaOpcao('#doc_tipo_situacao_id_fk');}
    if (opcoes.processoVotacao) {cy.SorteiaOpcao('#doc_processo_votacao_id_fk');}
    if (opcoes.subtipoDocumento) {cy.SorteiaOpcao('#doc_subtipo_documento_id_fk');}
    if (opcoes.autoria) {cy.SelecionaAutoria();}
    if (opcoes.arquivo) {cy.UpaArquivo();}

    // Campos de texto
    if (opcoes.camposTexto) {
        cy.preencherAleatorio('ementas/documentos/ProjetoDeLei.json', [
            ['#doc_ementa', 'ementa']
        ]);
    }

    cy.esperar(2);
    // Salva o documento
    cy.getReady('#btnInsereDocumento').should('be.visible').contains('Salvar').click();
    cy.log('Projeto de lei cadastrado com sucesso.');
}