
# Build stage
FROM maven:3.9-eclipse-temurin-25 AS build

WORKDIR /app

# Copy Maven project files
COPY pom.xml .
COPY .mvn .mvn
COPY src src

# Build Spring Boot application
RUN mvn clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:25-jre

WORKDIR /app

# Copy generated JAR
COPY --from=build /app/target/*.jar app.jar

# Expose application port
EXPOSE 8080

# Start Spring Boot application
ENTRYPOINT ["java", "-jar", "app.jar"]
