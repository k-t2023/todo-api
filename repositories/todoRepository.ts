import type { TodoRow, Todo } from "../types.js";
import { pool } from "../db/connection.js";

export async function getTodos(): Promise<Todo[]> {
    const [rows] = await pool.query<TodoRow[]>("SELECT * FROM todos");

    const todos: Todo[] = rows.map((row) => {
        return {
            id: row.id,
            title: row.title,
            completed: Boolean(row.completed)
        };
    });

    return todos;
}