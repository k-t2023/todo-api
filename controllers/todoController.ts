import { sendJson } from "../utils/http.js";
import { getTodos } from "../repositories/todoRepository.js";
import type { ServerResponse } from "node:http";

export async function handleGetTodos(
    res: ServerResponse
): Promise<void> {
    try {
        sendJson(res, 200, await getTodos());
        return;            
    } catch  (error) {
        console.error("Todo一覧取得エラー:", error);
        sendJson(res,500,{error: "Todo一覧の取得に失敗しました"});
    }

}