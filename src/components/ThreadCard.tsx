import { useState } from 'react'
import type { Thread } from '../types/types'
import { Link, useNavigate } from 'react-router-dom'
import { useForum } from '../context/ForumContext'
import { useUser } from '../context/UserContext'
import { getTimeAgo } from '../utils/utils';

type ThreadCardProps = {
  thread: Thread
}

const ThreadCard = ({ thread }: ThreadCardProps) => {
  const { lockThread, unlockThread, deleteThread } = useForum()
  const { currentUser } = useUser()
  const navigate = useNavigate()
  const [showActions, setShowActions] = useState(false)

  const timeAgo = getTimeAgo(thread.creationDate);
  
  // Kontrollera behörigheter
  const isCreator = currentUser?.id === thread.creator.id
  const isModerator = currentUser?.isModerator
  const canEdit = isCreator || isModerator
  const canLock = isModerator

  const handleDelete = () => {
    if (window.confirm('Är du säker på att du vill radera denna tråd?')) {
      deleteThread(thread.id)
    }
  }

  const handleLockToggle = () => {
    if (thread.locked) {
      unlockThread(thread.id)
    } else {
      lockThread(thread.id)
    }
  }

  return (
    <div className='thread-card'>
      <div className='thread-info'>
        <div className='user-icon'>
          <img src='/UserIcon.svg' alt="User" />
        </div>
        <p className='username'>{thread.creator.username}</p> 
        <p className='time-ago'>{timeAgo}</p>
        <div className='tag'><span>{thread.category}</span></div>
        
        {/* Admin/Edit knappar */}
        {canEdit && (
          <div className='thread-actions'>
            <button 
              className='actions-toggle'
              onClick={() => setShowActions(!showActions)}
            >
              ⋮
            </button>
            
            {showActions && (
              <div className='actions-menu'>
                {canLock && (
                  <button onClick={handleLockToggle}>
                    {thread.locked ? 'Lås upp' : 'Lås'}
                  </button>
                )}
                <button onClick={handleDelete}>
                  Radera
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      
      <div className='thread-title'>
        <Link to={`/threads/${thread.id}`} className='thread-link'>
          <h2>{thread.title}</h2>
          {thread.locked && <span className='locked-badge'>🔒 Låst</span>}
        </Link>
      </div>
      
      <div className='thread-body-text'>
        <p>{thread.content}</p>
        <div className='comments-count'>
          <Link to={`/threads/${thread.id}`} className='comments-info-link'>
            <div className='comments-info'>
              <img src='/bubble-chat 2.svg' alt="Comments"/>
              <p>{thread.comments.length}</p>
            </div>
          </Link>
        </div>
      </div>
      <div className='thread-border' />
    </div>
  )
}

export default ThreadCard