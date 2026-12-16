
import os
import time
import logging
from pathlib import Path

from fastapi import FastAPI, HTTPException, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai


# Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Load environment variables
load_dotenv(BASE_DIR / ".env")

# Get API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from .env file")


# Gemini client
client = genai.Client(api_key=api_key)


# Model configuration
PRIMARY_MODEL = "gemini-3.5-flash-lite"
BACKUP_MODEL = "gemini-3.8-flash"


# FastAPI application
app = FastAPI(title="Python AI Chatbot")


# Static and template folders
STATIC_DIR = BASE_DIR / "static"
TEMPLATES_DIR = BASE_DIR / "templates"

app.mount(
    "/static",
    StaticFiles(directory=str(STATIC_DIR)),
    name="static"
)

templates = Jinja2Templates(directory=str(TEMPLATES_DIR))


# Request model
class ChatRequest(BaseModel):
    message: str


# Identify temporary errors
def is_temporary_error(error):

    error_message = str(error).upper()

    temporary_codes = [
        "429",
        "500",
        "502",
        "503",
        "504",
        "UNAVAILABLE",
        "RESOURCE_EXHAUSTED",
        "INTERNAL",
        "DEADLINE_EXCEEDED"
    ]

    return any(
        code in error_message
        for code in temporary_codes
    )


# Generate response with automatic fallback
def generate_gemini_response(message):

    # First try the primary model
    for attempt in range(2):

        try:

            logger.info(
                "Trying primary model: %s",
                PRIMARY_MODEL
            )

            response = client.models.generate_content(
                model=PRIMARY_MODEL,
                contents=message
            )

            if not response.text:
                raise RuntimeError("Gemini returned an empty response.")

            logger.info("Primary model succeeded")

            return {
                "response": response.text,
                "model": PRIMARY_MODEL
            }

        except Exception as error:

            logger.warning(
                "Primary model attempt %s failed: %s",
                attempt + 1,
                error
            )

            # Do not retry permanent errors
            if not is_temporary_error(error):
                raise

            # Wait before retrying
            if attempt == 0:
                time.sleep(2)

    # Primary model failed. Try backup model.
    try:

        logger.info(
            "Switching to backup model: %s",
            BACKUP_MODEL
        )

        response = client.models.generate_content(
            model=BACKUP_MODEL,
            contents=message
        )

        if not response.text:
            raise RuntimeError("Backup model returned an empty response.")

        logger.info("Backup model succeeded")

        return {
            "response": response.text,
            "model": BACKUP_MODEL
        }

    except Exception as error:

        logger.exception("Both Gemini models failed")

        if is_temporary_error(error):
            raise HTTPException(
                status_code=503,
                detail=(
                    "Both AI models are temporarily unavailable. "
                    "Please try again in a few moments."
                )
            )

        raise HTTPException(
            status_code=502,
            detail="The AI service could not generate a response."
        )


# Home page
@app.get("/")
def home(request: Request):

    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={}
    )


# Test Gemini connection
@app.get("/test-gemini")
def test_gemini():

    result = generate_gemini_response(
        "Say hello in one sentence."
    )

    return result


# Chat endpoint
@app.post("/chat")
def chat(request: ChatRequest):

    message = request.message.strip()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    result = generate_gemini_response(message)

    return result
