from fastapi import FastAPI
import httpx
import os
import asyncio
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}



async def mandarMensagem(mensagem : str): 
    try:
        config = {
            'url' : os.getenv("NVIDIA_API_URL"),
            'headers' : {
                'Content-Type': 'application/json',
                'Authorization' : "Bearer " +  os.getenv("NVIDIA_API_KEY"),
            },
            "json" : {
                'model' : 'nvidia/nemotron-3-nano-omni-30b-a3b-reasoning',
                'messages' : [{
                    'role' : 'user',
                    "content" : mensagem,
                }]
            }
        }

        async with httpx.AsyncClient() as client:
                req = await client.post(**config)
                req.raise_for_status()
                return req.json()
    
    except Exception as e:
        print(e)


resposta = asyncio.run(mandarMensagem("O que é Python?"))
print(resposta)