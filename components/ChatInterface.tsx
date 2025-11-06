
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '../types';
import { Loader } from './Loader';

interface ChatInterfaceProps {
  history: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
}

const ChatBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isModel = message.role === 'model';
    return (
        <div className={`flex ${isModel ? 'justify-start' : 'justify-end'}`}>
            <div 
                className={`max-w-xs md:max-w-md lg:max-w-lg px-4 py-3 rounded-2xl ${isModel ? 'bg-gray-700 text-gray-200 rounded-bl-none' : 'bg-indigo-600 text-white rounded-br-none'}`}
                dangerouslySetInnerHTML={{ __html: message.content.replace(/\n/g, '<br />') }}
            />
        </div>
    );
};

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ history, onSendMessage, isLoading }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [history, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full">
        <label htmlFor="chat-prompt" className="block text-sm font-medium text-gray-300 mb-2">
            Ask about this design:
        </label>
        <div className="flex-grow overflow-y-auto pr-2 space-y-4 mb-4 min-h-[200px]">
            {history.map((msg, index) => (
            <ChatBubble key={index} message={msg} />
            ))}
            {isLoading && (
            <div className="flex justify-start">
                <div className="bg-gray-700 text-gray-200 px-4 py-3 rounded-2xl rounded-bl-none flex items-center">
                    <Loader size="sm" />
                </div>
            </div>
            )}
            <div ref={messagesEndRef} />
        </div>
        <form onSubmit={handleSubmit}>
            <div className="flex gap-2">
                <input
                    id="chat-prompt"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="e.g., Where can I find a rug like that?"
                    className="flex-grow bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition"
                    disabled={isLoading}
                />
                <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-bold p-2 rounded-md transition" disabled={isLoading || !input.trim()}>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>
                </button>
            </div>
      </form>
    </div>
  );
};
