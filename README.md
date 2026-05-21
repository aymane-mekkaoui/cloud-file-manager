# Cloud File Manager

Full-stack secure file upload web app using React + Spring Boot + Amazon S3.

## Features
- Drag-and-drop upload UI
- File validation
- Upload progress tracking
- Spring Boot 3 REST API
- AWS S3 integration
- Max file size: 50MB

## Backend setup

1. Create an S3 bucket in AWS.
2. Create an IAM user with limited S3 access to that bucket.
3. Set environment variables:

```bash
export AWS_ACCESS_KEY_ID=your_access_key
export AWS_SECRET_ACCESS_KEY=your_secret_key
export AWS_REGION=ca-central-1
export AWS_S3_BUCKET=your_bucket_name
```

On Windows PowerShell:

```powershell
$env:AWS_ACCESS_KEY_ID="your_access_key"
$env:AWS_SECRET_ACCESS_KEY="your_secret_key"
$env:AWS_REGION="ca-central-1"
$env:AWS_S3_BUCKET="your_bucket_name"
```

4. Run backend:

```bash
cd backend
./mvnw spring-boot:run
```

If you do not have Maven wrapper, use:

```bash
mvn spring-boot:run
```

Backend runs on: http://localhost:8080

## Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: http://localhost:5173

## API

POST `/api/files/upload`
- form-data key: `file`
- returns uploaded file metadata and S3 URL.
