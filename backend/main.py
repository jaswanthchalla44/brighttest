from contextlib import asynccontextmanager
from typing import List

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# API CONTRACT
# GET  /api/todos
#   response: [
#     {"id": int, "text": str, "completed": bool}, ...
#   ]
# POST /api/todos
#   request:  {"text": str}
#   response: 201 {"id": int, "text": str, "completed": bool}
# PATCH /api/todos/{id}
#   request:  {"completed": bool}
#   response: 200 {"id": int, "text": str, "completed": bool}
# DELETE /api/todos/{id}
#   response: 204 no body

class TodoCreate(BaseModel):
    text: str = Field(..., min_length=1)

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("text must not be blank")
        return value


class TodoUpdate(BaseModel):
    completed: bool


class TodoOut(BaseModel):
    id: int
    text: str
    completed: bool


class TodoStore:
    def __init__(self) -> None:
        self._todos: list[TodoOut] = []
        self._next_id = 1

    def list(self) -> list[TodoOut]:
        return list(self._todos)

    def create(self, text: str) -> TodoOut:
        todo = TodoOut(id=self._next_id, text=text, completed=False)
        self._next_id += 1
        self._todos.append(todo)
        return todo

    def get(self, todo_id: int) -> TodoOut | None:
        return next((todo for todo in self._todos if todo.id == todo_id), None)

    def update(self, todo_id: int, completed: bool) -> TodoOut | None:
        todo = self.get(todo_id)
        if todo is None:
            return None
        todo.completed = completed
        return todo

    def delete(self, todo_id: int) -> bool:
        for index, todo in enumerate(self._todos):
            if todo.id == todo_id:
                del self._todos[index]
                return True
        return False


store = TodoStore()


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="Todo API", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/todos", response_model=List[TodoOut])
async def list_todos() -> list[TodoOut]:
    return store.list()


@app.post("/api/todos", response_model=TodoOut, status_code=status.HTTP_201_CREATED)
async def create_todo(body: TodoCreate) -> TodoOut:
    return store.create(body.text.strip())


@app.patch("/api/todos/{todo_id}", response_model=TodoOut)
async def update_todo(todo_id: int, body: TodoUpdate) -> TodoOut:
    todo = store.update(todo_id, body.completed)
    if todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    return todo


@app.delete("/api/todos/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_todo(todo_id: int) -> None:
    deleted = store.delete(todo_id)
    if not deleted:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    return None
