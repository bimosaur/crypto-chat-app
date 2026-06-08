const express = require("express");
const app = express()
const path = require('path')
const PORT = process.env.PORT || 3000
const server = app.listen(PORT, () => console.log(`chat server on port ${PORT}`))
const io = require("socket.io")(server)

app.use(express.static(path.join(__dirname, "public")));

let socketsConnected = new Set()
let users = {};

io.on('connection', onConnected)

function onConnected(socket){
    console.log(socket.id)
    socketsConnected.add(socket.id)

    io.emit('total-clients', socketsConnected.size)

    socket.on('disconnect', () => {
        console.log('Socket disconnected',socket.id)
        socketsConnected.delete(socket.id)
        io.emit('total-clients', socketsConnected.size)
    })

    socket.on('message', (data) => {
        console.log(data)
        socket.broadcast.emit('message',data)
    })

    socket.on('feedback', (data) => {
        socket.broadcast.emit('feedback',data)
    })
    
}


