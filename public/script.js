let conversationHistory = [];

const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

form.addEventListener('submit', async function (e) {
  e.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  // Add user message to UI and history
  appendMessage('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });
  input.value = '';

  // Add temporary "Thinking..." message and keep a reference to its element
  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation: conversationHistory }),
    });

    const data = await response.json();

    if (data.result) {
      // Bersihkan bintang dari teks dan gunakan innerText agar baris baru (\n) berfungsi
      const cleanedText = data.result.replace(/\*/g, '');
      thinkingMessageElement.innerText = cleanedText;
      conversationHistory.push({ role: 'model', text: cleanedText });
    } else {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
      conversationHistory.pop(); // Remove failed turn to maintain history integrity
    }
  } catch (error) {
    console.error('Error fetching chat:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
    conversationHistory.pop(); // Remove failed turn to maintain history integrity
  }
});

function appendMessage(sender, text) {
  const msg = document.createElement('div');
  msg.classList.add('message', sender);
  
  // Memastikan elemen pesan mengambil baris baru dan menjaga format teks
  msg.style.display = 'block';
  msg.style.whiteSpace = 'pre-wrap'; 
  msg.innerText = text;

  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
  return msg; // Return the element so we can update its text later
}
