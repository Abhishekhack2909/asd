const express = require('express');
const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'service-b' }));
app.get('/data', (_req, res) => res.json({ service: 'service-b', data: 'Hello from B' }));

const PORT = 4002;
app.listen(PORT, () => console.log(`Service B running on ${PORT}`));
