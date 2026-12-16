
// Get HTML elements
const chatForm = document.getElementById("chat-form");

const userInput = document.getElementById("user-input");

const chatMessages = document.getElementById("chat-messages");

const sendButton = document.getElementById("send-button");


// Check whether Markdown libraries loaded
if (typeof marked === "undefined" ||
    typeof DOMPurify === "undefined") {

    console.error("Markdown libraries failed to load.");

}


// Configure Markdown
if (typeof marked !== "undefined") {

    marked.setOptions({
        gfm: true,
        breaks: true
    });

}


// Function to display user message
function displayUserMessage(message) {

    const userMessage = document.createElement("div");

    userMessage.className = "user-message";

    userMessage.textContent = message;

    chatMessages.appendChild(userMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// Function to display formatted chatbot response
function displayBotMessage(response) {

    const botMessage = document.createElement("div");

    botMessage.className = "bot-message";

    // Convert Markdown into HTML
    const formattedHTML = marked.parse(response || "");

    // Sanitize HTML before displaying
    botMessage.innerHTML = DOMPurify.sanitize(formattedHTML);

    chatMessages.appendChild(botMessage);

    chatMessages.scrollTop = chatMessages.scrollHeight;

}


// Listen for form submission
chatForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    // Get user's message
    const message = userInput.value.trim();

    if (message === "") {
        return;
    }

    // Display user message
    displayUserMessage(message);

    // Clear input
    userInput.value = "";

    // Disable send button
    sendButton.disabled = true;

    sendButton.textContent = "Sending...";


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


        // Check server response
        if (!response.ok) {

            const errorData = await response.json();

            throw new Error(
                errorData.detail || "Failed to get response from server"
            );

        }


        // Convert response into JSON
        const data = await response.json();


        // Check whether response exists
        if (!data.response) {

            throw new Error("Empty response received from Gemini");

        }


        // Display formatted response
        displayBotMessage(data.response);


    } catch (error) {

        console.error("Chatbot Error:", error);

        // Display actual error
        const errorMessage = document.createElement("div");

        errorMessage.className = "bot-message error-message";

        errorMessage.textContent = "Error: " + error.message;

        chatMessages.appendChild(errorMessage);

        chatMessages.scrollTop = chatMessages.scrollHeight;

    } finally {

        // Enable send button
        sendButton.disabled = false;

        sendButton.textContent = "Send";

        userInput.focus();

    }

});
