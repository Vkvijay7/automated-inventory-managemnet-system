from fastapi import FastAPI, File, UploadFile
from fastapi.responses import JSONResponse
import pandas as pd
from typing import List
from io import BytesIO
import os

app = FastAPI()

DATA_FILE = "merged_data.csv"

if os.path.exists(DATA_FILE):
    data_store = pd.read_csv(DATA_FILE, parse_dates=["Date"])
    data_store["Month"] = pd.to_datetime(data_store["Date"]).dt.strftime("%B")
else:
    data_store = pd.DataFrame()

def load_data(file: UploadFile):
    content = file.file.read()
    if file.filename.endswith(".csv"):
        df = pd.read_csv(BytesIO(content))
    else:
        df = pd.read_excel(BytesIO(content))
    df["Month"] = pd.to_datetime(df["Date"]).dt.strftime("%B")
    return df

@app.post("/upload")
async def upload_file(file: UploadFile = File(...)):
    global data_store
    try:
        new_df = load_data(file)
        data_store = pd.concat([data_store, new_df], axis=0, ignore_index=True)
        data_store.to_csv(DATA_FILE, index=False)
        return {"message": f"File '{file.filename}' uploaded and merged successfully."}
    except Exception as e:
        return JSONResponse(status_code=400, content={"error": str(e)})

def recommend_stock():
    all_data = data_store.copy()
    if all_data.empty:
        return {"error": "No data available. Upload files first."}

    monthly_sales = all_data.groupby(["Product ID", "Product Name", "Month"]).agg({
        "Units Sold": "sum"
    }).reset_index()

    sales_trend = monthly_sales.pivot(index=["Product ID", "Product Name"], columns="Month", values="Units Sold").fillna(0)

    def detect_trend(row):
        march = row.get("March", 0)
        april = row.get("April", 0)
        may = row.get("May", 0)
        if may > april > march:
            return "Growing"
        elif may < april < march:
            return "Declining"
        else:
            return "Stable"

    sales_trend["Trend"] = sales_trend.apply(detect_trend, axis=1)

    latest = all_data[all_data["Month"].isin(["May", "April"])]
    stock_levels = latest.groupby(["Product ID", "Product Name"]).agg({
        "Stock After Sale": "mean",
        "Reorder Threshold": "mean"
    }).reset_index()

    merged = pd.merge(sales_trend.reset_index(), stock_levels, on=["Product ID", "Product Name"])

    def restock_suggestion(row):
        if row["Stock After Sale"] <= 0.5 * row["Reorder Threshold"]:
            return "Full Stock"
        elif row["Stock After Sale"] < row["Reorder Threshold"]:
            return "Half Stock"
        else:
            return "Sufficient"

    merged["Restock Suggestion"] = merged.apply(restock_suggestion, axis=1)

    recommended = merged[
        (merged["Trend"].isin(["Growing", "Stable"])) &
        (merged["Restock Suggestion"] != "Sufficient")
    ]

    result = recommended[[
        "Product ID", "Product Name", "Trend", "Stock After Sale",
        "Reorder Threshold", "Restock Suggestion"
    ]].to_dict(orient="records")

    return result

@app.get("/recommend")
def get_recommendations():
    recs = recommend_stock()
    if isinstance(recs, dict) and "error" in recs:
        return JSONResponse(status_code=404, content=recs)
    return recs