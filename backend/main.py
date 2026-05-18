from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import io

app = FastAPI(title="Sales Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Sales Dashboard API is running!"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    contents = await file.read()

    # Try different encodings
    for encoding in ["utf-8", "utf-16", "latin-1", "cp1252"]:
        try:
            df = pd.read_csv(io.StringIO(contents.decode(encoding)))
            break
        except (UnicodeDecodeError, Exception):
            continue

    # Clean column names
    df.columns = df.columns.str.strip().str.lower()

    # Convert numpy types to native Python types
    def clean(val):
        if isinstance(val, (np.integer,)): return int(val)
        if isinstance(val, (np.floating,)): return float(val)
        return val

    # Summary stats
    summary = {}
    for col in df.select_dtypes(include=[np.number]).columns:
        summary[col] = {
            "total": clean(round(df[col].sum(), 2)),
            "average": clean(round(df[col].mean(), 2)),
            "min": clean(round(df[col].min(), 2)),
            "max": clean(round(df[col].max(), 2)),
        }

    # Monthly data
    monthly = []
    if "month" in df.columns:
        monthly = [{k: clean(v) for k, v in row.items()} for row in df.to_dict(orient="records")]

    # Forecast
    forecast = []
    if "sales" in df.columns and len(df) >= 3:
        last = df["sales"].values
        trend = float(np.mean(np.diff(last[-3:].astype(float))))
        for i in range(1, 4):
            forecast.append({
                "month": f"Forecast +{i}",
                "sales": round(float(last[-1]) + trend * i, 2)
            })

    return {
        "filename": file.filename,
        "rows": len(df),
        "columns": list(df.columns),
        "summary": summary,
        "monthly": monthly,
        "forecast": forecast,
    }