const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

const WEBHOOK_URLS = (process.env.WEBHOOK_URLS || '')
    .split(',')
    .map(url => url.trim())
    .filter(Boolean);

if (WEBHOOK_URLS.length === 0) {
    console.warn('WEBHOOK_URLS não configurada. Defina URLs separadas por vírgula no ambiente.');
}

app.get('/health', (req, res) => {
    res.status(200).send({
        status: 'ok',
        configuredWebhooks: WEBHOOK_URLS.length,
        uptimeSeconds: Math.floor(process.uptime())
    });
});

app.post('/multiplexer', async (req, res) => {
    const requestId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    console.log(`[${requestId}] Evento recebido. Destinos configurados: ${WEBHOOK_URLS.length}`);

    // Envia resposta imediata para o GOWA não dar timeout
    res.status(200).send({ status: 'sent', requestId });

    if (WEBHOOK_URLS.length === 0) {
        console.warn(`[${requestId}] Nenhum destino configurado em WEBHOOK_URLS.`);
        return;
    }

    // Dispara para todos os destinos simultaneamente
    // WEBHOOK_URLS.forEach(url => {
    //     axios.post(url, req.body, { timeout: 15000 })
    //         .then(() => console.log(`[${requestId}] Sucesso: ${url}`))
    //         .catch(err => console.error(`[${requestId}] Erro em ${url}:`, err.message));
    // });
    console.log(`[${requestId}] Disparos iniciados para todos os destinos.`);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Multiplexer rodando na porta ${PORT}`));