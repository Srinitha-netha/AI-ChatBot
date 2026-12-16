# 🤖 Python AI Chatbot

An AI-powered chatbot built using **Python, FastAPI, and Google Gemini API**. It provides an interactive web interface where users can ask questions and receive AI-generated responses with properly formatted Markdown content.

The application includes automatic fallback between AI models to improve availability when the primary model experiences temporary service interruptions.

## 🌐 Live Demo

**Try the chatbot:** https://ai-chatbot-zfw2.onrender.com/

## ✨ Features

- **AI-Powered Conversations:** Generate intelligent responses using the Google Gemini API.
- **Interactive Chat Interface:** Clean and responsive web-based chatbot interface.
- **Markdown Rendering:** Display formatted responses with headings, bold text, lists, tables, and code blocks.
- **Automatic Model Fallback:** Switch to a backup Gemini model when the primary model encounters temporary availability errors.
- **Error Handling:** Handle API errors and display meaningful messages.
- **Responsive Design:** Works across desktop and mobile devices.
- **Secure API Configuration:** Store API credentials using environment variables.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Python | Backend programming |
| FastAPI | Backend framework |
| Google Gemini API | AI response generation |
| HTML5 | Webpage structure |
| CSS3 | User interface styling |
| JavaScript | Frontend interaction |
| Marked.js | Markdown rendering |
| DOMPurify | HTML sanitization |
| Jinja2 | HTML templating |
| Uvicorn | ASGI server |
| Render | Cloud deployment |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
AI-ChatBot/
│
├── main.py
├── .env
├── .gitignore
├── requirements.txt
├── README.md
│
├── static/
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       └── script.js
│
└── templates/
    └── index.html
```

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Srinitha-netha/AI-ChatBot.git
```

### 2. Navigate to the project directory

```bash
cd AI-ChatBot
```

### 3. Create a virtual environment

```bash
python -m venv venv
```

Activate the environment:

**Windows:**
```bash
venv\Scripts\activate
```

**Linux / macOS:**
```bash
source venv/bin/activate
```

### 4. Install dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure the Gemini API key

Create a `.env` file in the root directory:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

### 6. Run the application

```bash
uvicorn main:app --reload
```

### 7. Open the application

Visit:

```text
http://127.0.0.1:8000
```

## 🔄 Application Workflow

1. The user enters a question in the chatbot interface.
2. JavaScript captures the message and sends it to the FastAPI backend using an HTTP POST request.
3. FastAPI receives and validates the request.
4. The backend sends the question to the primary Gemini model.
5. If the primary model encounters a temporary availability error, the application retries and attempts the configured backup model.
6. Gemini generates a response.
7. The response is returned to the frontend in JSON format.
8. Marked.js converts Markdown into HTML.
9. DOMPurify sanitizes the generated HTML before displaying the response.

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Displays the chatbot webpage |
| POST | `/chat` | Accepts user messages and generates AI responses |
| GET | `/test-gemini` | Tests the Gemini API connection |
| GET | `/docs` | Displays interactive FastAPI documentation |

### Example API Request

**Endpoint:**
```text
POST /chat
```

**Request Body:**
```json
{
    "message": "Explain Object-Oriented Programming"
}
```

**Example Response:**
```json
{
    "response": "Object-Oriented Programming is...",
    "model": "gemini-3.5-flash-lite"
}
```

## 🚀 Deployment

The application is deployed using **Render**.

Live application:

https://ai-chatbot-zfw2.onrender.com/

Deployment requires the following environment variable to be configured in Render:

```text
GEMINI_API_KEY
```

## 🔐 Security

- API keys are stored in environment variables.
- The `.env` file is excluded from Git tracking.
- DOMPurify sanitizes generated HTML before rendering chatbot responses.

**Never commit your actual API key to GitHub.**

## 🔮 Future Enhancements

- Conversation history and contextual responses.
- User authentication and personalized chat sessions.
- Chat history storage using a database.
- Voice input and text-to-speech functionality.
- Improved error recovery and model selection.
- Downloadable conversation history.

## 👩‍💻 Author

**Srinitha Netha**

GitHub: [Srinitha-netha](https://github.com/Srinitha-netha)

---

⭐ If you find this project interesting, consider giving the repository a star!