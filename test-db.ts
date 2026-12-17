import type { TodoRow, Todo } from "./types.js";
import { pool } from "./db/connection.js";

async function testConnection(): Promise<void> {
    try {
        const [rows] = await pool.query<TodoRow[]>("SELECT * FROM todos");

        const todos: Todo[] = rows.map((row) => {
            return {
                id: row.id,
                title: row.title,
                completed: Boolean(row.completed)
            };
        });

        console.log(todos);
    } catch (error) {
        console.error("DB接続・SQL実行エラー:", error);
    } finally {
        await pool.end();
    }
}

testConnection();