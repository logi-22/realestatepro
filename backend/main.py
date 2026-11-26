
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, Field, Session, create_engine, select
from typing import Optional


# -----------------------------
# DATABASE MODELS
# -----------------------------

class Broker(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    phone: str


class Enquiry(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str
    phone: str = ""
    property_type: str
    message: str


class Project(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str
    description: str = ""
    property_type: str
    location: str
    price: float = 0


# -----------------------------
# DATABASE CONNECTION
# -----------------------------

engine = create_engine(
    "sqlite:///realestate.db",
    connect_args={"check_same_thread": False}
)

SQLModel.metadata.create_all(engine)


# -----------------------------
# FASTAPI APPLICATION
# -----------------------------

app = FastAPI(title="RealEstatePro API")


# -----------------------------
# CORS SETTINGS
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
    "http://localhost:3000",
    "https://YOUR-PROJECT.netlify.app"
],
    allow_methods=["*"],
    allow_headers=["*"]
)


# -----------------------------
# HOME ROUTE
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "RealEstatePro Backend is Running!",
        "status": "success"
    }


# -----------------------------
# COMMON CRUD ROUTES
# -----------------------------

def crud(model, route_name):

    @app.get(f"/{route_name}")
    def list_items():
        with Session(engine) as s:
            return s.exec(select(model)).all()

    @app.delete(f"/{route_name}/{{id}}")
    def delete_item(id: int):
        with Session(engine) as s:
            item = s.get(model, id)

            if not item:
                raise HTTPException(status_code=404, detail="Not found")

            s.delete(item)
            s.commit()

            return {"deleted": id}


# Register CRUD routes
crud(Broker, "brokers")
crud(Enquiry, "enquiries")
crud(Project, "projects")


# -----------------------------
# ADD BROKER
# -----------------------------

@app.post("/brokers")
def add_broker(x: Broker):
    with Session(engine) as s:
        s.add(x)
        s.commit()
        s.refresh(x)
        return x


# -----------------------------
# ADD ENQUIRY
# -----------------------------

@app.post("/enquiries")
def add_enquiry(x: Enquiry):
    with Session(engine) as s:
        s.add(x)
        s.commit()
        s.refresh(x)
        return x


# -----------------------------
# ADD PROJECT
# -----------------------------

@app.post("/projects")
def add_project(x: Project):
    with Session(engine) as s:
        s.add(x)
        s.commit()
        s.refresh(x)
        return x
