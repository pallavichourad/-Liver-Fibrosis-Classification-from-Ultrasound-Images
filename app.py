import os
from flask import Flask, render_template, request, redirect, url_for
from PIL import Image
import numpy as np
from werkzeug.utils import secure_filename
import torch
import torch.nn.functional as F
import torchvision.transforms as T
import timm

app = Flask(__name__)

# ----------------------------
# Config
# ----------------------------
DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
NUM_CLASSES = 5
CLASS_NAMES = ["F0 - No Fibrosis", "F1 - Portal Fibrosis", "F2 - Periportal", "F3 - Septal", "F4 - Cirrhosis"]
STAGE_INFO = {
    "F0 - No Fibrosis": "Healthy liver tissue with no significant scarring. Routine monitoring is usually sufficient.",
    "F1 - Portal Fibrosis": "Early fibrosis limited to the portal tracts. Often reversible with treatment of the underlying cause.",
    "F2 - Periportal": "Fibrosis extends beyond portal areas with occasional septa. Indicates progression and higher risk of advancing disease.",
    "F3 - Septal": "Numerous fibrous septa bridging portal tracts and veins. Advanced fibrosis with high risk of progression to cirrhosis.",
    "F4 - Cirrhosis": "Established cirrhosis with architectural distortion and regenerative nodules. Requires close specialist follow-up.",
}

# Get the directory where this script is located
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
# Normalize the path to handle any nested directory issues
BASE_DIR = os.path.normpath(BASE_DIR)

MODELS_DIR = os.path.join(BASE_DIR, "models")
STATIC_DIR = os.path.join(BASE_DIR, "static")
UPLOAD_DIR = os.path.join(STATIC_DIR, "uploads")
GRAPHS_DIR = os.path.join(STATIC_DIR, "graphs")

# Ensure directories exist
try:
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    os.makedirs(GRAPHS_DIR, exist_ok=True)
except OSError as e:
    print(f"Warning: Could not create directories: {e}")

ALLOWED_EXTS = {"png", "jpg", "jpeg"}

# Your trained weights (update names if yours differ)
MODEL_PATHS = {
    "CoAtNet-0":        os.path.join(MODELS_DIR, "coatnet.pth"),
    "ResNet50":         os.path.join(MODELS_DIR, "resnet_model.pth"),
    "ConvNeXt-Base":    os.path.join(MODELS_DIR, "convnext.pth"),
    "DenseNet121":      os.path.join(MODELS_DIR, "densenet.pth"),
    "Swin Transformer": os.path.join(MODELS_DIR, "swin.pth"),
}

# ----------------------------
# Image Transform
# ----------------------------
transform = T.Compose([
    T.Resize((224, 224)),
    T.ToTensor(),
    T.Normalize([0.485, 0.456, 0.406],
                [0.229, 0.224, 0.225]),
])

# ----------------------------
# Model Loader Helpers
# ----------------------------
def build_arch(name: str):
    """
    Create the correct timm model architecture for each key.
    """
    if name == "CoAtNet-0":
        return timm.create_model("coatnet_0_rw_224", pretrained=False, num_classes=NUM_CLASSES)
    if name == "ResNet50":
        return timm.create_model("resnet50", pretrained=False, num_classes=NUM_CLASSES)
    if name == "ConvNeXt-Base":
        return timm.create_model("convnext_base", pretrained=False, num_classes=NUM_CLASSES)
    if name == "DenseNet121":
        return timm.create_model("densenet121", pretrained=False, num_classes=NUM_CLASSES)
    if name == "Swin Transformer":
        return timm.create_model("swin_base_patch4_window7_224", pretrained=False, num_classes=NUM_CLASSES)
    raise ValueError(f"Unknown model key: {name}")

def load_model(model_key: str, weights_path: str):
    model = build_arch(model_key)
    # strict=False allows small classifier naming diffs
    state = torch.load(weights_path, map_location=DEVICE)
    model.load_state_dict(state, strict=False)
    model.to(DEVICE)
    model.eval()
    return model

# Load all models once at startup
MODELS = {}
for k, p in MODEL_PATHS.items():
    if os.path.isfile(p):
        MODELS[k] = load_model(k, p)
    else:
        print(f"[WARN] Missing weights for {k}: {p}")

