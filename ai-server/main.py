from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"message": "스마트택스 AI 서버 정상 작동!"}