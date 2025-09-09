import React, { useState, useRef, ChangeEvent, KeyboardEvent, useEffect } from 'react';
import { PaperclipIcon, SendIcon, XIcon } from './icons';

interface ChatInputProps {
  onSendMessage: (text: string, image: { file: File, base64: string } | null) => void;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState<{ file: File, base64: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto'; // Reset height to allow shrinking
      textarea.style.height = `${textarea.scrollHeight}px`; // Set to content height
    }
  }, [text]);


  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage({ file, base64: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSend = () => {
    if ((text.trim() || image) && !isLoading) {
      onSendMessage(text, image);
      setText('');
      setImage(null);
      if(fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleKeyPress = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative">
      {image && (
        <div className="absolute bottom-full right-0 mb-2 p-2 bg-gray-200 rounded-lg max-w-xs">
          <div className="relative">
            <img src={image.base64} alt="Preview" className="h-24 w-auto rounded" />
            <button
              onClick={() => setImage(null)}
              className="absolute top-0 right-0 -mt-2 -mr-2 bg-red-500 text-white rounded-full p-1"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
      <div className="flex items-end gap-2 p-2 border border-gray-300 rounded-full bg-white shadow-sm focus-within:ring-2 focus-within:ring-green-500">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-2 text-gray-500 hover:text-green-600 rounded-full transition-colors"
          aria-label="إرفاق صورة"
        >
          <PaperclipIcon className="w-6 h-6" />
        </button>
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="اكتب رسالتك هنا..."
          className="flex-1 p-2 bg-transparent resize-none border-none focus:ring-0 outline-none text-gray-800 placeholder:text-gray-500"
          style={{ maxHeight: '150px', overflowY: 'auto' }}
          rows={1}
          disabled={isLoading}
        />
        <button
          onClick={handleSend}
          disabled={isLoading || (!text.trim() && !image)}
          className="p-3 bg-green-600 text-white rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-green-700 transition-colors"
          aria-label="إرسال"
        >
          <SendIcon className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
};

export default ChatInput;
