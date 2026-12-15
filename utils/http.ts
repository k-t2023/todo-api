import type {
    ServerResponse,
    IncomingMessage
} from "node:http";

export function sendJson(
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

export  async function readJson(req: IncomingMessage): Promise<unknown> {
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