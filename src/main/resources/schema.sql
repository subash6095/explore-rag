CREATE TABLE IF NOT EXISTS rag_documents (
    id          VARCHAR(64)  PRIMARY KEY,
    file_name   VARCHAR(512) NOT NULL,
    chunk_count INTEGER      NOT NULL
);
