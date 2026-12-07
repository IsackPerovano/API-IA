from fastapi import FastAPI
import os


async def mandarMensagem (mensagem : str):
    try:
        @app.post(os.getenv("NVIDIA_API_KEY"), json={"message":mensagem})
        res = await requests.post(NVIDIA_API_KEY, json={"message":mensagem})
        return res.json()  
    except Exception as e:
        return {"error": str(e)}




mandarMensagem("qual o tempo de hoje?")
