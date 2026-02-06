// ===============================
// JobIO Multiplayer Server
// ===============================

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve client files
app.use(express.static("client"));

// Store all players
const players = {};

io.on("connection", (socket) => {
  console.log("Player connected:", socket.id);

  // Player joins
  socket.on("join", (data) => {
    players[socket.id] = {
      id: socket.id,
      name: data.name || "Player",
      x: 400,
      y: 300,
      color: data.color || "hsl(" + Math.random() * 360 + ",70%,60%)",
      money: data.code === "2026game" ? 10000 : 0,
    };

    socket.emit("init", players[socket.id]);
    io.emit("players", players);
  });

  // Player moves
  socket.on("move", (dir) => {
    const p = players[socket.id];
    if (!p) return;

    const speed = 5;
    if (dir === "up") p.y -= speed;
    if (dir === "down") p.y += speed;
    if (dir === "left") p.x -= speed;
    if (dir === "right") p.x += speed;

    io.emit("players", players);
  });

  // Player disconnects
  socket.on("disconnect", () => {
    delete players[socket.id];
    io.emit("players", players);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("JobIO server running on http://localhost:" + PORT);
});
