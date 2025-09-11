import React, { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForum } from '../context/ForumContext'
import { useUser } from '../context/UserContext'
import CommentForm from '../components/CommentForm'
import type { Comment, Thread } from '../types/types'
import { getTimeAgo } from '../utils/utils';

// Component for rendering individual comments with replies
const CommentItem: React.FC<{ 
  comment: Comment, 
  thread: Thread, // Lägg till thread som prop
  depth?: number 
}> = ({ comment, thread, depth = 0 }) => {
  const [showReplyForm, setShowReplyForm] = useState(false);
  const { addReply, deleteComment, editComment, markAsAnswer } = useForum();
  const { currentUser } = useUser();
  const [replyContent, setReplyContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(comment.content);

  // Kontrollera behörigheter för kommentarer
  const isCommentAuthor = currentUser?.username === comment.author;
  const isModerator = currentUser?.isModerator;
  const canEditComment = isCommentAuthor || isModerator;
  const canDeleteComment = isCommentAuthor || isModerator;
  const canMarkAsAnswer = currentUser?.id === thread.creator.id && thread.category === "QNA";

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyContent.trim()) return;

    const reply: Comment = {
      id: crypto.randomUUID(),
      threadId: thread.id,
      parentCommentId: comment.id,
      author: currentUser!.username,
      content: replyContent,
      creationDate: new Date().toISOString().split('T')[0],
      replies: []
    };

    addReply(thread.id, comment.id, reply);
    setReplyContent('');
    setShowReplyForm(false);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    editComment(thread.id, comment.id, editContent);
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Är du säker på att du vill radera denna kommentar?')) {
      deleteComment(thread.id, comment.id);
    }
  };

  const handleMarkAsAnswer = () => {
    markAsAnswer(thread.id, comment.id);
  };

  const timeAgo = getTimeAgo(comment.creationDate);

  return (
    <div className={`swedish-comment depth-${depth}`}>
      <div className="comment-main">
        <div className="comment-header">
          <div className='user-icon'>
            <img src='/UserIcon.svg' alt="User" />
          </div>
          <span className="comment-author">{comment.author}</span>
          <span className="comment-time">{timeAgo}</span>
          
          {/* Visa om detta är det markerade svaret */}
          {(thread as any).commentAnswerId === comment.id && (
            <span className="answer-badge">✅ Godkänt svar</span>
          )}
        </div>
        
        <div className="comment-content">
          {isEditing ? (
            <form onSubmit={handleEditSubmit} className="edit-form">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="edit-input"
                required
              />
              <div className="edit-actions">
                <button type="submit">Spara</button>
                <button type="button" onClick={() => setIsEditing(false)}>
                  Avbryt
                </button>
              </div>
            </form>
          ) : (
            <p>{comment.content}</p>
          )}
        </div>

        <div className="comment-actions">
          <button 
            className="reply-btn"
            onClick={() => setShowReplyForm(!showReplyForm)}
          >
            Svara
          </button>
          
          {/* Redigera/Radera knappar */}
          {canEditComment && (
            <>
              <button onClick={() => setIsEditing(!isEditing)}>
                {isEditing ? 'Avbryt' : 'Redigera'}
              </button>
              <button onClick={handleDelete}>Radera</button>
            </>
          )}
          
          {/* Markera som svar (endast för QNA-trådar och trådskaparen) */}
          {canMarkAsAnswer && (
            <button onClick={handleMarkAsAnswer}>
              Markera som svar
            </button>
          )}
        </div>

        {showReplyForm && (
          <div className="reply-form-swedish">
            <textarea
              placeholder="Delta i samtalet"
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="reply-input-swedish"
              required
            />
            <div className="reply-actions">
              <button type="button" onClick={handleReplySubmit} className="reply-submit-swedish">
                Svara
              </button>
              <button 
                type="button" 
                onClick={() => setShowReplyForm(false)}
                className="reply-cancel-swedish"
              >
                Avbryt
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Render nested replies */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="comment-replies-swedish">
          {comment.replies.map((reply) => (
            <CommentItem 
              key={reply.id} 
              comment={reply} 
              thread={thread}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const ThreadDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const { getThreadById, lockThread, unlockThread, deleteThread } = useForum()
  const { currentUser } = useUser()
  const navigate = useNavigate()
  
  const thread = getThreadById(String(id))

  if (!thread) {
    return (
      <div className='thread-detail-container'>
        <p>Tråden hittades inte</p>
      </div>
    )
  }

  // Kontrollera behörigheter för tråden
  const isCreator = currentUser?.id === thread.creator.id
  const isModerator = currentUser?.isModerator
  const canEdit = isCreator || isModerator
  const canLock = isModerator

  const handleDeleteThread = () => {
    if (window.confirm('Är du säker på att du vill radera denna tråd?')) {
      deleteThread(thread.id)
      navigate('/threads')
    }
  }

  const handleLockToggle = () => {
    if (thread.locked) {
      unlockThread(thread.id)
    } else {
      lockThread(thread.id)
    }
  }

  const timeAgo = `${Math.floor(Math.random()*60)} min sedan`;
  
  return (
    <div className='thread-detail-container'>
      {/* Back Navigation */}
      <div className='back-navigation'>
        <button onClick={() => navigate('/threads')} className='back-btn'>
          ← Tillbaka till trådar
        </button>
        
        {/* Admin Controls */}
        {canEdit && (
          <div className='admin-controls'>
            {canLock && (
              <button onClick={handleLockToggle} className='lock-btn'>
                {thread.locked ? '🔓 Lås upp' : '🔒 Lås'}
              </button>
            )}
            <button onClick={handleDeleteThread} className='delete-btn'>
              🗑️ Radera tråd
            </button>
          </div>
        )}
      </div>

      {/* Thread Header */}
      <div className='thread-detail-header'>
        <div className='thread-author-info'>
          <div className='user-icon'>
            <img src='/UserIcon.svg' alt="User" />
          </div>
          <span className='thread-author'>{thread.creator.username}</span>
          <span className='thread-time'>{timeAgo}</span>
          {thread.locked && <span className='locked-badge'>🔒 Låst</span>}
          {thread.category === "QNA" && (thread as any).isAnswered && (
            <span className='solved-badge'>✅ Löst</span>
          )}
        </div>
      </div>

      {/* Thread Content */}
      <div className='thread-detail-content'>
        <h1 className='thread-detail-title'>{thread.title}</h1>
        <p className='thread-detail-text'>{thread.content}</p>
      </div>

      {/* Thread Actions */}
      <div className='thread-detail-actions'>
        <div className='comments-info'>
          <img src='/bubble-chat 2.svg' alt="Comments"/>
          <span>{thread.comments.length} kommentarer</span>
        </div>
        <button className='share-btn'>
          <span>📤</span> Dela
        </button>
      </div>

      {/* Comment Form - Visa endast om tråden inte är låst */}
      {!thread.locked && (
        <div className='comment-form-section'>
          <CommentForm />
        </div>
      )}

      {/* Visa meddelande om tråden är låst */}
      {thread.locked && (
        <div className='thread-locked-message'>
          <p>🔒 Denna tråd är låst. Du kan inte kommentera.</p>
        </div>
      )}

      {/* Comments Section */}
      <div className='comments-section'>
        {thread.comments.length > 0 ? (
          <div className='comments-list'>
            {thread.comments.map((comment) => (
              <CommentItem 
                key={comment.id} 
                comment={comment} 
                thread={thread}
                depth={0}
              />
            ))}
          </div>
        ) : (
          <div className='no-comments'>
            <p>Inga kommentarer än</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default ThreadDetailPage