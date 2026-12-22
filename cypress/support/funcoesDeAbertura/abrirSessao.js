export function abrirSessao(tempoEsperaTimeout = 60000, configuracao = null, nomeSessao = "TESTE PARA EXPORTAÇÃO DE DISCUSSÃO") {

    const opcoesPadrao = {
        abrirExpediente: false,
        abrirOrdemDia: false,
        abrirFrequencia: false,
        abrirTribuna: false,
        abrirAta: true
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
    
    cy.esperar(2);

    // Abre a aba de busca e faz a pesquisa filtrada
    cy.getReady('#headerBuscaSessoes').contains('Busca').click();
    cy.getReady('[name="ses_nome"]').click().type(nomeSessao);
    cy.getReady('.btn-primary').contains('Buscar').click();
    
    // Procura o elemento pelo primeiro que aparecer em relação ao nome
    cy.get('#tabelaListagemPrincipal')
        .contains(nomeSessao)
        .first()
        .click();


    if (opcoes.abrirExpediente) {cy.abrirAba('Expediente');}
    else if (opcoes.abrirOrdemDia) {cy.abrirAba('Ordem');}
    else if (opcoes.abrirFrequencia) {cy.abrirAba('Frequência');}
    else if (opcoes.abrirTribuna) {cy.abrirAba('Tribuna');}
    else if (opcoes.abrirAta) {cy.abrirAba('Atas');}

    cy.log('Sessão aberta com sucesso.');
}
