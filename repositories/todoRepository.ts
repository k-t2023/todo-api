import type { TodoRow, Todo } from "../types.js";
import { pool } from "../db/connection.js";
import type { ResultSetHeader } from "mysql2";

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

export async function createTodo(title: string): Promise<Todo> {
    const [result] = await pool.execute<ResultSetHeader>(
        "INSERT INTO todos (title, completed) VALUES (?, ?)",
        [title, false]
    );

    const todo: Todo = {
        id: result.insertId,
        title: title,
        completed: false
    };

    return todo;

}