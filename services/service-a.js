const express = require('express');
const app = express();
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'service-a' }));
app.get('/data', (_req, res) => res.json({ service: 'service-a', data: 'Hello from A' }));

const PORT = 4001;
app.listen(PORT, () => console.log(`Service A running on ${PORT}`));
