const { WebSocketServer, WebSocket } = require('ws');

let webSocketServer = null;

function initWebSocketServer(httpServer) {
  webSocketServer = new WebSocketServer({ server: httpServer });

  webSocketServer.on('connection', (clientSocket) => {
    console.log('WebSocket client connected');

    clientSocket.on('close', () => {
      console.log('WebSocket client disconnected');
    });
  });

  return webSocketServer;
}

function broadcastTaskUpdate(payload) {
  if (!webSocketServer) {
    return;
  }

  const serializedPayload = JSON.stringify(payload);

  webSocketServer.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(serializedPayload);
    }
  });
}

module.exports = { initWebSocketServer, broadcastTaskUpdate };
