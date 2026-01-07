from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import asyncio
import random

app = FastAPI(title="Ride Aggregator API")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Location(BaseModel):
    lat: float
    lng: float
    address: str | None = None

class RideRequest(BaseModel):
    pickup: Location
    destination: Location

@app.get("/")
async def root():
    return {"message": "Ride Aggregator API is running"}

async def get_uber_price():
    await asyncio.sleep(0.3)
    base = 150 + random.randint(0, 50)
    return [
        {"provider": "Uber", "type": "UberGo", "price": base, "eta": 3},
        {"provider": "Uber", "type": "UberAuto", "price": base - 40, "eta": 2},
        {"provider": "Uber", "type": "UberBike", "price": base - 80, "eta": 4},
    ]

async def get_ola_price():
    await asyncio.sleep(0.4)
    base = 140 + random.randint(0, 60)
    return [
        {"provider": "Ola", "type": "Mini", "price": base, "eta": 4},
        {"provider": "Ola", "type": "Auto", "price": base - 35, "eta": 3},
        {"provider": "Ola", "type": "Bike", "price": base - 75, "eta": 2},
    ]

async def get_rapido_price():
    await asyncio.sleep(0.2)
    base = 60 + random.randint(0, 20)
    return [
        {"provider": "Rapido", "type": "Bike", "price": base, "eta": 2},
        {"provider": "Rapido", "type": "Auto", "price": base + 40, "eta": 4},
    ]

@app.post("/api/compare")
async def compare_prices(request: RideRequest):
    try:
        # Run all requests in parallel
        results = await asyncio.gather(
            get_uber_price(),
            get_ola_price(),
            get_rapido_price()
        )
        
        # Flatten the list
        all_options = [item for sublist in results for item in sublist]
        
        # Sorting Logic:
        # 1. Category Priority: Bike > Auto > Others (Cars)
        # 2. Provider Priority: Rapido > Ola > Uber
        
        def get_sort_key(ride):
            # Category priority
            cat = ride['type'].lower()
            if 'bike' in cat:
                cat_priority = 0
            elif 'auto' in cat:
                cat_priority = 1
            else:
                cat_priority = 2
                
            # Provider priority
            provider = ride['provider'].lower()
            if provider == 'rapido':
                prov_priority = 0
            elif provider == 'ola':
                prov_priority = 1
            else:
                prov_priority = 2
                
            return (cat_priority, prov_priority, ride['price'])

        sorted_results = sorted(all_options, key=get_sort_key)
        return sorted_results
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
