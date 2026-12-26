
# 🌱 AgriSense AI

### Smarter Farming. Less Water. Better Harvest.

**Team:** KrishiVerse  
**Team ID:** NH26-T37  
**Hackathon:** NAYASA HACKFEST '26  
**Domain:** Smart Agriculture

## 📌 Overview

AgriSense AI is an intelligent agricultural platform designed to help farmers make informed decisions, conserve water, monitor crop health and access agricultural information in English and Kannada.

## 🎯 Problem Statement

Farmers face challenges such as inefficient irrigation, delayed crop disease detection, unpredictable weather and limited access to agricultural guidance in regional languages.

AgriSense AI integrates these essential services into a single accessible platform.

## 🚀 Key Features

### 💧 Smart Irrigation
- Crop-specific irrigation recommendations
- Soil moisture analysis
- Rain probability-based decision-making

### 🌦️ Live Weather Forecast
- Open-Meteo API integration
- Temperature and humidity monitoring
- Rain probability and wind speed information

### 🌿 AI Crop Disease Detection
- Pretrained MobileNetV2 model
- PlantVillage-based classification
- 38 plant health categories
- Prediction confidence and guidance

### 📊 Water-Saving Analytics
- Daily and monthly water-saving estimates
- Estimated cost savings
- Interactive visual comparisons

### 🎙️ KrishiVoice
- English and Kannada text input
- Bilingual voice recognition
- Automatic spoken and written responses
- Integration with irrigation, weather, water analytics and disease predictions

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| Backend | Python, Flask |
| AI Model | MobileNetV2 |
| Machine Learning | PyTorch, Transformers |
| Image Processing | Pillow |
| Weather | Open-Meteo API |
| Voice Recognition | Web Speech API |
| Text-to-Speech | gTTS |

## 🏗️ System Architecture

User Interface
    ↓
JavaScript Application
    ↓
Python Flask Backend
    ↓
Irrigation Algorithm / AI Model / Weather API
    ↓
Written and Spoken Responses

## 📈 Illustrative Impact

Example water-saving calculation:

- Traditional irrigation: 1,000 litres/day
- Smart irrigation: 650 litres/day
- Daily water savings: 350 litres
- Estimated water reduction: 35%
- Monthly water savings: 10,500 litres
- Estimated monthly cost savings: INR 525

These are illustrative calculations, not measured field results.


## ⚙️ Installation

### 1. Install Python dependencies

    python -m pip install -r requirements.txt

### 2. Download the pretrained AI model

    python test_model.py

Model: neghani/plantvillage-mobilenetv2

Hugging Face:
https://huggingface.co/neghani/plantvillage-mobilenetv2

The script automatically downloads and saves the model
and image processor inside:

    models/plant_disease/

### 3. Start the Flask application

    python -m flask --app app run --port 5001

### 4. Open the application

    http://127.0.0.1:5001/

### Requirements

- Python
- Internet connection
- Chrome or a compatible browser
- Microphone access for voice recognition


## 🌍 Sustainable Development Goals

- SDG 2: Zero Hunger
- SDG 6: Clean Water and Sanitation
- SDG 12: Responsible Consumption and Production
- SDG 13: Climate Action

## ⚠️ Prototype Limitations

- Farm sensor values are simulated or manually entered.
- Irrigation thresholds require agricultural validation.
- Disease predictions are not confirmed diagnoses.
- KrishiVoice uses keyword-based logic.
- Weather and speech services require internet access.

## 🔮 Future Scope

- Real-time IoT soil moisture sensors
- Automated irrigation control
- Additional regional languages
- Field-validated crop disease detection
- Personalized agricultural recommendations
- Mobile application deployment

## 👥 Team KrishiVerse

Developed for NAYASA HACKFEST '26.

**AgriSense AI — Technology for Sustainable Agriculture.**
