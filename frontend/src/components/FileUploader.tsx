import { useRef, useState } from 'react';
import { CloudUpload, FileCheck2, Loader2, XCircle } from 'lucide-react';
import { uploadFile, UploadResponse } from '../api/files';

const MAX_SIZE = 50 * 1024 * 1024;
const allowedTypes = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function FileUploader() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploaded, setUploaded] = useState<UploadResponse | null>(null);

  function validate(file: File): string {
    if (file.size > MAX_SIZE) return 'File is too large. Maximum size is 50MB.';
    if (!allowedTypes.includes(file.type)) return 'Unsupported file type.';
    return '';
  }

  function chooseFile(file: File) {
    setUploaded(null);
    setProgress(0);
    const validationError = validate(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      return;
    }
    setError('');
    setSelectedFile(file);
  }

  async function handleUpload() {
    if (!selectedFile) {
      setError('Choose a file first.');
      return;
    }

    try {
      setIsUploading(true);
      setError('');
      const result = await uploadFile(selectedFile, setProgress);
      setUploaded(result);
      setSelectedFile(null);
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Upload failed. Make sure the backend is running.');
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="card">
      <div
        className={`dropzone ${isDragging ? 'dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          const file = event.dataTransfer.files?.[0];
          if (file) chooseFile(file);
        }}
      >
        <CloudUpload size={52} />
        <h2>Upload files to Amazon S3</h2>
        <p>Drag and drop your document or image here, or click to browse.</p>
        <span>PDF, images, text, Word documents · Max 50MB</span>
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) chooseFile(file);
          }}
        />
      </div>

      {selectedFile && (
        <div className="fileRow">
          <div>
            <strong>{selectedFile.name}</strong>
            <p>{formatBytes(selectedFile.size)}</p>
          </div>
          <button className="ghost" onClick={() => setSelectedFile(null)} disabled={isUploading}>Remove</button>
        </div>
      )}

      {isUploading && (
        <div className="progressWrap">
          <div className="progressHeader">
            <span><Loader2 className="spin" size={16} /> Uploading...</span>
            <span>{progress}%</span>
          </div>
          <div className="progressBar"><div style={{ width: `${progress}%` }} /></div>
        </div>
      )}

      {error && (
        <div className="alert error"><XCircle size={18} /> {error}</div>
      )}

      {uploaded && (
        <div className="alert success">
          <FileCheck2 size={18} />
          <div>
            <strong>{uploaded.message}</strong>
            <p>{uploaded.originalFileName} · {formatBytes(uploaded.size)}</p>
            <a href={uploaded.url} target="_blank" rel="noreferrer">Open S3 file</a>
          </div>
        </div>
      )}

      <button className="primary" onClick={handleUpload} disabled={!selectedFile || isUploading}>
        {isUploading ? 'Uploading...' : 'Upload File'}
      </button>
    </div>
  );
}
