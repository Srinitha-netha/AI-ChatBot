
import os

from fastapi import FastAPI, Request, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
from dotenv import load_dotenv
from google import genai


# Load environment variables
load_dotenv()


# Get Gemini API key
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("GEMINI_API_KEY is missing from .env file")


# Create Gemini client
client = genai.Client(api_key=api_key)


# Create FastAPI application
app = FastAPI()


# Connect static folder
app.mount("/static", StaticFiles(directory="static"), name="static")


# Configure templates folder
templates = Jinja2Templates(directory="templates")


# Define user's message structure
class ChatRequest(BaseModel):
    message: str


# Home route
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

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents="Say hello in one sentence"
        )

        return {"response": response.text}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=request.message
        )

        return {"response": response.text}

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
