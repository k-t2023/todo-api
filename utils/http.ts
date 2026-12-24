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

type ReadJsonResult =
    | { success: true; data: unknown }
    | { success: false };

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

export async function readJson(req: IncomingMessage): Promise<unknown> {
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

export async function readJsonOrRespond( req: IncomingMessage, res: ServerResponse ): Promise<ReadJsonResult> {
    let data: unknown;

    try {
        data = await readJson(req);
    } catch (error){
        if (error instanceof Error) {
            sendJson(res,400,{error: error.message});
        } else {
            sendJson(res,500,{error: "予期しないエラーが発生しました"});
        }
        return { success: false };
    }
    return { success: true, data };
}