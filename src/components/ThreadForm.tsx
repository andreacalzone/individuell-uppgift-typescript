import { useState, type FormEvent } from "react";
import { useForum } from "../context/ForumContext";
import type { Thread, QNAThread } from "../types/types";
import { useNavigate } from "react-router-dom";
import { useUser } from "../context/UserContext";

const ThreadForm = () => {
  const { addThread } = useForum();
  const { currentUser } = useUser();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState<"general" | "QNA">("general");

  if (!currentUser) {
    return <p>Du måste vara inloggad för att skapa en tråd.</p>;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const baseThread = {
      id: crypto.randomUUID(),
      title,
      content,
      category,
      creationDate: new Date().toISOString(),
      creator: currentUser,
      comments: [],
      locked: false,
    };

    if (category === "QNA") {
      const newThread: QNAThread = {
        ...baseThread,
        category: "QNA",
        isAnswered: false,
      };
      addThread(newThread);
    } else {
      const newThread: Thread = {
        ...baseThread,
        category: "general",
      };
      addThread(newThread);
    }

    setTitle("");
    setContent("");
    setCategory("general");

    navigate("/threads");
  };

  return (
    <div className="thread-form-container">
      <h2 className="thread-form-title">Skapa ny tråd</h2>
      <form className="thread-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Titel</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="category">Kategori</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as "general" | "QNA")}
          >
            <option value="general">General</option>
            <option value="QNA">Q&A</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">Innehåll</label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>

        <button className="submit-button" type="submit">
          Skapa tråd
        </button>
      </form>
    </div>
  );
};

export default ThreadForm;
