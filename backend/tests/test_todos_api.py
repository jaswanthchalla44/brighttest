# AC-5: Backend automated tests cover successful todo creation, listing, updating, and deletion flows

def test_get_todos_initially_returns_bare_json_array(client):
    response = client.get("/api/todos")
    assert response.status_code == 200
    assert response.json() == []


def test_post_todos_with_text_creates_todo(client):
    response = client.post("/api/todos", json={"text": "Write tests"})
    assert response.status_code == 201
    assert response.json() == {"id": 1, "text": "Write tests", "completed": False}


def test_patch_todo_completed_updates_completion_state(client):
    created = client.post("/api/todos", json={"text": "Toggle me"}).json()
    response = client.patch(f"/api/todos/{created['id']}", json={"completed": True})
    assert response.status_code == 200
    assert response.json() == {"id": created["id"], "text": "Toggle me", "completed": True}


def test_delete_todo_removes_item(client):
    created = client.post("/api/todos", json={"text": "Remove me"}).json()
    response = client.delete(f"/api/todos/{created['id']}")
    assert response.status_code == 204
    assert response.content == b""
    assert client.get("/api/todos").json() == []


def test_post_todos_with_blank_text_returns_422(client):
    response = client.post("/api/todos", json={"text": "   "})
    assert response.status_code == 422


def test_patch_todo_missing_id_returns_404(client):
    response = client.patch("/api/todos/999", json={"completed": True})
    assert response.status_code == 404
    assert response.json() == {"detail": "Todo not found"}


def test_delete_todo_missing_id_returns_404(client):
    response = client.delete("/api/todos/999")
    assert response.status_code == 404
    assert response.json() == {"detail": "Todo not found"}
