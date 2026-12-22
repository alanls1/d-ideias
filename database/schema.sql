-- =============================================================
-- D+Ideias: script de criação do banco de dados (SQLite)
-- =============================================================
-- A aplicação cria estas tabelas sozinha ao iniciar, a partir dos models
-- do Sequelize (backend/src/models). Este script é o SQL equivalente,
-- capturado do log do Sequelize, para criar o banco manualmente se necessário.

CREATE TABLE IF NOT EXISTS `ideas` (
    `id`                  INTEGER     PRIMARY KEY AUTOINCREMENT,
    `author_registration` VARCHAR(10) NOT NULL,              -- RE do autor (texto: pode ter zeros à esquerda)
    `what_to_improve`     TEXT        NOT NULL,              -- O que pode ser melhorado
    `current_process`     TEXT        NOT NULL,              -- Como é feito hoje
    `how_to_improve`      TEXT        NOT NULL,              -- Como pode ser melhorado
    `expected_benefit`    TEXT        NOT NULL,              -- Qual é o benefício
    `registered_on`       DATE        NOT NULL,              -- Data em que a FICHA foi preenchida (AAAA-MM-DD)
    `status`              VARCHAR(20) NOT NULL DEFAULT 'NEW', -- NEW, UNDER_REVIEW, APPROVED, REJECTED
    `archived`            TINYINT(1)  NOT NULL DEFAULT 0,    -- ideias não são apagadas, são arquivadas
    `created_at`          DATETIME    NOT NULL,              -- quando foi digitada no sistema
    `updated_at`          DATETIME    NOT NULL
);

CREATE INDEX IF NOT EXISTS `ideas_author_registration` ON `ideas` (`author_registration`);
CREATE INDEX IF NOT EXISTS `ideas_registered_on`       ON `ideas` (`registered_on`);
CREATE INDEX IF NOT EXISTS `ideas_status`              ON `ideas` (`status`);

-- Comentários do avaliador sobre uma ideia (uma ideia tem N comentários).
CREATE TABLE IF NOT EXISTS `comments` (
    `id`          INTEGER      PRIMARY KEY AUTOINCREMENT,
    `author`      VARCHAR(100) NOT NULL,                     -- nome de quem avaliou
    `content`     TEXT         NOT NULL,
    `created_at`  DATETIME     NOT NULL,
    `idea_id`     INTEGER      NOT NULL
                  REFERENCES `ideas` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS `comments_idea_id` ON `comments` (`idea_id`);
