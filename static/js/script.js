
// Get HTML elements
const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const chatMessages = document.getElementById("chat-messages");
const sendButton = document.getElementById("send-button");

// Configure Markdown
marked.setOptions({
    gfm: true,
    breaks: true
});

// Listen for form submission
chatForm.addEventListener("submit", async function(event) {

    // Prevent page refresh
    event.preventDefault();

    // Get user's message
    const message = userInput.value.trim();

    // Check empty message
    if (message === "") {
        return;
    }

    // Display user message
    const userMessage = document.createElement("div");
    userMessage.className = "user-message";
    userMessage.textContent = message;

    chatMessages.appendChild(userMessage);

    // Clear input
    userInput.value = "";

    // Scroll to latest message
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Disable button
    sendButton.disabled = true;
    sendButton.textContent = "Sending...";

    try {

        // Send message to FastAPI
        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message
            })
        });

        // Check response
        if (!response.ok) {
            throw new Error("Failed to get response from server");
        }

        // Convert response to JSON
        const data = await response.json();

        // Create chatbot message
        const botMessage = document.createElement("div");
        botMessage.className = "bot-message";

        // Convert Markdown into HTML and sanitize it
        const formattedResponse = marked.parse(data.response || "");

        botMessage.innerHTML = DOMPurify.sanitize(formattedResponse);

        // Display formatted response
        chatMessages.appendChild(botMessage);

        // Scroll to latest message
        chatMessages.scrollTop = chatMessages.scrollHeight;

    } catch (error) {

        // Display error
        const errorMessage = document.createElement("div");
        errorMessage.className = "bot-message";
        errorMessage.textContent =
            "Sorry, something went wrong. Please try again.";

        chatMessages.appendChild(errorMessage);

        console.error("Error:", error);

    } finally {

        // Enable button
        sendButton.disabled = false;
        sendButton.textContent = "Send";

        userInput.focus();
    }

});
