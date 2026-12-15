import io
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader

MAX_BYTES = 5 * 1024 * 1024  # 5 MB

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    # 1. Cheap checks first: browser-reported type, then size
    if file.content_type != "application/pdf":
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="File is too large (max 5 MB)")

    # 2. Check the actual file signature. Every real PDF starts with %PDF
    if not data.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="File is not a valid PDF")

    # 3. Parse the PDF
    try:
        reader = PdfReader(io.BytesIO(data))
        if reader.is_encrypted:
            raise HTTPException(status_code=400, detail="Password-protected PDFs are not supported")
        text = "\n".join(page.extract_text() or "" for page in reader.pages)
    except HTTPException:
        raise  # let our own errors pass through unchanged
    except Exception:
        raise HTTPException(status_code=400, detail="Could not read this PDF")

    # 4. Scanned PDFs are images, so there is no text layer to extract
    if not text.strip():
        raise HTTPException(
            status_code=422,
            detail="No text found. This PDF may be a scanned image.",
        )

    return {
        "filename": file.filename,
        "pages": len(reader.pages),
        "characters": len(text),
        "text": text,
    }