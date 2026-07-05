const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

// Load chat history from local storage on page load
document.addEventListener('DOMContentLoaded', () => {
  const chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];
  chatHistory.forEach(({ sender, text }) => appendMessage(sender, text));
});

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Append user message to the chat
  appendMessage('user', userMessage);
  saveMessage('user', userMessage);
  input.value = '';

  try {
    // Send user message to the backend API
    const response = await fetch('http://localhost:8000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        conversation: getChatHistory(),
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch response from the server.');
    }

    const data = await response.json();
    const botMessage = data.output;

    // Append bot response to the chat
    appendMessage('bot', botMessage);
    saveMessage('bot', botMessage);
  } catch (error) {
    console.error('Error communicating with the backend:', error);
    appendMessage('bot', 'Sorry, something went wrong.');
    saveMessage('bot', 'Sorry, something went wrong.');
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  msg.textContent = text;
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function saveMessage(sender, text) {
  const chatHistory = JSON.parse(localStorage.getItem('chatHistory')) || [];
  chatHistory.push({ sender, text });
  localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
}

function getChatHistory() {
  return JSON.parse(localStorage.getItem('chatHistory')) || [];
}