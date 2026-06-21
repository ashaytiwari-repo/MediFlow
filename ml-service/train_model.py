import os
import joblib
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.metrics import mean_absolute_error, accuracy_score

from xgboost import XGBRegressor, XGBClassifier

os.makedirs("models", exist_ok=True)

df = pd.read_csv("data/patient_data.csv")

X = df[["age", "gender", "diagnosis", "expected_stay"]]

y_days = df["days_remaining"]
y_discharge = df["discharged_in_24h"]

preprocessor = ColumnTransformer(
    transformers=[
        ("cat", OneHotEncoder(handle_unknown="ignore"), ["gender", "diagnosis"]),
        ("num", "passthrough", ["age", "expected_stay"]),
    ]
)

days_model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("model", XGBRegressor(
            n_estimators=120,
            learning_rate=0.08,
            max_depth=4,
            random_state=42,
        )),
    ]
)

discharge_model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        ("model", XGBClassifier(
            n_estimators=120,
            learning_rate=0.08,
            max_depth=4,
            eval_metric="logloss",
            random_state=42,
        )),
    ]
)

X_train, X_test, y_days_train, y_days_test = train_test_split(
    X, y_days, test_size=0.2, random_state=42
)

_, _, y_discharge_train, y_discharge_test = train_test_split(
    X, y_discharge, test_size=0.2, random_state=42
)

days_model.fit(X_train, y_days_train)
discharge_model.fit(X_train, y_discharge_train)

days_pred = days_model.predict(X_test)
discharge_pred = discharge_model.predict(X_test)

print("Days Remaining MAE:", mean_absolute_error(y_days_test, days_pred))
print("Discharge Classifier Accuracy:", accuracy_score(y_discharge_test, discharge_pred))

joblib.dump(days_model, "models/days_remaining_model.pkl")
joblib.dump(discharge_model, "models/discharge_probability_model.pkl")

print("Models saved inside ml-service/models/")