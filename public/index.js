window.addEventListener('load', () => {
    const tempEl = document.getElementById('temp');
    const warningEl = document.getElementById('warning');
    const statusEl = document.getElementById('status');
    const limitInput = document.getElementById('limit');

    function wsUrl() {
        const loc = window.location;
        const protocol = loc.protocol === 'https:' ? 'wss' : 'ws';
        return `${protocol}://${loc.hostname}:${loc.port}`;
    }

    let LIMIT = Number(limitInput.value) || 30;
    limitInput.addEventListener('change', () => {
        LIMIT = Number(limitInput.value) || LIMIT;
    });

    const socket = new WebSocket(wsUrl());

    socket.addEventListener('open', () => {
        statusEl.textContent = 'connected';
        statusEl.style.color = 'green';
        console.log('WebSocket connected');
    });

    socket.addEventListener('close', () => {
        statusEl.textContent = 'disconnected';
        statusEl.style.color = 'red';
        console.log('WebSocket closed');
    });

    socket.addEventListener('message', (event) => {
        try {
            const data = JSON.parse(event.data);
            console.log('Received:', data);

            if (data.type === 'temperature') {
                tempEl.textContent = `${data.value} \u00b0C`;

                if (data.value > LIMIT) {
                    warningEl.textContent = `High temperature: ${data.value} °C`;
                } else {
                    warningEl.textContent = '';
                }
            }
        } catch (err) {
            console.error('Invalid message', err);
        }
    });
});