# ----------------------------
# Prediction util
# ----------------------------
def allowed_file(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTS

def predict_image(image_path: str):
    img = Image.open(image_path).convert("RGB")
    x = transform(img).unsqueeze(0).to(DEVICE)

    results = {}
    with torch.no_grad():
        for name, model in MODELS.items():
            logits = model(x)
            probs = F.softmax(logits, dim=1)[0]
            conf, pred_idx = torch.max(probs, dim=0)
            results[name] = {
                "label": CLASS_NAMES[pred_idx.item()],
                "confidence": round(conf.item() * 100, 2)
            }
    return results

def is_valid_image_file(file_storage) -> bool:
    """Validate that the uploaded file is an actual image based on MIME type and PIL verification."""
    if not file_storage:
        return False
    # Quick MIME-type gate
    content_type = (file_storage.content_type or "").lower()
    if not content_type.startswith("image/"):
        return False
    # Verify with PIL without fully loading into memory
    try:
        img = Image.open(file_storage.stream)
        img.verify()  # type: ignore[attr-defined]
        file_storage.stream.seek(0)
        return True
    except Exception:
        file_storage.stream.seek(0)
        return False

def is_ultrasound_like(image: Image.Image) -> bool:
    """
    Heuristic to detect ultrasound-like images:
    - Ultrasound images are typically low-saturation (grayscale-dominant)
    - They often contain a higher ratio of dark pixels (black background)
    This is a conservative check and may reject colorful/non-medical photos.
    """
    try:
        # Downscale for speed
        small = image.convert("RGB").resize((256, 256))
        hsv = np.array(small.convert("HSV"))
        s = hsv[:, :, 1].astype(np.float32)
        v = hsv[:, :, 2].astype(np.float32)

        high_sat_ratio = float(np.mean(s > 64))  # proportion of colorful pixels
        very_dark_ratio = float(np.mean(v < 40))  # near-black background proportion
        dark_ratio = float(np.mean(v < 80))

        # Rules: if too colorful and not predominantly dark -> likely not ultrasound
        if high_sat_ratio > 0.25 and dark_ratio < 0.20:
            return False
        # If virtually no dark background at all and also fairly colorful -> likely not ultrasound
        if very_dark_ratio < 0.02 and high_sat_ratio > 0.35:
            return False
        return True
    except Exception:
        # If we cannot analyze, be conservative and allow (will still be medical image only)
        return True

def infer_model_label(filename: str) -> str:
    name = filename.lower()
    if "resnet" in name:
        return "ResNet50"
    if "coatnet" in name or "co_at" in name or "co-at" in name:
        return "CoAtNet-0"
    if "convnext" in name or "conv-next" in name:
        return "ConvNeXt-Base"
    if "densenet" in name:
        return "DenseNet121"
    if "swin" in name:
        return "Swin Transformer"
    return "Model"

# ----------------------------
# Routes
# ----------------------------
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/graphs")
def graphs():
    images = []
    order_labels = [
        "ConvNeXt-Base",
        "DenseNet121",
        "Swin Transformer",
        "CoAtNet-0",
        "ResNet50",
    ]
    if os.path.isdir(GRAPHS_DIR):
        graph_files = [
            f for f in sorted(os.listdir(GRAPHS_DIR))
            if f.lower().endswith((".png", ".jpg", ".jpeg"))
        ]
        for idx, f in enumerate(graph_files):
            label = order_labels[idx] if idx < len(order_labels) else infer_model_label(f)
            images.append({
                "url": url_for("static", filename=f"graphs/{f}"),
                "label": label
            })
    return render_template("graphs.html", graphs=images)

@app.route("/prediction", methods=["GET", "POST"])
def prediction():
    if request.method == "POST":
        file = request.files.get("image")
        if not file or file.filename == "":
            return render_template("prediction.html", error="Please choose an image to upload.", results=None)

        # Extension and MIME validation
        if not allowed_file(file.filename) or not is_valid_image_file(file):
            return render_template("prediction.html", error="Only image files are allowed (PNG, JPG, JPEG).", results=None)

        # Secure the filename
        filename = secure_filename(file.filename)
        if not filename:
            return render_template("prediction.html", error="Invalid filename.", results=None)
        
        # Normalize the path to avoid Windows path issues
        save_path = os.path.normpath(os.path.join(UPLOAD_DIR, filename))
        
        # Ensure upload directory exists
        try:
            os.makedirs(UPLOAD_DIR, exist_ok=True)
        except OSError as e:
            return render_template("prediction.html", error=f"Could not create upload directory: {str(e)}", results=None)

        # Validate ultrasound-like content
        try:
            img_for_check = Image.open(file.stream).convert("RGB")
            file.stream.seek(0)
        except Exception:
            return render_template("prediction.html", error="Could not read the image file.", results=None)

        if not is_ultrasound_like(img_for_check):
            return render_template(
                "prediction.html",
                error="This does not appear to be a liver ultrasound image. Please upload a valid liver ultrasound.",
                results=None
            )

        # Save and run prediction
        try:
            file.save(save_path)
        except OSError as e:
            return render_template("prediction.html", error=f"Could not save file: {str(e)}. Path: {save_path}", results=None)
        results = predict_image(save_path)

        # Simple consensus assistant: most common predicted label across models
        consensus = None
        if results:
            from collections import Counter

            labels = [r["label"] for r in results.values()]
            most_common, _ = Counter(labels).most_common(1)[0]
            consensus = {
                "label": most_common,
                "description": STAGE_INFO.get(most_common, ""),
                "models_in_agreement": sum(1 for v in results.values() if v["label"] == most_common),
                "total_models": len(results),
            }

        image_url = url_for("static", filename=f"uploads/{filename}")
        return render_template("prediction.html", results=results, image_url=image_url, consensus=consensus)

    return render_template("prediction.html", results=None, consensus=None)

if __name__ == "__main__":
    app.run(debug=True)
