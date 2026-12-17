import mysql from "mysql2/promise";

function getEnv(key: string): string {
    const value = process.env[key];

    if (value === undefined || value === "") {
        throw new Error(`環境変数 ${key} が設定されていません`);
    }

    return value;
}

export const pool = mysql.createPool({
    host: getEnv("MYSQL_HOST"),
    port: Number(getEnv("MYSQL_PORT")),
    user: getEnv("MYSQL_USER"),
    password: getEnv("MYSQL_PASSWORD"),
    database: getEnv("MYSQL_DATABASE"),
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10,
});