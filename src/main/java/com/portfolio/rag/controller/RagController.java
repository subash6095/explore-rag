package com.portfolio.rag.controller;

import com.portfolio.rag.dto.RagDtos.IngestResponse;
import com.portfolio.rag.dto.RagDtos.QueryRequest;
import com.portfolio.rag.dto.RagDtos.QueryResponse;
import com.portfolio.rag.dto.RagDtos.StatusResponse;
import com.portfolio.rag.service.RagService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/rag")
public class RagController {

    public static final String API_KEY_HEADER = "X-Provider-Api-Key";

    private final RagService ragService;

    public RagController(RagService ragService) {
        this.ragService = ragService;
    }

    @Operation(summary = "Ingest a PDF", description = "Parses, chunks, embeds and stores the uploaded PDF.")
    @PostMapping(value = "/ingest", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public IngestResponse ingestPdf(@RequestParam("file") MultipartFile file) throws IOException {
        return ragService.ingestPdf(file);
    }

    @Operation(summary = "Ask a question", description = "Retrieves relevant chunks and answers with the selected chat model.")
    @PostMapping("/query")
    public QueryResponse query(@RequestBody QueryRequest request,
                               @Parameter(description = "API key for providers that need one (e.g. Anthropic)")
                               @RequestHeader(value = API_KEY_HEADER, required = false) String apiKey) {
        return ragService.askQuestion(request.question(), request.chat(), apiKey);
    }

    @Operation(summary = "Vector store status", description = "Lists ingested documents and chunk counts.")
    @GetMapping("/status")
    public ResponseEntity<StatusResponse> status() {
        return ResponseEntity.ok(ragService.getStatus());
    }

    @Operation(summary = "Delete a document", description = "Returns 204 on success, 404 if the id is unknown.")
    @DeleteMapping("/documents/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        return ragService.deleteDocument(id)
                ? ResponseEntity.noContent().build()
                : ResponseEntity.notFound().build();
    }

    @Operation(summary = "Clear the vector store", description = "Removes every ingested document.")
    @DeleteMapping("/clear")
    public ResponseEntity<Map<String, String>> clear() {
        ragService.clearAll();
        return ResponseEntity.ok(Map.of("message", "Vector store cleared."));
    }
}
