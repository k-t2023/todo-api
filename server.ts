import { createServer } from "node:http";
import { sendJson, readJson } from "./utils/http.js";
import { getTodoId, hasValidTitle } from "./utils/validation.js";
import { getTodos, createTodo } from "./repositories/todoRepository.js";
import type { Todo } from "./types.js";


const todos: Todo[] = [
    { "id": 1,"title": "TypeScriptの勉強","completed": false },
    { "id": 2,"title": "Node.jsの勉強","completed": true }
];

let nextId: number = 3;

const server = createServer(async(req, res) => {
    if (req.url === "/todos" && req.method === "GET") {
        try {
            sendJson(res, 200, await getTodos());
            return;            
        } catch  (error) {
            console.error("Todo一覧取得エラー:", error);
            sendJson(res,500,{error: "Todo一覧の取得に失敗しました"});
        }
    } else if (req.url === "/todos" && req.method === "POST") {
        let data;

        try {
            data = await readJson(req);
        } catch  (error) {
            if (error instanceof Error) {
                sendJson(res,400,{error: error.message});
            } else {
                sendJson(res,500,{error: "予期しないエラーが発生しました"});
            }
            return;
        }

        console.log("受信データ:", data);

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

        /*todos.push({
            id: nextId,
            title: data.title,
            completed: false
        });

        nextId++;

        sendJson(res, 201, todos);*/
        
    } else if (req.url?.startsWith("/todos/") && req.method === "PUT") {
        const id = getTodoId(req.url);

        if(id === null){
            sendJson(res, 400, {error: "IDは正の整数で指定してください"});
            return;
        }

        const todo = todos.find((todo) => todo.id === id);
        console.log("検索結果:", todo);

        if (todo === undefined) {
            sendJson(res, 404, {error: "Todoが見つかりません"});
            return;
        }

        let data;

        try {
            data = await readJson(req);
        } catch (error){
            if (error instanceof Error) {
                sendJson(res,400,{error: error.message});
            } else {
                sendJson(res,500,{error: "予期しないエラーが発生しました"});
            }
            return;
        }

        if (hasValidTitle(data) === false) {
            sendJson(res, 400, {
                error: "タイトルは空でない文字列で入力してください"
            });
            return;
        }

        if (!("completed" in data) || typeof data.completed !== "boolean") {
            sendJson(res, 400, {error: "completedはboolean型で指定してください"
            });
            return;
        }

        todo.title = data.title;
        todo.completed = data.completed;
        sendJson(res, 200, todo);
    } else if (req.method === "DELETE" && req.url?.startsWith("/todos/")) {
        const id = getTodoId(req.url);

        if(id === null){
            sendJson(res, 400, {error: "IDは正の整数で指定してください"});
            return;
        }

        const index = todos.findIndex((todo) => todo.id === id);

        console.log("検索した位置:", index);

        if (index === -1) {
            sendJson(res, 404, {error: "Todoが見つかりません"});
            return;
        }

        todos.splice(index, 1);
        sendJson(res, 200, {message: "Todoを削除しました"});
    } else if (req.url === "/") {    
        sendJson(res, 200, { message: "Todo APIへようこそ!",version: "1.0.0" });
    } else {
        sendJson(res, 404, { message: "Not Found" });
    }

});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});