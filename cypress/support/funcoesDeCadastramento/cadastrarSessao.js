export function cadastrarSessao(tempoEsperaTimeout = 60000, configuracao = null, nomeSessao = "SESSÃO PARA TESTE AUTOMATIZADO") {

    const opcoesPadrao = {
        dataSessao: true,
        horaSessao: true,
        tipoSessao: false,
        camposTexto: true
    };

    const opcoes = {
        ...opcoesPadrao,
        ...configuracao
    };

    cy.visit('/');
    cy.getReady('.mobile-toggle-menu > .bx').click();
    cy.getReady('#input-busca-menu').type('Sessões');
    cy.getReady('.menu-title').contains('Sessões');
    cy.getReady('.item-sub-menu')
        .filter(':contains("Sessões")')
        .not(':contains("Tipo")')
        .not(':contains("Tipos")')
        .not(':contains("Ata")')
        .not(':contains("Atas")')
        .click();

    cy.get('.btn-primary')
        .should('be.visible')
        .contains('Novo')
        .click();

    cy.esperar(5); 
    
    // Preenchimentos configuráveis
    if (opcoes.dataSessao) {cy.DefineData('#ses_data_sessao');}
    if (opcoes.horaSessao) {cy.DefineHora('#ses_hora_sessao');}
    if (opcoes.tipoSessao) {cy.SorteiaOpcao('#ses_tipo_sessao_id_fk');}

    // Salva a sessão
    cy.esperar(2);
    cy.getReady('.btn-salvar').should('be.visible').contains('Salvar').click();
    cy.esperar(2);

    // Altera o nome
    // Aguarda o campo do nome estar disponível novamente
    cy.get('#ses_nome', { timeout: 15000 })
        .should('be.visible')
        .and('be.enabled');

    // Altera o nome da sessão
    cy.get('#ses_nome')
        .clear()
        .type(nomeSessao);

    cy.esperar(2);
    cy.getReady('.btn-salvar').should('be.visible').contains('Salvar').click();

    cy.log('Sessão cadastrada e alterada com sucesso.');
}
