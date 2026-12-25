import { createServer } from "node:http";
import { sendJson, readJsonOrRespond } from "./utils/http.js";
import { getTodoId, hasValidTitle, hasValidCompleted } from "./utils/validation.js";
import { createTodo, updateTodo, deleteTodo } from "./repositories/todoRepository.js";
import { handleGetTodos } from "./controllers/todoController.js";

const server = createServer(async(req, res) => {
    if (req.url === "/todos" && req.method === "GET") {
        await handleGetTodos(res);
        return;
    } else if (req.url === "/todos" && req.method === "POST") {
        const result = await readJsonOrRespond(req, res);

        if (result.success === false) {
            return;
        }

        const data = result.data;

        if (hasValidTitle(data) === false) {
            sendJson(res, 400, {
                error: "タイトルは空でない文字列で入力してください"
            });
            return;
        }

        try {
            sendJson(res, 201, await createTodo(data.title));
            return;
        } catch (error) {
            console.error("Todo登録エラー:", error);
            sendJson(res, 500, {error: "Todoの登録に失敗しました"});
        }
        
    } else if (req.url?.startsWith("/todos/") && req.method === "PUT") {
        const id = getTodoId(req.url);

        if(id === null){
            sendJson(res, 400, {error: "IDは正の整数で指定してください"});
            return;
        }

        const result = await readJsonOrRespond(req, res);

        if (result.success === false) {
            return;
        }

        const data = result.data;

        if (hasValidTitle(data) === false) {
            sendJson(res, 400, {
                error: "タイトルは空でない文字列で入力してください"
            });
            return;
        }

        if (hasValidCompleted(data) === false) {
            sendJson(res, 400, {
                error: "completedはboolean型で指定してください"
            });
            return;
        }

        try {
            const todo = await updateTodo(id,data.title,data.completed);
            if (todo === null) {
                sendJson(res, 404, {error: "Todoが見つかりません"});
                return;
            }
            sendJson(res, 200, todo);
        } catch (error) {
            console.error("Todo更新エラー:", error);
            sendJson(res, 500, {error: "Todoの更新に失敗しました"});
        }        

    } else if (req.method === "DELETE" && req.url?.startsWith("/todos/")) {
        const id = getTodoId(req.url);

        if(id === null){
            sendJson(res, 400, {error: "IDは正の整数で指定してください"});
            return;
        }

        try {
            const result = await deleteTodo(id);

            if (result === false) {
                sendJson(res, 404, {error: "Todoが見つかりません"});
                return;
            }
            sendJson(res, 200, {message: "Todoを削除しました"});
        } catch (error) {
            console.error("Todo削除エラー:", error);
            sendJson(res, 500, {error: "Todoの削除に失敗しました"});
        }  
    } else if (req.url === "/") {    
        sendJson(res, 200, { message: "Todo APIへようこそ!",version: "1.0.0" });
    } else {
        sendJson(res, 404, { message: "Not Found" });
    }

});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});