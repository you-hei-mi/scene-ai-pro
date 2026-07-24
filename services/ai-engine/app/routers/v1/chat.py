"""
Chat Completions 端点
支持非流式 (JSON) 和流式 (SSE) 两种响应模式
"""
import json
import time
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.models.chat import ChatRequest, ChatResponse, ChatChoice, Message
from app.services.llm_factory import create_chat_model, get_fallback_chain

router = APIRouter(tags=["chat"])


@router.post("/chat/completions")
async def chat_completions(request: ChatRequest):
    provider = request.apiProvider or "openai"
    api_base = request.apiBase or "https://api.openai.com/v1"
    api_key = request.apiKey or ""
    model = request.model or "gpt-4o-mini"

    if request.stream:
        return StreamingResponse(
            _stream_chat(request, provider, model, api_base, api_key),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
                "X-Accel-Buffering": "no",
            },
        )
    return await _non_stream_chat(request, provider, model, api_base, api_key)


async def _non_stream_chat(
    request: ChatRequest, provider: str, model: str, api_base: str, api_key: str
) -> ChatResponse:
    chat_model = get_fallback_chain(
        provider=provider, model=model, api_base=api_base, api_key=api_key,
        temperature=request.temperature or 0.7, max_tokens=request.max_tokens,
    )
    messages = [{"role": m.role, "content": m.content} for m in request.messages]
    response = await chat_model.ainvoke(messages)
    content = response.content if hasattr(response, "content") else str(response)
    return ChatResponse(
        id=f"chatcmpl-{int(time.time() * 1000)}",
        created=int(time.time()), model=model,
        choices=[ChatChoice(index=0, message=Message(role="assistant", content=content), finish_reason="stop")],
    )


async def _stream_chat(
    request: ChatRequest, provider: str, model: str, api_base: str, api_key: str
):
    chat_id = f"chatcmpl-{int(time.time() * 1000)}"
    try:
        chat_model = create_chat_model(
            provider=provider, model=model, api_base=api_base, api_key=api_key,
            temperature=request.temperature or 0.7,
            max_tokens=request.max_tokens, top_p=request.top_p,
        )
        messages = [{"role": m.role, "content": m.content} for m in request.messages]
        async for chunk in chat_model.astream(messages):
            delta = chunk.content if hasattr(chunk, "content") else ""
            if delta:
                chunk_data = {
                    "id": chat_id, "object": "chat.completion.chunk",
                    "created": int(time.time()), "model": model,
                    "choices": [{"index": 0, "delta": {"content": delta}, "finish_reason": None}],
                }
                yield f"data: {json.dumps(chunk_data)}\n\n"
        final = {
            "id": chat_id, "object": "chat.completion.chunk",
            "created": int(time.time()), "model": model,
            "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}],
        }
        yield f"data: {json.dumps(final)}\n\n"
        yield "data: [DONE]\n\n"
    except Exception as e:
        yield f"data: {json.dumps({'error': str(e)})}\n\n"
        yield "data: [DONE]\n\n"
