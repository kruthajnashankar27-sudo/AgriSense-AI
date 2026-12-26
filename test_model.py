
from transformers import AutoImageProcessor
from transformers import AutoModelForImageClassification

model_name = "neghani/plantvillage-mobilenetv2"

print("Downloading AI model...")

processor = AutoImageProcessor.from_pretrained(
    model_name
)

model = AutoModelForImageClassification.from_pretrained(
    model_name,
    use_safetensors=True
)

model.eval()

processor.save_pretrained("models/plant_disease")
model.save_pretrained("models/plant_disease")

print("AI model downloaded successfully!")
print("Model saved inside models folder.")
print("Number of classes:", model.config.num_labels)
