import joblib
import json

try:
    model = joblib.load("swine_price_model.pkl")
    with open("real_feature_names.json", "r") as f:
        features = json.load(f)

    print(" ACTUAL MODEL FEATURES:")
    print(f"Total features: {len(features)}")
    print(f"Feature list: {features}")

    print(f" Model can predict for:")
    print(f"- {len([f for f in features if 'hog_type' in f])} hog types") 
    print(f"- {len([f for f in features if 'location' in f])} locations")

    print(f" Model type: {type(model).__name__}")

    input("Press Enter to exit...")
    
except Exception as e:
    print(f" Error: {e}")
    input("Press Enter to exit...")