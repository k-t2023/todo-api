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

export async function updateTodo(id: number,title: string,completed: boolean): Promise<Todo | null> {
    const [result] = await pool.execute<ResultSetHeader>(
        "UPDATE todos SET title = ?, completed = ? WHERE id = ?",
        [title, completed, id]
    );
    
    if (result.affectedRows === 0) {
        return null;
    }
    
    const todo: Todo = {
        id: id,
        title: title,
        completed: completed
    };

    return todo;
}

export async function deleteTodo(id: number): Promise<boolean> {
    const [result] = await pool.execute<ResultSetHeader>(
        "DELETE FROM todos WHERE id = ?",
        [id]
    );
    
    if (result.affectedRows === 0) {
        return false;
    }
    
    return true;
}