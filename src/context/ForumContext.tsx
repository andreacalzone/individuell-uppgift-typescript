import React, { createContext, useContext, useEffect, useState } from "react";
import type { Thread, Comment, QNAThread, User } from "../types/types";
import { saveToStorage, loadFromStorage } from "../utils/storage";
import { useUser } from "./UserContext";

// Förbjudna ord
const forbiddenWords = ["idiot", "skit", "fuck"];

type ForumContextType = {
  threads: Thread[];
  addThread: (thread: Thread) => void;
  addComment: (threadId: string, comment: Comment) => void;
  addReply: (threadId: string, parentCommentId: string, reply: Comment) => void;
  lockThread: (threadId: string) => void;
  unlockThread: (threadId: string) => void;
  editThread: (threadId: string, newContent: string) => void;
  editComment: (threadId: string, commentId: string, newContent: string) => void; // NY
  deleteThread: (threadId: string) => void;
  deleteComment: (threadId: string, commentId: string) => void;
  markAsAnswer: (threadId: string, commentId: string) => void;
  getThreadById: (id: string) => Thread | undefined;
};

const ForumContext = createContext<ForumContextType | undefined>(undefined);

export const ForumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { currentUser } = useUser();
  const [threads, setThreads] = useState<Thread[]>(() => {
    const stored = loadFromStorage<Thread[]>("threads", []);
    return stored;
  });

  useEffect(() => {
    saveToStorage("threads", threads);
  }, [threads]);

  const hasPermission = (thread: Thread, user: User | null) => {
    if (!user) return false;
    return thread.creator.id === user.id || user.isModerator;
  };

  const hasCommentPermission = (comment: Comment, user: User | null) => {
  if (!user) return false;
  return comment.author === user.id || user.isModerator;
};

  // ✅ Lägga till tråd
  const addThread = (thread: Thread) => {
    if (!currentUser) return;
    setThreads((prev) => [...prev, thread]);
  };

  // ✅ Lägg till kommentar (med censur)
  const addComment = (threadId: string, comment: Comment) => {
    if (!currentUser) return;

    const censoredContent = forbiddenWords.reduce(
      (content, word) => content.replace(new RegExp(word, "gi"), "***"),
      comment.content
    );

    const censoredComment = { ...comment, content: censoredContent };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, comments: [...t.comments, { ...censoredComment, replies: [] }] } : t
      )
    );
  };

  // ✅ Lägg till reply (nested)
  const addReply = (threadId: string, parentCommentId: string, reply: Comment) => {
    if (!currentUser) return;

    const censoredContent = forbiddenWords.reduce(
      (content, word) => content.replace(new RegExp(word, "gi"), "***"),
      reply.content
    );
    const censoredReply = { ...reply, content: censoredContent };

    const addReplyToComment = (comments: Comment[]): Comment[] => {
      return comments.map((comment) => {
        if (comment.id === parentCommentId) {
          return {
            ...comment,
            replies: [...(comment.replies || []), { ...censoredReply, replies: [] }]
          };
        } else if (comment.replies && comment.replies.length > 0) {
          return {
            ...comment,
            replies: addReplyToComment(comment.replies)
          };
        }
        return comment;
      });
    };

    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, comments: addReplyToComment(t.comments) } : t
      )
    );
  };

  // ✅ Lås/öppna tråd (endast moderator)
  const lockThread = (threadId: string) => {
    if (!currentUser?.isModerator) return;
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, locked: true } : t))
    );
  };

  const unlockThread = (threadId: string) => {
    if (!currentUser?.isModerator) return;
    setThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, locked: false } : t))
    );
  };

  // ✅ Editera tråd (skapare eller moderator)
  const editThread = (threadId: string, newContent: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId && hasPermission(t, currentUser)
          ? { ...t, content: newContent }
          : t
      )
    );
  };

  // ✅ Radera tråd (skapare eller moderator)
  const deleteThread = (threadId: string) => {
    setThreads((prev) => prev.filter((t) => !(t.id === threadId && hasPermission(t, currentUser))));
  };

  // ✅ Radera kommentar (skapare eller moderator)
  const deleteComment = (threadId: string, commentId: string) => {
  const removeComment = (comments: Comment[]): Comment[] => {
    return comments
      .filter((c) => {
        const thread = threads.find(t => t.id === threadId);
        const comment = thread?.comments.find(com => com.id === commentId);
        return !(c.id === commentId && hasCommentPermission(comment!, currentUser));
      })
      .map((c) => ({
        ...c,
        replies: c.replies ? removeComment(c.replies) : []
      }));
  };

  setThreads((prev) =>
    prev.map((t) => (t.id === threadId ? { ...t, comments: removeComment(t.comments) } : t))
  );
};

// ✅ Editera kommentar (skapare eller moderator)
const editComment = (threadId: string, commentId: string, newContent: string) => {
  const editCommentRecursive = (comments: Comment[]): Comment[] => {
    return comments.map((c) => {
      if (c.id === commentId && hasCommentPermission(c, currentUser)) {
        return { ...c, content: newContent };
      } else if (c.replies && c.replies.length > 0) {
        return { ...c, replies: editCommentRecursive(c.replies) };
      }
      return c;
    });
  };

  setThreads((prev) =>
    prev.map((t) =>
      t.id === threadId ? { ...t, comments: editCommentRecursive(t.comments) } : t
    )
  );
};

  // ✅ Markera kommentar som svar (endast QNA och skaparen av tråden)
  const markAsAnswer = (threadId: string, commentId: string) => {
  setThreads((prev) =>
    prev.map((t) => {
      if (t.id === threadId && 
          t.category === "QNA" && 
          currentUser?.id === t.creator.id) {
        const qnaThread: QNAThread = {
          ...t,
          category: "QNA",
          isAnswered: true,
          commentAnswerId: commentId
        };
        return qnaThread;
      }
      return t;
    })
  );
};

  const getThreadById = (id: string) => threads.find((t) => t.id === id);

  return (
    <ForumContext.Provider
      value={{
        threads,
        addThread,
        addComment,
        addReply,
        lockThread,
        unlockThread,
        editThread,
        editComment,
        deleteThread,
        deleteComment,
        markAsAnswer,
        getThreadById
      }}
    >
      {children}
    </ForumContext.Provider>
  );
};

export const useForum = () => {
  const context = useContext(ForumContext);
  if (!context) throw new Error("useForum must be used inside ForumProvider");
  return context;
};
