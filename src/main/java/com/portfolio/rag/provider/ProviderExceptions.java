package com.portfolio.rag.provider;

/** Failures the API maps to specific HTTP statuses. Messages never contain API keys. */
public final class ProviderExceptions {

    private ProviderExceptions() {}

    /** 404 */
    public static class UnknownProviderException extends RuntimeException {
        public UnknownProviderException(String id) {
            super("Unknown provider: " + id);
        }
    }

    /** 401 */
    public static class ApiKeyException extends RuntimeException {
        public ApiKeyException(String message) {
            super(message);
        }
    }

    /** 503 */
    public static class ProviderUnavailableException extends RuntimeException {
        public ProviderUnavailableException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
