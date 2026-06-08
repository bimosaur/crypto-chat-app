const socket = io()

const totalClient = document.getElementById('total-client')
const messageContainer = document.getElementById('message-container')
const nameInput = document.getElementById('name-input')
const messageForm = document.getElementById('message-form')
const messageInput = document.getElementById('message-input')

const SECRET_KEY = "my-secret-key-123";

messageForm.addEventListener('submit', (e) => {
    e.preventDefault()
    sendMessage()
})

socket.on('total-clients', (data) => {
    totalClient.innerText = `Total Clients: ${data}`
})

function encryptMessage(message) {
    return CryptoJS.AES.encrypt(message, SECRET_KEY).toString();
}

function decryptMessage(cipher) {
    const bytes = CryptoJS.AES.decrypt(cipher, SECRET_KEY);
    return bytes.toString(CryptoJS.enc.Utf8);
}

function sendMessage(){
    if (messageInput.value.trim() === '') return;

    console.log(messageInput.value)
    
    const data ={
        name: nameInput.value,
        message: encryptMessage(messageInput.value),
        dateTime: new Date()
    }
    socket.emit('message', data) 
    addMessagetoUI(true,data)
    messageInput.value = ''
}

socket.on('message',(data) => {
    //console.log(data)
    addMessagetoUI(false,data)
})

function addMessagetoUI(isOwnMsg, data){
    const decryptedMessage = decryptMessage(data.message)

    clearFeedback()
    const element = `
        <li class="${isOwnMsg ? 'message-right' : 'message-left'}">
            <p class="message">
            ${decryptedMessage}
            <span>${data.name}. ${new Date(data.dateTime).toLocaleTimeString()}</span>
            </p>
        </li>
    `

    messageContainer.innerHTML += element;
}
messageInput.addEventListener('focus', (e) => {
    socket.emit('feedback', {
        feedback: `${nameInput.value} is typing...`
    })
})

messageInput.addEventListener('keypress', (e) => {
        socket.emit('feedback', {
        feedback: `${nameInput.value} is typing...`
    })
})

messageInput.addEventListener('blur', (e) => {
        socket.emit('feedback', {
        feedback: ``
    })
})

socket.on('feedback', (data) => {
    clearFeedback()
    const element = `
        <li class="message-feedback">
            <p class="feedback" id="feedback">
                ${data.feedback}
            </p>
        </li>
    `
    messageContainer.innerHTML += element
})

function clearFeedback(){
    document.querySelectorAll('li.message-feedback').forEach(element =>{
        element.parentNode.removeChild(element)
    })


function scrollToBottom(){
    messageContainer.scrollTo(0, messageContainer.scrollHeight)
}

}