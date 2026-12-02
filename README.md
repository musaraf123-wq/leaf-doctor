# Leaf Doctor

Leaf Doctor is an educational website that calculates experimental average and median RGB values from plant leaf photographs. It is not a plant-disease diagnostic system.

## Project Structure

```text
leaf-doctor/
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── vercel.json
├── backend/
│   ├── main.py
│   ├── requirements.txt
│   └── render.yaml
├── .gitignore
└── README.md
```

## 1. Upload the project to GitHub

1. Install Git and VS Code.
2. Open the project folder in VS Code.
3. Run:

```bash
git init
git add .
git commit -m "Create Leaf Doctor project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/leaf-doctor.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

## 2. Run the backend locally

Requirements: Python 3.12 and pip.

```bash
cd backend
python -m venv .venv
```

Windows activation:

```bash
.venv\Scripts\activate
```

macOS/Linux activation:

```bash
source .venv/bin/activate
```

Install and start:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Open `http://localhost:8000/health` for the health endpoint.

## 3. Deploy the backend to Render

1. Sign in at Render and create a Blueprint or New Web Service.
2. Connect the GitHub repository.
3. Set the root directory to `backend` if the service configuration asks for it.
4. Use this start command:

```bash
uvicorn main:app --host 0.0.0.0 --port $PORT
```

5. Set `PYTHON_VERSION=3.12.0`.
6. Set `VERCEL_FRONTEND_ORIGIN` later to the Vercel website origin, for example:

```text
https://your-project.vercel.app
```

7. Add `/health` as the health-check path.
8. Deploy and copy the public HTTPS backend URL.

Render will normally provide a URL similar to:

```text
https://leaf-doctor-api.onrender.com
```

## 4. Configure and deploy the frontend to Vercel

1. Open `frontend/script.js`.
2. Replace the `LEAF_DOCTOR_API_URL` value with your Render HTTPS URL:

```javascript
const LEAF_DOCTOR_API_URL = "https://leaf-doctor-api.onrender.com";
```

3. Commit and push the change:

```bash
git add frontend/script.js
git commit -m "Configure production API URL"
git push
```

4. In Vercel, create a New Project and import `musaraf123-wq/leaf-doctor`.
5. Set the Root Directory to `frontend`.
6. Use no framework preset and select static HTML mode.
7. Deploy.
8. Copy the Vercel HTTPS URL.

## 5. Complete CORS configuration

Return to Render and set:

```text
VERCEL_FRONTEND_ORIGIN=https://your-project.vercel.app
```

Render environment values must not contain a trailing slash. Redeploy the backend.

If you use a custom domain, include both origins separated by commas:

```text
https://your-project.vercel.app,https://leaf.example.com
```

## 6. Updating the project

```bash
git add .
git commit -m "Update Leaf Doctor"
git push origin main
```

Vercel and Render will rebuild automatically when connected to GitHub.

## API

### GET /health

```json
{"status":"healthy","service":"Leaf Doctor API"}
```

### POST /analyze

Send multipart form field `file`. Supported formats are JPG, JPEG, PNG and WEBP. Maximum size is 5 MB.

Example response:

```json
{
  "width": 800,
  "height": 600,
  "pixel_count": 480000,
  "average_rgb":{"red":82.5,"green":122.3,"blue":68.1},
  "median_rgb":{"red":74,"green":118,"blue":62}
}
```

## Testing

- Open `/health` and confirm `status` is `healthy`.
- Upload JPG, PNG and WEBP images.
- Verify preview appears before analysis.
- Verify a file above 5 MB is rejected.
- Verify non-image files and corrupted images are rejected.
- Test with browser developer tools on mobile and desktop widths.

## Educational limitation

RGB measurements describe pixels only. They do not diagnose plant diseases or guarantee a plant's health status.
