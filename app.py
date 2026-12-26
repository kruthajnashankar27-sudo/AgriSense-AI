
from flask import Flask, render_template, request, jsonify
import requests
import torch
from gtts import gTTS
from io import BytesIO
from flask import send_file
from PIL import Image
from pathlib import Path
from functools import lru_cache
from transformers import AutoImageProcessor
from transformers import AutoModelForImageClassification

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/irrigation", methods=["POST"])
def irrigation():

    data = request.get_json(silent=True) or {}

    thresholds = {
        "Tomato": 40,
        "Maize": 35,
        "Rice": 60,
        "Millet": 25
    }

    try:
        crop = data["crop"]
        moisture = float(data["moisture"])
        rain = float(data["rain"])

        if crop not in thresholds:
            raise ValueError

        if not (0 <= moisture <= 100 and 0 <= rain <= 100):
            raise ValueError

    except (KeyError, ValueError, TypeError):
        return jsonify({
            "error": "Please enter valid farm conditions."
        }), 400

    threshold = thresholds[crop]

    if moisture >= threshold:

        status = "No Irrigation Required"
        message = "Soil moisture meets the configured threshold."
        color = "green"

    elif rain >= 70:

        status = "Wait for Rain"
        message = "Rain is likely. Monitor soil conditions."
        color = "orange"

    else:

        status = "Irrigation Recommended"
        message = "Soil moisture is below the configured threshold."
        color = "blue"

    return jsonify({
        "crop": crop,
        "moisture": moisture,
        "threshold": threshold,
        "status": status,
        "message": message,
        "color": color
    })

@app.route("/weather", methods=["GET"])
def weather():

    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({
            "error": "Please enter a city name."
        }), 400

    try:

        # Step 1: Find city coordinates

        geo_url = "https://geocoding-api.open-meteo.com/v1/search"

        geo_response = requests.get(
            geo_url,
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=10
        )

        geo_response.raise_for_status()
        geo_data = geo_response.json()

        if not geo_data.get("results"):
            return jsonify({
                "error": "Location not found."
            }), 404

        location = geo_data["results"][0]

        latitude = location["latitude"]
        longitude = location["longitude"]

        # Step 2: Retrieve weather data

        weather_url = "https://api.open-meteo.com/v1/forecast"

        weather_response = requests.get(
            weather_url,
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": (
                    "temperature_2m,"
                    "relative_humidity_2m,"
                    "wind_speed_10m"
                ),
                "daily": (
                    "precipitation_probability_max,"
                    "precipitation_sum"
                ),
                "timezone": "auto",
                "forecast_days": 1
            },
            timeout=10
        )

        weather_response.raise_for_status()
        weather_data = weather_response.json()

        current = weather_data["current"]
        daily = weather_data["daily"]

        # Step 3: Send results to frontend

        return jsonify({
            "city": location["name"],
            "state": location.get("admin1", ""),
            "country": location.get("country", ""),
            "temperature": current["temperature_2m"],
            "humidity": current["relative_humidity_2m"],
            "wind_speed": current["wind_speed_10m"],
            "rain_probability": daily[
                "precipitation_probability_max"
            ][0],
            "rainfall": daily["precipitation_sum"][0],
            "source": "Open-Meteo",
            "forecast_date": daily["time"][0]
        })

    except (requests.RequestException, KeyError,
            ValueError, IndexError, TypeError):

        return jsonify({
            "error": "Unable to retrieve weather data. Please try again."
        }), 502

# AI Crop Disease Detection

MODEL_PATH = Path(__file__).resolve().parent / "models" / "plant_disease"


@lru_cache(maxsize=1)
def load_disease_model():

    processor = AutoImageProcessor.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model = AutoModelForImageClassification.from_pretrained(
        MODEL_PATH,
        local_files_only=True
    )

    model.eval()

    return processor, model


@app.route("/predict", methods=["POST"])
def predict_disease():

    if "image" not in request.files:
        return jsonify({
            "error": "Please upload a leaf image."
        }), 400

    file = request.files["image"]

    if not file.filename:
        return jsonify({
            "error": "No image selected."
        }), 400

    try:

        image = Image.open(file.stream)

        if image.width * image.height > 20000000:
            return jsonify({
                "error": "Image is too large."
            }), 400

        image = image.convert("RGB")

    except Exception:

        return jsonify({
            "error": "Please upload a valid image."
        }), 400

    try:

        processor, model = load_disease_model()

        inputs = processor(
            images=image,
            return_tensors="pt"
        )

        with torch.inference_mode():
            outputs = model(**inputs)

        probabilities = torch.softmax(
            outputs.logits,
            dim=1
        )

        confidence, predicted_class = torch.max(
            probabilities,
            dim=1
        )

        label = model.config.id2label[
            predicted_class.item()
        ]

        score = round(confidence.item() * 100, 2)

        disease = label.replace("___", " - ")
        disease = disease.replace("_", " ")

        if score < 70:

            status = "Uncertain"

            advice = (
                "Upload a clearer leaf image and "
                "consult an agricultural expert."
            )

        elif "healthy" in label.lower():

            status = "Likely Healthy"

            advice = (
                "Continue regular monitoring and "
                "maintain suitable growing conditions."
            )

        else:

            status = "Potential Disease"

            advice = (
                "Inspect nearby plants for symptoms "
                "and consult an agricultural expert "
                "before applying any treatment."
            )

        return jsonify({
            "disease": disease,
            "confidence": score,
            "status": status,
            "advice": advice,
            "model": "MobileNetV2",
            "dataset": "PlantVillage"
        })

    except Exception as error:

        app.logger.exception("Prediction failed")

        return jsonify({
            "error": "AI prediction failed."
        }), 500

# KrishiVoice Text-to-Speech API

@app.route("/speak", methods=["POST"])
def speak_text():

    try:
        data = request.get_json(silent=True) or {}

        text = data.get("text", "")
        language = data.get("language", "en")

        if not isinstance(text, str) or not text.strip():
            return jsonify({
                "error": "No text provided"
            }), 400

        if len(text) > 2000:
            return jsonify({
                "error": "Text is too long"
            }), 400

        if language not in ["en", "kn"]:
            return jsonify({
                "error": "Unsupported language"
            }), 400

        audio = BytesIO()

        tts = gTTS(
            text=text,
            lang=language,
            slow=False,
            timeout=15
        )

        tts.write_to_fp(audio)
        audio.seek(0)

        return send_file(
            audio,
            mimetype="audio/mpeg"
        )

    except Exception as e:

        print("Speech generation error:", e)

        return jsonify({
            "error": "Unable to generate speech"
        }), 502


if __name__ == "__main__":
    app.run(debug=True)