import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { Skeleton } from './components/ui/Skeleton';
import { createTodo, deleteTodo, fetchTodos, type Todo, updateTodo } from './api-client/todos';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [busyIds, setBusyIds] = useState<number[]>([]);

  useEffect(() => {
    let mounted = true;
    fetchTodos()
      .then((data) => {
        if (mounted) setTodos(data);
      })
      .catch((err: unknown) => {
        if (mounted) setError(err instanceof Error ? err.message : 'Failed to load todos');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const addBusy = (id: number) => setBusyIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
  const removeBusy = (id: number) => setBusyIds((ids) => ids.filter((busyId) => busyId !== id));

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextText = text.trim();
    if (!nextText) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await createTodo(nextText);
      setTodos((current) => [...current, created]);
      setText('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to create todo');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(todo: Todo) {
    addBusy(todo.id);
    setError(null);
    try {
      const updated = await updateTodo(todo.id, !todo.completed);
      setTodos((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update todo');
    } finally {
      removeBusy(todo.id);
    }
  }

  async function handleDelete(todoId: number) {
    addBusy(todoId);
    setError(null);
    try {
      await deleteTodo(todoId);
      setTodos((current) => current.filter((item) => item.id !== todoId));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete todo');
    } finally {
      removeBusy(todoId);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-10 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-3xl flex-col gap-8">
        <section className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur sm:p-8">
          <div className="mb-6 flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-400/15 p-3 text-emerald-300">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Todo List</h1>
              <p className="text-sm text-slate-300">Keep tasks in sync with the backend contract.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mb-6 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="todo-text">New todo</label>
            <Input
              id="todo-text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Add a new todo"
              aria-required="true"
            />
            <Button type="submit" disabled={submitting || !text.trim()}>
              <Plus className="h-4 w-4" />
              Add todo
            </Button>
          </form>

          {error ? (
            <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
              <Skeleton className="h-16" />
            </div>
          ) : todos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-slate-300">
              <p className="text-lg font-semibold text-slate-100">No todos yet</p>
              <p className="mt-1 text-sm">Create your first item using the form above.</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {todos.map((todo) => {
                const busy = busyIds.includes(todo.id);
                return (
                  <li key={todo.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-lg transition hover:border-emerald-400/40">
                    <div className="flex items-start gap-4">
                      <button
                        type="button"
                        onClick={() => handleToggle(todo)}
                        disabled={busy}
                        className="mt-0.5 rounded-full p-1 transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-emerald-400 disabled:opacity-50"
                        aria-label={todo.completed ? 'Mark todo as incomplete' : 'Mark todo as complete'}
                      >
                        {todo.completed ? (
                          <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                        ) : (
                          <Circle className="h-6 w-6 text-slate-400" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className={`text-base font-medium ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-100'}`}>{todo.text}</p>
                        <p className="text-xs text-slate-400">ID #{todo.id}</p>
                      </div>
                      <Button variant="ghost" onClick={() => handleDelete(todo.id)} disabled={busy} aria-label={`Delete todo ${todo.text}`}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}