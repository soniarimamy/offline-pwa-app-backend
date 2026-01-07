export interface PDF {
  id: string;
  name: string;
  size: number;
  filename: string;
  path: string;
  url: string;
  timestamp: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePDFDTO {
  name: string;
  size: number;
  data?: string; // base64
  timestamp: string;
}
