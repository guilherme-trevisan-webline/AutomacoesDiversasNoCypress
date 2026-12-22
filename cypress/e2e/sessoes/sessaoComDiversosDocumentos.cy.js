

import {cadastrarRequerimento as requerimento} from '../../support/funcoesDeCadastramento/cadastrarRequerimento';
import {cadastrarIndicacao as indicacao} from '../../support/funcoesDeCadastramento/cadastrarIndicacao';
import {cadastrarProjetoDeLei as projeto} from '../../support/funcoesDeCadastramento/cadastrarProjetoDeLei';
import {cadastrarParecer as parecer} from '../../support/funcoesDeCadastramento/cadastrarParecer';
import {cadastrarSessao} from '../../support/funcoesDeCadastramento/cadastrarSessao';
import {abrirSessao} from '../../support/funcoesDeAbertura/abrirSessao';

describe('Cadastro de sessão com 4 documentos', () => {

    // Variáveis de utilização padrão
    let startTime;
    const caseName = 'Cadastro de sessão com 4 documentos';
    
    // Variáveis do cypress.config
    const loginUrl = Cypress.expose('LOGIN_URL');

    // Variáveis de tempo limite
    const tempoEsperaTimeout = 60000;       // Equivalente à 1 minuto (60 segundos)
    const tempoEsperaTimeoutLogin = 10000;  // Equivalente à 10 segundos

    // Variáveis de quantidade de documentos cadastrados
    const quantidadeIndicacao = 2;
    const quantidadeParecer = 2;
    const quantidadeProjeto = 2;
    const quantidadeRequerimento = 2;

    // Variáveis da sessão
    const nomeSessao = 'TESTE DE MÓDULO - VOTAÇÃO 1.367';               // Variável que define o nome da sessão que será procurada e vinculada
    const voltarSessao = false;

    Cypress.on('uncaught:exception', () => false);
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

    it(`Deve cadastrar ${quantidadeIndicacao} indicações, ${quantidadeParecer} pareceres, ${quantidadeProjeto} projetos de lei e ${quantidadeRequerimento} requerimentos na sessão "${nomeSessao}"`, () => {

        cy.existeSessao(nomeSessao).then((existe) => {
            if (existe) {
                cy.log('A sessão já existe!, seguindo sem cadastro');

            } else {
                cy.log('A sessão não existe!, seguindo pro cadastro');
                cadastrarSessao(tempoEsperaTimeout, null, nomeSessao);
            }

        });

    
        function verificarDocumento(nomeSessao, quantidadeDocumento, idTipoDocumento, funcaoDocumento, configuracao) {
            return cy.task('faltaEsseDocumentoNaSessao', {
                nomeSessao,
                quantidadeDocumento,
                idTipoDocumento
            }).then((falta) => {

                if (falta) {
                    cy.log(`Faltando documentos do tipo ${idTipoDocumento}, iniciando cadastro...`);

                    cadastrar(
                        funcaoDocumento,
                        configuracao,
                        quantidadeDocumento
                    );

                } else {
                    cy.log(`Documentos do tipo ${idTipoDocumento} já cadastrados, pulando...`);
                }
            });
        }

        cy.esperar(1);

        function cadastrar(funcaoDocumento, configuracao, quantidade) {
            for (let i = 0; i < quantidade; i++) {
                funcaoDocumento(tempoEsperaTimeout, configuracao);
                cy.esperar(1);
                cy.cadastraDocumentoNaSessão(
                    nomeSessao,
                    tempoEsperaTimeout
                );
            }
        }

        const configuracaoIndicacao = {
                dataTramitacao: true,
                regimeTramitacao: false,
                tipoQuorum: false,
                situacao: false,
                processoVotacao: false,
                subtipoDocumento: true,
                autoria: true,
                arquivo: true,
                camposTexto: true
        };

        const configuracaoParecer = {
                dataTramitacao: true,
                regimeTramitacao: false,
                tipoQuorum: false,
                processoVotacao: false,
                subtipoDocumento: true,
                situacao: false,
                autoria: true,
                arquivo: true,
                camposDinamicos: true,
                documento: true,
                camposTexto: true
        };

        const configuracaoProjeto = {
                dataDocumento: true,
                dataTramitacao: false,
                dataLimiteTramitacao: false,
                situacao: false,
                regimeTramitacao: false,
                processoVotacao: false,
                tipoQuorum: false,
                autoria: true,
                arquivo: true,
                camposTexto: true
        };
        
        const configuracaoRequerimento = {
                dataTramitacao: false,
                regimeTramitacao: false,
                tipoQuorum: false,
                situacao: false,
                processoVotacao: false,
                subtipoDocumento: true,
                autoria: true,
                arquivo: true,
                camposTexto: true
        };

        verificarDocumento(
            nomeSessao,
            quantidadeIndicacao,
            5,
            indicacao,
            configuracaoIndicacao
        );

        verificarDocumento(
            nomeSessao,
            quantidadeRequerimento,
            3,
            requerimento,
            configuracaoRequerimento
        );

        verificarDocumento(
            nomeSessao,
            quantidadeParecer,
            8,
            parecer,
            configuracaoParecer
        );

        verificarDocumento(
            nomeSessao,
            quantidadeProjeto,
            10,
            projeto,
            configuracaoProjeto
        );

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
