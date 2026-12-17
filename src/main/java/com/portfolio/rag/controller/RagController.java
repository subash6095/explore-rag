package com.portfolio.rag.controller;

import com.portfolio.rag.dto.RagDtos.IngestResponse;
import com.portfolio.rag.dto.RagDtos.QueryRequest;
import com.portfolio.rag.dto.RagDtos.QueryResponse;
import com.portfolio.rag.dto.RagDtos.StatusResponse;
import com.portfolio.rag.service.RagService;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Map;

@RestController
@RequestMapping("/api/rag")
public class RagController {

    private final RagService ragService;

    public RagController(RagService ragService) {
        this.ragService = ragService;
    }

    @PostMapping(value = "/ingest", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> ingestPdf(@RequestParam("file") MultipartFile file) {
        try {
            IngestResponse response = ragService.ingestPdf(file);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IOException e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to read PDF: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("error", "Indexing failed: " + e.getMessage()));
        }
    }

    @PostMapping("/query")
    public ResponseEntity<?> query(@RequestBody QueryRequest request) {
        try {
            QueryResponse response = ragService.askQuestion(request.question());
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/status")
    public ResponseEntity<StatusResponse> status() {
        return ResponseEntity.ok(ragService.getStatus());
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Map<String, String>> clear() {
        ragService.clearAll();
        return ResponseEntity.ok(Map.of("message", "Vector store cleared."));
    }
}
