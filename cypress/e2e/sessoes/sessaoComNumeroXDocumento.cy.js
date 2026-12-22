import {cadastrarSessao} from '../../support/funcoesDeCadastramento/cadastrarSessao';
import {abrirSessao} from '../../support/funcoesDeAbertura/abrirSessao';

describe('Testes de cadastro de requerimento', () => {

    // Variáveis de utilização padrão
    let startTime;
    const caseName = 'Cadastro de requerimento ';

    // Variáveis do cypress.config
    const loginUrl = Cypress.expose('LOGIN_URL');

    // Variáveis do for e dos documentos
    let inicioNumeroDocumento = 1;          // Define onde começa a contagem do documento (exemplo "[x] requerimento tal tal tal")
    const quantidadeDocumentos = 8;         // Define a quantidade de documentos que o cypress cria (quantas vezes o for roda)
    const tempoEsperaTimeout = 60000;       // Equivalente à 1 minuto (60 segundos)
    const tempoEsperaTimeoutLogin = 10000;  // Equivalente à 10 segundos

    // Variáveis da sessão
    const nomeSessao = 'SESSÃO PARA TESTE DE ATIVAÇÃO DE LEITURAS';
    const voltarSessao = true;

    Cypress.on('uncaught:exception', () => false);

    beforeEach(() => {
        startTime = Date.now();

        // Lê USER e PASSWORD de forma assíncrona
        cy.env(['USER', 'PASSWORD']).then(({ USER, PASSWORD }) => {
            cy.session(
                [USER, PASSWORD],
                () => {
                    cy.visit(loginUrl);
                    cy.get('input[name="usu_sis_login"]').type(USER);
                    cy.get('input[name="usu_sis_senha"]').type(PASSWORD, { log: false }); // log: false oculta a senha no painel
                    cy.get('.bx-hide').click({
                        multiple: true,
                        force: true
                    });
                    cy.get('button[type="submit"]').click({
                        multiple: true,
                        force: true
                    });
                },
                {
                    validate() {
                        cy.get('.user-img', { timeout: tempoEsperaTimeoutLogin }).should('exist');
                    }
                }
            );
        });
    });

    afterEach(function () {
        const endTime = Date.now();
        const totalTime = (endTime - startTime) / 1000;

        const status =
            this.currentTest.state === 'passed' ? 'Pass' : 'Fail';

        const message = status === 'Pass'
            ? `${quantidadeDocumentos} cadastros de requerimento realizados com sucesso!`
            : this.currentTest.err?.message ||
              'Erro durante execução do teste';

        // Lê o USER novamente para enviar no relatório
        cy.env(['USER']).then(({ USER }) => {
            cy.task('storeTestResult', {
                caseName: caseName,
                status: status,
                message: message,
                totalTime: totalTime,
                user: USER
            });
        });
    });

    it(`Deve cadastrar ${quantidadeDocumentos} requerimentos com sucesso na sessão "${nomeSessao}"`, () => {

        cy.existeSessao(nomeSessao).then((existe) => {
            if (existe) {
                cy.log('A sessão já existe!, seguindo sem cadastro');

            } else {
                cy.log('A sessão não existe!, seguindo pro cadastro');
                cadastrarSessao(tempoEsperaTimeout, null, nomeSessao);
            }

        });

        let quantidadeNecessaria = (quantidadeDocumentos + inicioNumeroDocumento);

        for (let i = inicioNumeroDocumento; i < quantidadeNecessaria; i++) { 
            cy.visit('/');
            cy.get('.mobile-toggle-menu > .bx')
                .should('be.visible', { timeout: tempoEsperaTimeout })
                .and('not.be.disabled')
                .click();

            /* Busca menu */
            
            cy.get('#input-busca-menu').should('be.visible', { timeout: tempoEsperaTimeout }).type('requerimento');
            cy.get('.menu-title').should('be.visible', { timeout: tempoEsperaTimeout }).contains('Projetos');

            // Guilherme: Busca itens que contêm "Requerimentos", mas ignora os que contêm "Recebidos" (pra não dar conflito com os "requerimentos recebidos")
            cy.get('.item-sub-menu')
                .should('be.visible', { timeout: tempoEsperaTimeout })
                .filter(':contains("Requerimentos")')
                .not(':contains("Recebidos")')
                .not(':contains("Recebido")')
                .click();

            cy.get('.btn-primary').should('be.visible', { timeout: tempoEsperaTimeout } ).contains('Novo').click();
            cy.esperar(2);

            // Preenche os campos do documento
            // cy.DefineData('#doc_data_inicio_tramitacao');
            // cy.SorteiaOpcao('#doc_regimes_tramitacoes_id_fk');
            // cy.SorteiaOpcao('#doc_tipo_quorum_id_fk');
            // cy.SorteiaOpcao('#doc_processo_votacao_id_fk');
            cy.SorteiaOpcao('#doc_subtipo_documento_id_fk');
            // cy.SorteiaOpcao('#doc_tipo_situacao_id_fk');
            
            let texto = `[${inicioNumeroDocumento}º] Requerimento para teste da config`;

            if(i <= 2){
                texto = `[CT${inicioNumeroDocumento}] - LEITURA INDIVIDUAL NO EXPEDIENTE`;
            } else if(i <= 4 && i > 2){
                texto = `[CT${inicioNumeroDocumento}] - LEITURA EM LOTE NO EXPEDIENTE`;
            } else if(i <= 6 && i > 4){
                texto = `[CT${inicioNumeroDocumento}] - LEITURA INDIVIDUAL NA ORDEM DO DIA`;
            } else if(i <= 8 && i > 6){
                texto = `[CT${inicioNumeroDocumento}] - LEITURA EM LOTE NA ORDEM DO DIA`;
            }
            
            const fields = {
                // '#doc_mostra_online': true,
                '#doc_ementa': texto,
                // '#doc_justificativa': texto,
            };

            cy.fillFields(fields);
            cy.SelecionaAutoria();
            cy.UpaArquivo();

            // Salva o documento
            cy.getReady('#btnInsereDocumento').click();

            cy.esperar(2);

            cy.cadastraDocumentoNaSessão(nomeSessao, tempoEsperaTimeout);

            cy.log(`${i}º Documento cadastrado com sucesso.`);

            inicioNumeroDocumento += 1;
            cy.esperar(2);
        }
        if (voltarSessao){
            const configuracaoSessao = {
                abrirExpediente: true,
                abrirOrdemDia: false,
                abrirFrequencia: false,
                abrirTribuna: false,
                abrirAta: false
            };
            abrirSessao(tempoEsperaTimeout, configuracaoSessao, nomeSessao);
            cy.abrirAba('Expediente');
        }
    });
});
