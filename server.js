const http = require('http');
const { WebSocketServer } = require('ws');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

// Simple static file server for ./public
const server = http.createServer((req, res) => {
    if (req.url === '/favicon.ico') {
        res.writeHead(204);
        res.end();
        return;
    }

    const filePath = path.join(
        process.cwd(),
        'public',
        req.url === '/' ? 'index.html' : req.url
    );

    fs.readFile(filePath, (err, data) => {
        if (err) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }

        let type = 'text/html';
        if (filePath.endsWith('.css')) type = 'text/css';
        if (filePath.endsWith('.js')) type = 'application/javascript';

        res.writeHead(200, { 'Content-Type': type });
        res.end(data);
    });
});

const wss = new WebSocketServer({ server });

let currentTemp = Math.floor(Math.random() * 81) - 20; // -20 .. 60

function nextTemp() {
    const delta = Math.floor(Math.random() * 7) - 3; // -3..3
    currentTemp += delta;
    if (currentTemp > 60) currentTemp = 60;
    if (currentTemp < -20) currentTemp = -20;
    return currentTemp;
}

function randomDelay() {
    return 2000 + Math.random() * 3000; // 2-5s
}

function broadcastTemp() {
    const payload = {
        type: 'temperature',
        value: nextTemp(),
        time: new Date().toLocaleTimeString(),
    };

    console.log('Broadcast temperature ->', payload.value);

    wss.clients.forEach((client) => {
        if (client.readyState === 1) client.send(JSON.stringify(payload));
    });

    setTimeout(broadcastTemp, randomDelay());
}

wss.on('connection', (socket, req) => {
    console.log('Client connected');

    // send current temperature immediately when a client connects
    const initial = {
        type: 'temperature',
        value: currentTemp,
        time: new Date().toLocaleTimeString(),
    };
    socket.send(JSON.stringify(initial));

    socket.on('close', () => {
        console.log('Client disconnected');
    });
});

broadcastTemp();

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
