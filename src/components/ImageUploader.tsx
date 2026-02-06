'use client';

import React, { useRef } from 'react';
import { Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { RankingItem } from '@/lib/types';

interface Props {
  onUpload: (items: RankingItem[]) => void;
}

export const ImageUploader: React.FC<Props> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newItems: RankingItem[] = Array.from(files).map((file) => ({
      id: uuidv4(),
      imageUrl: URL.createObjectURL(file),
    }));

    onUpload(newItems);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="flex items-center">
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        ref={fileInputRef}
      />
      <button
        onClick={() => fileInputRef.current?.click()}
        className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-1.5"
      >
        <Upload size={16} />
        <span>添加图片</span>
      </button>
    </div>
  );
};
