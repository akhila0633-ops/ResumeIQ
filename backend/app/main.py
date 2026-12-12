
import os
import uuid
from pathlib import Path
from google import genai

from dotenv import load_dotenv
from anthropic import Anthropic
from pypdf import PdfReader
from docx import Document

from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware


# Load environment variables
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")
SECRET_KEY = os.getenv("SECRET_KEY")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30")
)

AI_API_KEY = os.getenv("AI_API_KEY")

client = Anthropic(api_key=AI_API_KEY) if AI_API_KEY else None


# FastAPI application
app = FastAPI(
    title="ResumeIQ",
    version="0.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://resumeiq-frontend-gtfp.onrender.com"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

AI_API_KEY = os.getenv("AI_API_KEY")

client = Anthropic(api_key=AI_API_KEY) if AI_API_KEY else None

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

gemini_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)


# Upload directory
UPLOAD_DIR = Path(__file__).parent / "uploaded_resumes"
UPLOAD_DIR.mkdir(exist_ok=True)


# Extract text from PDF and DOCX
def extract_resume_text(file_path: Path):

    extension = file_path.suffix.lower()

    if extension == ".pdf":
        reader = PdfReader(str(file_path))
        text = ""

        for page in reader.pages:
            text += page.extract_text() or ""

        return text

    elif extension == ".docx":
        document = Document(str(file_path))

        text = "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

        return text

    else:
        raise ValueError(
            "Only PDF and DOCX files are supported for text extraction"
        )


# Home API
@app.get("/")
def root():
    return {
        "message": "Welcome to ResumeIQ Backend"
    }


# Upload Resume API
@app.post("/upload-resume/")
async def upload_resume(file: UploadFile = File(...)):

    allowed_extensions = [".pdf", ".docx"]

    filename = file.filename or "resume.pdf"
    extension = Path(filename).suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
          status_code=400,
            detail="Uploaded file is empty"
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be below 10 MB"
        )

    file_id = str(uuid.uuid4())

    file_path = UPLOAD_DIR / f"{file_id}{extension}"
    file_path.write_bytes(content)

    return {
        "message": "Resume uploaded successfully",
        "filename": filename,
        "file_id": file_id
    }


# Test Claude AI API
@app.get("/test-claude")
def test_claude():

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="AI_API_KEY is missing"
        )

    try:
        response = client.messages.create(
            model="claude-sonnet-4-5",
            max_tokens=100,
            messages=[
                {
                    "role": "user",
                    "content": "Say Hello from ResumeIQ"
                }
            ]
        )

        return {
            "message": response.content[0]
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        ) 



# Extract Resume Text API
@app.post("/extract-resume-text/")
async def extract_resume_text_api(file: UploadFile = File(...)):

    allowed_extensions = [".pdf", ".docx"]

    filename = file.filename or "resume.pdf"
    extension = Path(filename).suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be below 10 MB"
        )

    file_id = str(uuid.uuid4())

    file_path = UPLOAD_DIR / f"{file_id}{extension}"
    file_path.write_bytes(content)

    try:
        extracted_text = extract_resume_text(file_path)

        if not extracted_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in resume"
            )

        return {
            "message": "Resume text extracted successfully",
            "filename": filename,
            "file_id": file_id,
            "extracted_text": extracted_text
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
    
@app.get("/test-gemini")
def test_gemini():

    if gemini_client is None:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is missing"
        )

    try:
        response = gemini_client.models.generate_content(
            model="gemini-3.5-flash",
            contents="Say Hello from ResumeIQ"
        )

        return {
            "message": response.text
        }

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
    
# AI Resume Analysis API
@app.post("/analyze-resume/")
async def analyze_resume(file: UploadFile = File(...)):

    if gemini_client is None:
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is missing"
        )

    allowed_extensions = [".pdf", ".docx"]

    filename = file.filename or "resume.pdf"
    extension = Path(filename).suffix.lower()

    if extension not in allowed_extensions:
        raise HTTPException(
            status_code=400,
            detail="Only PDF and DOCX files are allowed"
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty"
        )

    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="File size must be below 10 MB"
        )

    file_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{file_id}{extension}"
    file_path.write_bytes(content)

    try:
        resume_text = extract_resume_text(file_path)

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found"
            )

        prompt = f"""
        You are an expert resume reviewer.

        Analyze the following resume carefully.

        Give the output in these sections:

1. ATS Score out of 100
   - Evaluate formatting, headings, keywords, readability,
     contact details, and ATS compatibility.
2. Resume Score out of 100
   - Evaluate overall resume quality and content.
3. Strengths
4. Weaknesses
5. Missing Skills
6. Improvement Suggestions
7. Overall Feedback

Give realistic scores based only on the uploaded resume.
Do not invent qualifications, skills, or experience.

        Be honest and provide practical suggestions.
        Do not invent qualifications or experience.

        RESUME:
        {resume_text}
        """

        response = gemini_client.models.generate_content(
            model="gemini-3.5-flash",
            contents=prompt
        )

        return {
            "message": "Resume analyzed successfully",
            "filename": filename,
            "file_id": file_id,
            "analysis": response.text
        }

    except HTTPException:
        raise

    except Exception as e:
        raise HTTPException(
                status_code=500,
                detail=str(e)
            )
    
    