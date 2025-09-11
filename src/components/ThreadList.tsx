import ThreadCard from './ThreadCard'
import { useForum } from '../context/ForumContext'

const ThreadList = () => {
  const { threads } = useForum()

  
  const sortedThreads = [...threads].sort((a, b) => 
    new Date(b.creationDate).getTime() - new Date(a.creationDate).getTime()
  )

  return (
    <div className='thread-list-container'>
      {sortedThreads.map((thread) => (
        <ThreadCard key={thread.id} thread={thread}/>
      ))}
    </div>
  )
}

export default ThreadList