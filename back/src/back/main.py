from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import httpx
import os
from dotenv import load_dotenv

load_dotenv()
app = FastAPI()


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/items/{item_id}")
def read_item(item_id: int, q: str | None = None):
    return {"item_id": item_id, "q": q}



app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200", "http://127.0.0.1:4200"],
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class Mensagem(BaseModel):
    mensagem: str


@app.post("/mensagem")
async def enviar_mensagem(dados: Mensagem):
    texto = dados.mensagem.strip()
    if not texto:
        raise HTTPException(422, "Digite uma mensagem.")

    url = os.getenv("NVIDIA_API_URL")
    chave = os.getenv("NVIDIA_API_KEY")
    if not url or not chave:
        raise HTTPException(503, "Serviço de IA não configurado.")

    try:
        async with httpx.AsyncClient(timeout=90) as client:
            resultado = await client.post(
                url,
                headers={"Authorization": f"Bearer {chave}"},
                json={
                    "model": "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning",
                    "messages": [{"role": "user", "content": texto}],
                },
            )
            resultado.raise_for_status()
            resposta = resultado.json()["choices"][0]["message"]["content"]
            if not isinstance(resposta, str) or not resposta.strip():
                raise ValueError("Resposta vazia")
            return {"resposta": resposta}
    except httpx.TimeoutException:
        raise HTTPException(504, "A IA demorou para responder.") from None
    except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
        raise HTTPException(502, "Não foi possível obter uma resposta da IA.") from None
