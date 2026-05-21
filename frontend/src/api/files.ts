import axios from 'axios';

export type UploadResponse = {
  fileName: string;
  originalFileName: string;
  contentType: string;
  size: number;
  url: string;
  message: string;
};

const API_BASE_URL = 'http://localhost:8080/api/files';

export async function uploadFile(
  file: File,
  onProgress: (progress: number) => void
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await axios.post<UploadResponse>(`${API_BASE_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    },
    onUploadProgress: (event) => {
      if (!event.total) return;
      const progress = Math.round((event.loaded * 100) / event.total);
      onProgress(progress);
    }
  });

  return response.data;
}
