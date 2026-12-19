package com.portfolio.rag.service;

import com.portfolio.rag.dto.RagDtos.DocumentInfo;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

/**
 * Tracks which documents are indexed and the progress of the current ingest.
 * Keyed by SHA-256 of the file bytes, so the same file is never indexed twice.
 * Documents live in the rag_documents table (next to the vectors), so they survive restarts;
 * only the transient ingest progress text is kept in memory.
 */
@Component
public class DocumentRegistry {

    private final JdbcTemplate jdbc;
    private volatile String ingestProgress = "";

    public DocumentRegistry(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public Optional<DocumentInfo> find(String documentId) {
        return jdbc.query("SELECT id, file_name, chunk_count FROM rag_documents WHERE id = ?",
                        (rs, i) -> new DocumentInfo(rs.getString("id"), rs.getString("file_name"), rs.getInt("chunk_count")),
                        documentId)
                .stream().findFirst();
    }

    public void register(DocumentInfo info) {
        jdbc.update("DELETE FROM rag_documents WHERE id = ?", info.id());
        jdbc.update("INSERT INTO rag_documents (id, file_name, chunk_count) VALUES (?, ?, ?)",
                info.id(), info.fileName(), info.chunkCount());
    }

    /** @return true if the document was registered */
    public boolean remove(String documentId) {
        return jdbc.update("DELETE FROM rag_documents WHERE id = ?", documentId) > 0;
    }

    public void clear() {
        jdbc.update("DELETE FROM rag_documents");
    }

    public boolean isEmpty() {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM rag_documents", Integer.class);
        return count == null || count == 0;
    }

    /** Documents sorted by file name. */
    public List<DocumentInfo> list() {
        return jdbc.query("SELECT id, file_name, chunk_count FROM rag_documents ORDER BY file_name",
                (rs, i) -> new DocumentInfo(rs.getString("id"), rs.getString("file_name"), rs.getInt("chunk_count")));
    }

    public String progress() {
        return ingestProgress;
    }

    public void setProgress(String progress) {
        this.ingestProgress = progress;
    }
}
