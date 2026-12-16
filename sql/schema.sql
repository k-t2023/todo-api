CREATE TABLE IF NOT EXISTS todos (
    id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE
);

INSERT INTO todos (title, completed)
VALUES ('TypeScriptの勉強', FALSE),
       ('Node.jsの勉強', TRUE);