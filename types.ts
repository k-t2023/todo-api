import type { RowDataPacket } from "mysql2";

export interface Todo {
    id: number;
    title: string;
    completed: boolean;
}

export interface TodoRow extends RowDataPacket {
    id: number;
    title: string;
    completed: number;
}