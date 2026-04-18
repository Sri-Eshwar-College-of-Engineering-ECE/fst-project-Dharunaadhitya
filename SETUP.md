# Setup Instructions

## Prerequisites

### 1. Install Java 17+
Download from: https://adoptium.net/temurin/releases/
- Select Java 17 (LTS)
- Windows x64 installer
- Add to PATH during installation

### 2. Install Maven
Download from: https://maven.apache.org/download.cgi
- Extract to C:\Program Files\Maven
- Add C:\Program Files\Maven\bin to PATH

### 3. Verify Installation
```bash
java -version    # Should show 17+
mvn -version     # Should show Maven 3.x
```

---

## Alternative: Use IDE

### IntelliJ IDEA
1. Open backend folder as project
2. Right-click CitizenPortalApplication.java
3. Run 'CitizenPortalApplication'

### Eclipse/STS
1. Import as Maven project
2. Right-click project → Run As → Spring Boot App

---

## Running the Application

### Backend (Port 8080)
```bash
cd backend
mvn spring-boot:run
```

### Frontend (Port 3000)
```bash
cd frontend
npm start
```

### Create Admin User
After registering a user, run in psql:
```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your@email.com';
```

---

## Database Configuration
Already configured in application.properties:
- URL: jdbc:postgresql://localhost:5432/citizen_portal
- Username: postgres
- Password: dharun1927
