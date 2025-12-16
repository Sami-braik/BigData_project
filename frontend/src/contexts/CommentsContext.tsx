import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Comment, DashboardStats } from '@/types';
import { generateMockComments, getMockStats } from '@/lib/mockData';
import { useAuth } from './AuthContext';

interface CommentsContextType {
  comments: Comment[];
  stats: DashboardStats;
  isLoading: boolean;
  blockComment: (id: string) => void;
  unblockComment: (id: string) => void;
  deleteComment: (id: string) => void;
  refreshComments: () => void;
}

const CommentsContext = createContext<CommentsContextType | undefined>(undefined);

export const CommentsProvider = ({ children }: { children: ReactNode }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadComments = () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setComments(generateMockComments());
      setIsLoading(false);
    }, 800);
  };

  useEffect(() => {
    loadComments();
    
    // Simulate real-time updates with polling
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newComment: Comment = {
          id: `comment-${Date.now()}`,
          text: 'New live comment incoming!',
          userName: 'LiveUser' + Math.floor(Math.random() * 100),
          status: 'normal',
          timestamp: new Date(),
        };
        setComments(prev => [newComment, ...prev]);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const blockComment = (id: string) => {
    setComments(prev =>
      prev.map(c =>
        c.id === id
          ? { ...c, status: 'blocked' as const, blockedBy: user?.name, blockedAt: new Date() }
          : c
      )
    );
  };

  const unblockComment = (id: string) => {
    setComments(prev =>
      prev.map(c =>
        c.id === id
          ? { ...c, status: 'normal' as const, blockedBy: undefined, blockedAt: undefined }
          : c
      )
    );
  };

  const deleteComment = (id: string) => {
    setComments(prev => prev.filter(c => c.id !== id));
  };

  const stats = getMockStats(comments);

  return (
    <CommentsContext.Provider
      value={{
        comments,
        stats,
        isLoading,
        blockComment,
        unblockComment,
        deleteComment,
        refreshComments: loadComments,
      }}
    >
      {children}
    </CommentsContext.Provider>
  );
};

export const useComments = () => {
  const context = useContext(CommentsContext);
  if (!context) {
    throw new Error('useComments must be used within CommentsProvider');
  }
  return context;
};
