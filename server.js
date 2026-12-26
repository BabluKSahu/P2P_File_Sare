const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

io.on('connection', (socket) => {
  socket.on('join-room', (roomId) => {
    socket.join(roomId);
    const room = io.sockets.adapter.rooms.get(roomId);
    if (room && room.size === 2) {
      // Tell the first user to initiate the WebRTC connection
      socket.to(roomId).emit('peer-joined');
    }
  });

  // Relay WebRTC signaling messages
  socket.on('signal', ({ roomId, data }) => {
    socket.to(roomId).emit('signal', data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Signaling server running on port ${PORT}`));
