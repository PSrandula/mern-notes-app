import React, { useEffect, useState } from "react";
import axios from "axios";
import NoteModal from "./NoteModal";
import { useLocation } from "react-router-dom";

const Home = () => {
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const location = useLocation();

  const fetchNotes = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found. Please log in");
        return;
      }
      const searchParams = new URLSearchParams(location.search);
      const search = searchParams.get("search") || "";
      const { data } = await axios.get("/api/notes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const filteredNotes = search
        ? data.filter(
            (note) =>
              note.title.toLowerCase().includes(search.toLowerCase()) ||
              note.description.toLowerCase().includes(search.toLowerCase())
          )
        : data;
      setNotes(filteredNotes);
    } catch (err) {
      setError("Failed to fetch notes");
    }
  };

  const handleEdit = (note) => {
    setEditNote(note);
    setIsModalOpen(true);
  };

  const handleSaveNote = (newNote) => {
    if (editNote) {
      setNotes(notes.map((note) => (note._id === newNote._id ? newNote : note)));
    } else {
      setNotes([...notes, newNote]);
    }
    setEditNote(null);
    setIsModalOpen(false);
  };

  const handleDelete = async (id) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setError("No authentication token found. Please log in");
        return;
      }
      await axios.delete(`/api/notes/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotes(notes.filter((note) => note._id !== id));
    } catch (err) {
      setError("Failed to delete note");
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [location.search]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 via-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 py-8 shadow-lg">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold text-white mb-2">My Notes</h1>
          <p className="text-purple-200">Manage your thoughts and ideas</p>
        </div>
      </div>

      {/* Main */}
      <div className="container mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 bg-gradient-to-r from-red-500 to-pink-500 text-white p-4 rounded-lg shadow-lg text-center">
            {error}
          </div>
        )}

        <NoteModal
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setEditNote(null);
          }}
          note={editNote}
          onSave={handleSaveNote}
        />

        {/* Floating Add Button */}
        <button
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-8 right-8 w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-500 text-white text-3xl rounded-full shadow-2xl hover:from-green-600 hover:to-emerald-600 border-2 border-white hover:scale-110 transition-all duration-300 flex items-center justify-center z-10"
        >
          +
        </button>

        {/* Notes Grid */}
        {notes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {notes.map((note, index) => (
              <div
                key={note._id}
                className="bg-white bg-opacity-80 backdrop-blur-md rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105 border-l-4"
                style={{
                  borderLeftColor: [
                    '#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'
                  ][index % 6],
                }}
              >
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-800 mb-3 line-clamp-2">
                    {note.title}
                  </h3>
                  <p className="text-gray-700 mb-4 line-clamp-4 leading-relaxed">
                    {note.description}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    {new Date(note.updatedAt).toLocaleString()}
                  </p>

                  {/* Edit/Delete Buttons */}
                  <div className="flex space-x-3">
                   <button
  onClick={() => handleEdit(note)}
  className="flex-1 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 text-white px-4 py-2 rounded-lg hover:from-blue-500 hover:to-blue-700 transition-all duration-300 font-medium shadow-lg"
>
  Edit
</button>
<button
  onClick={() => handleDelete(note._id)}
  className="flex-1 bg-gradient-to-r from-red-400 via-red-500 to-red-600 text-white px-4 py-2 rounded-lg hover:from-red-500 hover:to-red-700 transition-all duration-300 font-medium shadow-lg"
>
  Delete
</button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center mt-16">
            <div className="bg-white bg-opacity-80 backdrop-blur-md rounded-2xl p-8 max-w-md mx-auto border-2 border-purple-200 shadow-lg">
              <div className="w-20 h-20 bg-gradient-to-r from-purple-400 to-blue-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-white">📝</span>
              </div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-2">No Notes Yet</h3>
              <p className="text-gray-600 mb-4">Create your first note by clicking the + button below</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-blue-600 transition-all duration-300"
              >
                Create First Note
              </button>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-4 rounded-lg shadow-lg">
            <p className="text-gray-300">Total Notes: {notes.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
