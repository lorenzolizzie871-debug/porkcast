import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import json
import os
from datetime import datetime

def calculate_error_rates_by_category(model, X_test, y_test, features, df_test):
    """Calculate ACTUAL error rates per category from test data"""
    predictions = model.predict(X_test)
    errors = np.abs(predictions - y_test)
    
    error_rates = {}
    accuracy_data = {}
    
    hog_types = df_test['hog_type'].unique()
    for hog_type in hog_types:
        hog_mask = df_test['hog_type'] == hog_type
        if hog_mask.sum() > 0:
            hog_errors = errors[hog_mask]
            hog_actual = y_test[hog_mask]
            if len(hog_actual) > 0:
                error_rate = np.mean(hog_errors / hog_actual)
                error_rates[f'hog_type_{hog_type}'] = float(error_rate)
                accuracy = 1 - error_rate
                accuracy_data[f'hog_type_{hog_type}'] = float(accuracy)
    
    locations = df_test['location'].unique()
    for location in locations:
        loc_mask = df_test['location'] == location
        if loc_mask.sum() > 0:
            loc_errors = errors[loc_mask]
            loc_actual = y_test[loc_mask]
            if len(loc_actual) > 0:
                error_rate = np.mean(loc_errors / loc_actual)
                error_rates[f'location_{location}'] = float(error_rate)
                accuracy_data[f'location_{location}'] = float(1 - error_rate)
    
    seasons = df_test['season'].unique()
    for season in seasons:
        season_mask = df_test['season'] == season
        if season_mask.sum() > 0:
            season_errors = errors[season_mask]
            season_actual = y_test[season_mask]
            if len(season_actual) > 0:
                error_rate = np.mean(season_errors / season_actual)
                error_rates[f'season_{season}'] = float(error_rate)
                accuracy_data[f'season_{season}'] = float(1 - error_rate)
    
    diseases = df_test['disease'].unique()
    for disease in diseases:
        disease_mask = df_test['disease'] == disease
        if disease_mask.sum() > 0:
            disease_errors = errors[disease_mask]
            disease_actual = y_test[disease_mask]
            if len(disease_actual) > 0:
                error_rate = np.mean(disease_errors / disease_actual)
                error_rates[f'disease_{disease}'] = float(error_rate)
                accuracy_data[f'disease_{disease}'] = float(1 - error_rate)
    
    return error_rates, accuracy_data

def train_complete_model():
    """
    Train model using ALL features from your actual CSV data
    """
    print(" Training COMPLETE Model - Using ALL Features")
    
    df = pd.read_csv('real_price_data.csv')
    print(f" Loaded {len(df)} records from real_price_data.csv")
    
    df['date'] = pd.to_datetime(df['date'])
    df['month'] = df['date'].dt.month
    df['year'] = df['date'].dt.year
    
    print(f"DATA SUMMARY:")
    print(f"   Date Range: {df['date'].min().strftime('%Y-%m-%d')} to {df['date'].max().strftime('%Y-%m-%d')}")
    print(f"   Hog Types: {df['hog_type'].unique().tolist()}")
    print(f"   Locations: {df['location'].unique().tolist()}")
    print(f"   Seasons: {df['season'].unique().tolist()}")
    print(f"   Disease: {df['disease'].unique().tolist()}")
    print(f"   Holiday: {df['holiday'].unique().tolist()}")
    print(f"   Demand Levels: {df['demand'].unique().tolist()}")
    
    features = pd.DataFrame()
    
    features['feed_cost'] = df['feed_cost']
    features['month'] = df['month']
    features['year'] = df['year']
    
    categorical_columns = ['hog_type', 'location', 'season', 'disease', 'holiday', 'demand']
    
    for col in categorical_columns:
        unique_values = df[col].unique()
        for value in unique_values:
            features[f'{col}_{value}'] = (df[col] == value).astype(int)
    
    target = df['price']
    
    print(f" FEATURE ENGINEERING:")
    print(f"   Total Features: {len(features.columns)}")
    print(f"   Numerical Features: 3 (feed_cost, month, year)")
    print(f"   Categorical Features: {len(categorical_columns)} columns one-hot encoded")
    
    for col in categorical_columns:
        count = len([f for f in features.columns if f.startswith(col)])
        print(f"   - {col}: {count} features")
    
    X_train, X_test, y_train, y_test = train_test_split(
        features, target, test_size=0.2, random_state=42
    )
    
    df_test = df.iloc[X_test.index].copy()
    
    print("\nTRAINING RANDOM FOREST...")
    model = RandomForestRegressor(
        n_estimators=100,
        random_state=42,
        n_jobs=-1
    )
    model.fit(X_train, y_train)
    
    y_pred = model.predict(X_test)
    mae = mean_absolute_error(y_test, y_pred)
    r2 = r2_score(y_test, y_pred)
    
    print(f"\n TRAINING COMPLETE!")
    print(f" PERFORMANCE:")
    print(f"   R² Score: {r2:.4f}")
    print(f"   MAE: ₱{mae:.2f}")
    print(f"   Training Records: {len(X_train)}")
    print(f"   Test Records: {len(X_test)}")

    feature_importance = pd.DataFrame({
        'feature': features.columns,
        'importance': model.feature_importances_
    }).sort_values('importance', ascending=False)
    
    print(f"\n TOP 10 MOST IMPORTANT FEATURES:")
    for i, row in feature_importance.head(10).iterrows():
        print(f"   {row['feature']}: {row['importance']:.4f}")
    
    print(f"\n CALCULATING CONFIDENCE METRICS...")
    error_rates, accuracy_data = calculate_error_rates_by_category(model, X_test, y_test, features, df_test)
    
    confidence_metrics = {
        'base_model_accuracy': float(r2),
        'mae': float(mae),
        'error_rates_by_category': error_rates,
        'accuracy_by_category': accuracy_data,
        'training_date': datetime.now().isoformat(),
        'total_samples': len(df),
        'test_samples': len(X_test)
    }
    
    joblib.dump(model, 'swine_price_model.pkl')
    
    feature_names = list(features.columns)
    with open('feature_names.json', 'w') as f:
        json.dump(feature_names, f, indent=2)
    
    with open('confidence_metrics.json', 'w') as f:
        json.dump(confidence_metrics, f, indent=2)
    
    print(f"\n COMPLETE MODEL SAVED:")
    print(f"   Model: swine_price_model.pkl")
    print(f"   Features: feature_names.json ({len(feature_names)} features)")
    print(f"   Confidence: confidence_metrics.json")
    
    print(f"\n CONFIDENCE RANGES BY CATEGORY:")
    
    print(f"   Hog Types:")
    for hog_type in df['hog_type'].unique():
        accuracy = accuracy_data.get(f'hog_type_{hog_type}', 0.85)
        print(f"     - {hog_type}: {accuracy*100:.1f}%")
    
    print(f"   Locations (Sample):")
    for location in list(df['location'].unique())[:5]:
        accuracy = accuracy_data.get(f'location_{location}', 0.80)
        print(f"     - {location}: {accuracy*100:.1f}%")
    
    print(f"   Seasons:")
    for season in df['season'].unique():
        accuracy = accuracy_data.get(f'season_{season}', 0.85)
        print(f"     - {season}: {accuracy*100:.1f}%")
    
    return model

if __name__ == "__main__":
    train_complete_model()