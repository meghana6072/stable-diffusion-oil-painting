
export interface Style {
  name: string;
  prompt: string;
}

export interface GeneratedImage {
  id: string;
  src: string;
  style: string;
}
