
document.addEventListener("DOMContentLoaded", function () {
    const modelName = data.model || "Gemini";
    const chatForm = document.getElementById("chat-form");
    const userInput = document.getElementById("user-input");
    const chatMessages = document.getElementById("chat-messages");
    const sendButton = document.getElementById("send-button");

    // Check whether the required libraries loaded
    if (typeof marked === "undefined") {
        console.error("Marked.js failed to load.");
    }

    if (typeof DOMPurify === "undefined") {
        console.error("DOMPurify failed to load.");
    }

    // Scroll to the latest message
    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    // Create and display a message
    function addMessage(content, className, isMarkdown = false) {

        const messageElement = document.createElement("div");
        messageElement.className = className;

        if (isMarkdown && typeof marked !== "undefined"
            && typeof DOMPurify !== "undefined") {

            const html = marked.parse(content);

            messageElement.innerHTML = DOMPurify.sanitize(html);

        } else {
            messageElement.textContent = content;
        }

        chatMessages.appendChild(messageElement);
        scrollToBottom();

        return messageElement;
    }

    // Handle form submission
    chatForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = userInput.value.trim();

        if (!message) {
            return;
        }

        // Display user's message
        addMessage(message, "user-message");

        // Clear input
        userInput.value = "";

        // Disable button while waiting
        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        // Show loading message
        const loadingMessage = addMessage(
            "Thinking...",
            "bot-message"
        );

        try {

            // Send request to FastAPI
            const response = await fetch("/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })

            });

            // Read server response
            const data = await response.json();

            // Check for errors
            if (!response.ok) {
                throw new Error(
                    data.detail || "Something went wrong."
                );
            }

            // Remove loading message
            loadingMessage.remove();

            // Display formatted Gemini response
            addMessage(
                data.response,
                "bot-message",
                true
            );

            console.log("Response generated using:", modelName);

        } catch (error) {

            console.error("Chat error:", error);

            loadingMessage.textContent =
                "Error: " + error.message;

        } finally {

            // Enable button again
            sendButton.disabled = false;
            sendButton.textContent = "Send";

            userInput.focus();

        }

    });

});
