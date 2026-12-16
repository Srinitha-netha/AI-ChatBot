
document.addEventListener("DOMContentLoaded", function () {

    const chatForm = document.getElementById("chat-form");
    const userInput = document.getElementById("user-input");
    const chatMessages = document.getElementById("chat-messages");
    const sendButton = document.getElementById("send-button");

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function addMessage(content, className, isMarkdown = false) {

        const messageElement = document.createElement("div");
        messageElement.className = className;

        if (
            isMarkdown &&
            typeof marked !== "undefined" &&
            typeof DOMPurify !== "undefined"
        ) {
            const html = marked.parse(content);
            messageElement.innerHTML = DOMPurify.sanitize(html);
        } else {
            messageElement.textContent = content;
        }

        chatMessages.appendChild(messageElement);
        scrollToBottom();

        return messageElement;
    }

    chatForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const message = userInput.value.trim();

        if (!message) return;

        addMessage(message, "user-message");

        userInput.value = "";
        sendButton.disabled = true;
        sendButton.textContent = "Sending...";

        const loadingMessage = addMessage(
            "Thinking...",
            "bot-message"
        );

        try {

            const response = await fetch("/chat", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },

                body: JSON.stringify({
                    message: message
                })

            });

            // Read response as text first
            const responseText = await response.text();

            console.log("HTTP status:", response.status);
            console.log("Response content:", responseText);

            // Check whether the server returned JSON
            let data;

            try {
                data = JSON.parse(responseText);
            } catch (parseError) {

                throw new Error(
                    "The server returned HTML instead of JSON. " +
                    "HTTP status: " + response.status +
                    ". Check your Render deployment logs."
                );

            }

            // Handle HTTP errors
            if (!response.ok) {

                throw new Error(
                    data.detail || "Server request failed."
                );

            }

            if (!data.response) {
                throw new Error("The chatbot returned an empty response.");
            }

            loadingMessage.remove();

            // Display formatted response
            addMessage(
                data.response,
                "bot-message",
                true
            );

            console.log(
                "Model used:",
                data.model || "Not specified"
            );

        } catch (error) {

            console.error("Chatbot error:", error);

            loadingMessage.textContent = error.message;

        } finally {

            sendButton.disabled = false;
            sendButton.textContent = "Send";

            userInput.focus();

        }

    });

});
