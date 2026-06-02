import express from "express";
import { createServer } from "http";
import { Server } from "socket.io"
import { YSocketIO } from "y-socket.io/dist/server";


const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
    cors: {
        origin: "*",
        credentials: true,
        methods: ["GET", "POST"]
    }
});

const ySocketIo=new YSocketIO(io)

ySocketIo.initialize()

app.get("/", (req, res) => {
    res.status(200).json({ message: "Hello world", success: true });
});

app.get("/health", (req, res) => {
    res.status(200).json({ message: "Hello world", success: true });
})

httpServer.listen(3000, () => {
    console.log("Server is running on 3000 port");
})