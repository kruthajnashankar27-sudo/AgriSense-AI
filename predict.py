
import torch
from PIL import Image
from transformers import AutoImageProcessor
from transformers import AutoModelForImageClassification

# Load the pretrained AI model
model_path = "models/plant_disease"

print("Loading AI model...")

processor = AutoImageProcessor.from_pretrained(
    model_path,
    local_files_only=True
)

model = AutoModelForImageClassification.from_pretrained(
    model_path,
    local_files_only=True
)

model.eval()

# Load the downloaded leaf image
image = Image.open("uploads/test_leaf.jpg").convert("RGB")

# Prepare the image for the model
inputs = processor(
    images=image,
    return_tensors="pt"
)

# Perform AI prediction
with torch.inference_mode():
    outputs = model(**inputs)

# Calculate confidence scores
probabilities = torch.softmax(outputs.logits, dim=1)

confidence, predicted_class = torch.max(
    probabilities,
    dim=1
)

# Identify the disease
disease = model.config.id2label[predicted_class.item()]

confidence_score = confidence.item() * 100

# Display the prediction
print("\n================================")
print("AgriSense AI - Team KrishiVerse")
print("================================")
print("Prediction:", disease)
print(f"Confidence: {confidence_score:.2f}%")
print("================================")
