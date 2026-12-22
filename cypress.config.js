require('dotenv').config(); // Importa env

const { defineConfig } = require('cypress');
const mysql = require('mysql2/promise'); // driver MySQL

module.exports = defineConfig({
  e2e: {
    watchForFileChanges: false, // Faz com que o cypress só rode se clicar para rodar (remove o automático)
    baseUrl: process.env.LOGIN_URL, // Define que a URL de base é a mesma do login no .env
    specPattern: 'cypress/e2e/**/*.cy.{js,ts}',
    supportFile: 'cypress/support/e2e.js',
    numTestsKeptInMemory: 0,
    retries: {runMode: 2, openMode: 2},
    expose: {
      LOGIN_URL: process.env.LOGIN_URL
    },
    env: {
      // Variáveis de sistema
      USER: process.env.USER,
      PASSWORD: process.env.PASSWORD,

      // Variáveis de banco
      DB_HOST: process.env.DB_HOST,
      DB_NAME: process.env.DB_NAME,
      DB_PORT: Number(process.env.DB_PORT),
      DB_USER: process.env.DB_USER,
      DB_PASSWORD: process.env.DB_PASSWORD,

      // Banco NovoWCM
      NOVOWCM_TESTE_NAME: process.env.NOVOWCM_TESTE_NAME,
      NOVOWCM_TESTE_HOST: process.env.NOVOWCM_TESTE_HOST,
      NOVOWCM_TESTE_PORT: Number(process.env.NOVOWCM_TESTE_PORT),
      NOVOWCM_TESTE_USER: process.env.NOVOWCM_TESTE_USER,
      NOVOWCM_TESTE_PASS: process.env.NOVOWCM_TESTE_PASS
    },
    setupNodeEvents(on, config) {
      // Task para armazenar resultado no MySQL
      on('task', {
        async storeTestResult({ caseId, caseName, status, message, totalTime }) {
          const connection = await mysql.createConnection({
            host: config.env.DB_HOST,
            user: config.env.DB_USER,
            password: config.env.DB_PASSWORD,
            database: config.env.DB_NAME,
            port: config.env.DB_PORT
          });

          try {
            const query = `
              INSERT INTO test_results (case_name, status, message, total_time, created_at)
              VALUES (?, ?, ?, ?, NOW())
            `;
            await connection.execute(query, [caseName, status, message, totalTime]);
            return null; // Cypress task precisa retornar algo
          } catch (err) {
            console.error(err);
            return err;
          } finally {
            await connection.end();
          }
        },
        async existeSessao(nome) {
          const conexao = await mysql.createConnection({
              host: config.env.NOVOWCM_TESTE_HOST,
              user: config.env.NOVOWCM_TESTE_USER,
              password: config.env.NOVOWCM_TESTE_PASS,
              database: config.env.NOVOWCM_TESTE_NAME,
              port: config.env.NOVOWCM_TESTE_PORT
          });

          try {
              const [resultado] = await conexao.execute(`
                  SELECT COUNT(*) AS quantidade
                  FROM wcm_sessoes ws
                  WHERE ws.ses_nome = ?
              `, [nome]);

              return resultado[0].quantidade > 0;

          } finally {
              await conexao.end();
          }
      },
      async faltaEsseDocumentoNaSessao({nomeSessao, quantidadeDocumento, idTipoDocumento}) {
          const conexao = await mysql.createConnection({
              host: config.env.NOVOWCM_TESTE_HOST,
              user: config.env.NOVOWCM_TESTE_USER,
              password: config.env.NOVOWCM_TESTE_PASS,
              database: config.env.NOVOWCM_TESTE_NAME,
              port: Number(config.env.NOVOWCM_TESTE_PORT)
          });

          try {
              const [resultado] = await conexao.execute(`
                  SELECT 
                      COUNT(*) AS quantidade
                  FROM 
                      wcm_sessoes_documentos wsd
                  LEFT JOIN 
                      wcm_sessoes ws 
                      ON ws.ses_id = wsd.ses_doc_sessao_id_fk
                  LEFT JOIN 
                      wcm_documentos wd 
                      ON wd.doc_id = wsd.ses_doc_documento_id_fk
                  WHERE 
                      wd.doc_tipo_documento_id_fk = ?
                      AND ws.ses_nome = ?
              `, [idTipoDocumento, nomeSessao]);

              const quantidadeEncontrada = Number(resultado[0].quantidade);

              return (quantidadeEncontrada / 2) < Number(quantidadeDocumento);

          } finally {
              await conexao.end();
            }
        }
      });
    },
  },
});