# ---- Stage 1: build the jar (also builds the React UI via frontend-maven-plugin) ----
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /workspace

# Copy the pom first so dependency downloads are cached until the pom changes.
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

COPY frontend frontend
COPY src src
RUN mvn -B -DskipTests package

# ---- Stage 2: slim runtime image ----
FROM eclipse-temurin:21-jre
WORKDIR /app

# Run as a non-root user.
RUN useradd --system --no-create-home rag
USER rag

COPY --from=build /workspace/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
