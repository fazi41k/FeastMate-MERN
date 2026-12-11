"""
app.py
Flask microservice for FeastMate's intent classifier.
Loads the trained TF-IDF vectorizer + Logistic Regression model and
exposes POST /predict which returns the predicted intent + confidence.

Run:  python3 app.py
Runs on http://localhost:5001
"""
import re
import pickle
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

with open("model.pkl", "rb") as f:
    model = pickle.load(f)
with open("vectorizer.pkl", "rb") as f:
    vectorizer = pickle.load(f)


def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


# Confidence threshold below which we fall back to a generic response
# rather than trusting a low-confidence guess.
CONFIDENCE_THRESHOLD = 0.20


@app.route("/predict", methods=["POST"])
def predict():
    body = request.get_json(silent=True) or {}
    message = body.get("message", "")

    if not message.strip():
        return jsonify({"error": "message is required"}), 400

    cleaned = clean_text(message)
    vec = vectorizer.transform([cleaned])

    intent = model.predict(vec)[0]
    probs = model.predict_proba(vec)[0]
    confidence = float(probs.max())

    if confidence < CONFIDENCE_THRESHOLD:
        intent = "fallback"

    return jsonify({
        "intent": intent,
        "confidence": round(confidence, 4)
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
