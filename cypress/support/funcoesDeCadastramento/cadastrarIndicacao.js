export function cadastrarIndicacao(tempoEsperaTimeout = 60000, configuracao = null) {

    const opcoesPadrao = {
        dataTramitacao: true,
        regimeTramitacao: true,
        tipoQuorum: true,
        situacao: true,
        processoVotacao: true,
        subtipoDocumento: true,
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
    cy.getReady('#input-busca-menu').type('Indicação');
    cy.getReady('.menu-title').contains('Projetos');
    cy.getReady('.item-sub-menu')
        .filter(':contains("Indicação")')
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
    

    // Campos de texto
    if (opcoes.camposTexto) {
        cy.preencherAleatorio('ementas/documentos/Indicacao.json', [
            ['#doc_ementa', 'ementa']
        ]);
    }

    cy.esperar(2);
    // Salva o documento
    cy.getReady('#btnInsereDocumento').should('be.visible').contains('Salvar').click();
    cy.log('Indicação cadastrada com sucesso.');
}
