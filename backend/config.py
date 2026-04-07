import os
from pathlib import Path

import firebase_admin
from firebase_admin import credentials, firestore
from dotenv import load_dotenv
from google import genai

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent

firebase_credentials = os.getenv("FIREBASE_CREDENTIALS_PATH", "serviceAccountKey.json")
firebase_credentials_path = Path(firebase_credentials)
if not firebase_credentials_path.is_absolute():
	firebase_credentials_path = BASE_DIR / firebase_credentials_path

gcp_project_id = os.getenv("GCP_PROJECT_ID", "ailabscoimbatore")
gcp_location = os.getenv("GCP_LOCATION", "us-central1")
model_name = os.getenv("GEMINI_MODEL", "gemini-2.0-flash")

# Firebase
cred = credentials.Certificate(str(firebase_credentials_path))
if not firebase_admin._apps:
	firebase_admin.initialize_app(cred)
db = firestore.client()

client = genai.Client(
	vertexai=True,
	project=gcp_project_id,
	location=gcp_location,
)