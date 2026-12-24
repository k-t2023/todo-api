export function getTodoId(url: string): number | null {
    const parts = url.split("/");
    const id = Number(parts[2]);

    if (!Number.isInteger(id) || id <= 0) {
        return null;
    }
    return id;
}

export function hasValidTitle(data: unknown): data is { title: string } {
    if (data === null || typeof data !== "object" || !("title" in data) || typeof data.title !== "string" || data.title.trim() === "") {
        return false;
    }
    return true;
}

export function hasValidCompleted(data: unknown): data is { completed: boolean } {
    if (data === null || typeof data !== "object" || !("completed" in data) || typeof data.completed !== "boolean") {
        return false;
    }
    return true;
}

