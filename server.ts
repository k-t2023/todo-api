import {
    createServer,
    type ServerResponse,
    type IncomingMessage
} from "node:http";
import type { Todo } from "./types.js";


const todos: Todo[] = [
    { "id": 1,"title": "TypeScriptの勉強","completed": false },
    { "id": 2,"title": "Node.jsの勉強","completed": true }
];


let nextId: number = 3;

function sendJson(
    res: ServerResponse,
    statusCode: number,
    data: unknown
): void {
    res.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
    });

    res.end(JSON.stringify(data));
}

function readBody(req: IncomingMessage): Promise<string> {
    return new Promise<string>((resolve, reject) => {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk.toString();
        });

        req.on("end", () => {
            resolve(body);
        });

        req.on("error", (error) => {
            reject(error);
        });
    });
}

async function readJson(req: IncomingMessage): Promise<unknown> {
    let body: string;

    try {
        body = await readBody(req);
    } catch {
        throw new Error("リクエストボディの取得に失敗しました");
    }

    try {
        return JSON.parse(body);
    } catch {
        throw new Error("JSONの形式が正しくありません");
    } 
}

const server = createServer(async(req, res) => {
    if (req.url === "/todos" && req.method === "GET") {
        sendJson(res, 200, todos);
        return;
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

        if (data === null || typeof data !== "object" || !("title" in data) || typeof data.title !== "string" || data.title.trim() === "") {
            sendJson(res, 400, {
                error: "タイトルは空でない文字列で入力してください"
            });
            return;
        }

        console.log(data.title);

        todos.push({
            id: nextId,
            title: data.title,
            completed: false
        });

        nextId++;

        sendJson(res, 201, todos);
        
    } else if (req.url?.startsWith("/todos/") && req.method === "PUT") {
        const parts = req.url.split("/");

        const id = Number(parts[2]);

        if (!Number.isInteger(id) || id <= 0) {
            sendJson(res, 400, {error: "IDは正の整数で指定してください"});
            return;
        }

        console.log("取得したID:", id);
        console.log("IDの型:", typeof id);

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

        if (data === null || typeof data !== "object" || !("title" in data) || typeof data.title !== "string" || data.title.trim() === "") {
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
        const parts = req.url.split("/");
        const id = Number(parts[2]);

        console.log("取得したID:", id);

        if (!Number.isInteger(id) || id <= 0) {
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