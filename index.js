const express = require('express');
const axios = require('axios');
const app = express();

app.use(express.json());

// Configure aqui as URLs das suas aplicações
const WEBHOOK_URLS = [
    'https://sua-app-1.com',
    'https://sua-app-2.com'
];

app.post('/multiplexer', async (req, res) => {
    // Envia resposta imediata para o GOWA não dar timeout
    res.status(200).send({ status: 'sent' });

    // Dispara para todos os destinos simultaneamente
    WEBHOOK_URLS.forEach(url => {
        axios.post(url, req.body)
            .then(() => console.log(`Sucesso: ${url}`))
            .catch(err => console.error(`Erro em ${url}:`, err.message));
    });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Multiplexer rodando na porta ${PORT}`));
