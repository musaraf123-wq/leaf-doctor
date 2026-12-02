// LEAF_DOCTOR_API_URL is configured during deployment.
// Set it to the public HTTPS URL of the Render FastAPI service.
// Do not include a trailing slash. Example: https://leaf-doctor-api.onrender.com
const LEAF_DOCTOR_API_URL = "";

const fileInput = document.getElementById("leafImage");
const chooseButton = document.getElementById("chooseImage");
const uploadArea = document.getElementById("uploadArea");
const uploadPrompt = document.getElementById("uploadPrompt");
const preview = document.getElementById("imagePreview");
const analyzeButton = document.getElementById("analyzeButton");
const loading = document.getElementById("loading");
const results = document.getElementById("results");
const errorMessage = document.getElementById("errorMessage");

const MAX_SIZE = 5 * 1024 * 1024;
const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

function clearError() {
  errorMessage.textContent = "";
  errorMessage.hidden = true;
}

function validateFile(file) {
  if (!file) return "Please choose an image file.";
  if (!acceptedTypes.includes(file.type)) return "Please upload a JPG, JPEG, PNG or WEBP image.";
  if (file.size > MAX_SIZE) return "The selected image is larger than 5 MB.";
  if (file.size === 0) return "The selected image file is empty.";
  return null;
}

function handleFile(file) {
  clearError();
  results.hidden = true;

  const validationError = validateFile(file);
  if (validationError) {
    showError(validationError);
    fileInput.value = "";
    preview.hidden = true;
    uploadPrompt.hidden = false;
    analyzeButton.disabled = true;
    return;
  }

  const previewUrl = URL.createObjectURL(file);
  preview.onload = () => URL.revokeObjectURL(previewUrl);
  preview.src = previewUrl;
  preview.hidden = false;
  uploadPrompt.hidden = true;
  analyzeButton.disabled = false;
}

chooseButton.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (event) => handleFile(event.target.files[0]));

["dragenter", "dragover"].forEach((name) => {
  uploadArea.addEventListener(name, (event) => {
    event.preventDefault();
    uploadArea.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((name) => {
  uploadArea.addEventListener(name, (event) => {
    event.preventDefault();
    uploadArea.classList.remove("dragover");
  });
});

uploadArea.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0];
  handleFile(file);
});

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

analyzeButton.addEventListener("click", async () => {
  clearError();
  const file = fileInput.files[0];
  const validationError = validateFile(file);
  if (validationError) {
    showError(validationError);
    return;
  }

  if (!LEAF_DOCTOR_API_URL || !LEAF_DOCTOR_API_URL.startsWith("https://")) {
    showError("The Leaf Doctor API URL is not configured for deployment.");
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  loading.hidden = false;
  results.hidden = true;
  analyzeButton.disabled = true;

  try {
    const response = await fetch(`${LEAF_DOCTOR_API_URL}/analyze`, {
      method: "POST",
      body: formData
    });

    let data;
    try {
      data = await response.json();
    } catch (_) {
      throw new Error("The server returned an invalid response.");
    }

    if (!response.ok) {
      throw new Error(data.detail || "Image analysis failed.");
    }

    setText("avgRed", data.average_rgb.red.toFixed(1));
    setText("avgGreen", data.average_rgb.green.toFixed(1));
    setText("avgBlue", data.average_rgb.blue.toFixed(1));
    setText("medianRed", data.median_rgb.red);
    setText("medianGreen", data.median_rgb.green);
    setText("medianBlue", data.median_rgb.blue);
    setText("imageWidth", data.width);
    setText("imageHeight", data.height);
    setText("pixelCount", data.pixel_count.toLocaleString());

    const rgb = data.average_rgb;
    document.getElementById("colourPreview").style.backgroundColor =
      `rgb(${Math.round(rgb.red)}, ${Math.round(rgb.green)}, ${Math.round(rgb.blue)})`;

    results.hidden = false;
  } catch (error) {
    showError(error.message || "Unable to connect to Leaf Doctor API. Please try again.");
  } finally {
    loading.hidden = true;
    analyzeButton.disabled = false;
  }
});
