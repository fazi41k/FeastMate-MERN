"""
train_model.py
Trains a TF-IDF + Logistic Regression intent classifier for FeastMate's chatbot.
Saves the fitted vectorizer and model to disk (model.pkl, vectorizer.pkl)
and prints cross-validation accuracy + a confusion matrix for the report.
"""
import re
import pickle
import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, cross_val_predict, train_test_split
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

# 1. Load dataset
df = pd.read_csv("dataset.csv")
print(f"Loaded {len(df)} rows, {df['intent'].nunique()} intents\n")


# 2. Preprocessing
# NOTE: sklearn's built-in English stopword list removes words like "no" and
# "not" -- this silently breaks intents such as "deny" ("no", "not really").
# So we do NOT use stop_words='english' in the vectorizer below.
def clean_text(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


df["clean_text"] = df["text"].apply(clean_text)

X = df["clean_text"]
y = df["intent"]

# 3. Vectorize (TF-IDF, no stopword removal, unigrams + bigrams)
vectorizer = TfidfVectorizer(ngram_range=(1, 2), min_df=1)
X_vec = vectorizer.fit_transform(X)

# 4. Cross-validation (5-fold) to get an honest accuracy estimate
skf = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
model_cv = LogisticRegression(max_iter=1000)
y_pred_cv = cross_val_predict(model_cv, X_vec, y, cv=skf)

cv_accuracy = accuracy_score(y, y_pred_cv)
print(f"5-Fold Cross-Validation Accuracy: {cv_accuracy:.4f} ({cv_accuracy*100:.2f}%)\n")

print("Classification Report (cross-validated):")
print(classification_report(y, y_pred_cv, zero_division=0))

labels = sorted(y.unique())
cm = confusion_matrix(y, y_pred_cv, labels=labels)
cm_df = pd.DataFrame(cm, index=labels, columns=labels)
cm_df.to_csv("confusion_matrix.csv")
print("Confusion matrix saved to confusion_matrix.csv\n")

# 5. Train final model on ALL data (for actual deployment use)
final_model = LogisticRegression(max_iter=1000)
final_model.fit(X_vec, y)

# 6. Held-out sanity check (separate from CV, just to eyeball predictions)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)
X_train_vec = vectorizer.transform(X_train)
X_test_vec = vectorizer.transform(X_test)
sanity_model = LogisticRegression(max_iter=1000)
sanity_model.fit(X_train_vec, y_train)
test_acc = accuracy_score(y_test, sanity_model.predict(X_test_vec))
print(f"Held-out 80/20 test accuracy (sanity check): {test_acc:.4f} ({test_acc*100:.2f}%)\n")

# 7. Save the final model + vectorizer for the Flask service
with open("model.pkl", "wb") as f:
    pickle.dump(final_model, f)
with open("vectorizer.pkl", "wb") as f:
    pickle.dump(vectorizer, f)

print("Saved model.pkl and vectorizer.pkl")

# 8. Quick manual test
samples = [
    "hi there",
    "what pizzas do you have",
    "where is my order",
    "how do i join my friends order",
    "no thanks",
    "what's the meaning of life",
]
sample_vec = vectorizer.transform([clean_text(s) for s in samples])
preds = final_model.predict(sample_vec)
probs = final_model.predict_proba(sample_vec)
print("\nSample predictions:")
for s, p, prob in zip(samples, preds, probs):
    confidence = prob.max()
    print(f"  '{s}' -> {p} (confidence: {confidence:.2f})")
