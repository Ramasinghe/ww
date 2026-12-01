'use client';

import { useState, FormEvent } from 'react';

export default function UserUploadPage() {
  const [userName, setUserName] = useState('');
  const [userBio, setUserBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [savedUser, setSavedUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // 1. Prepare the data to send to the backend
    const formData = new FormData();
    formData.append('userName', userName);
    formData.append('userBio', userBio);
    if (file) formData.append('profileImage', file);

    try {
      // 2. Send to our backend API route
      const response = await fetch('/api/upload-user-data', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSavedUser(data.user); // Update UI with the saved data from the DB
      }
    } catch (error) {
      console.error("Upload failed", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">User Data & Blob Storage</h1>

      {/* UPLOAD FORM */}
      {!savedUser ? (
        <form onSubmit={handleSubmit} className="space-y-4 border p-6 rounded-lg">
          <input 
            type="text" 
            placeholder="User Name" 
            value={userName} 
            onChange={(e) => setUserName(e.target.value)} 
            className="w-full p-2 border rounded"
            required
          />
          <textarea 
            placeholder="User Bio" 
            value={userBio} 
            onChange={(e) => setUserBio(e.target.value)} 
            className="w-full p-2 border rounded"
          />
          <input 
            type="file" 
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)} 
            className="w-full"
            required
          />
          <button 
            type="submit" 
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
          >
            {loading ? 'Saving to DB & Blob...' : 'Save User Data'}
          </button>
        </form>
      ) : (
        /* DISPLAY SAVED DATA */
        <div className="border p-6 rounded-lg bg-gray-50">
          <h2 className="text-xl font-bold mb-4">Successfully Saved to Database!</h2>
          
          {/* The image is loaded directly from Vercel Blob's fast CDN */}
          <img 
            src={savedUser.profileImageUrl} 
            alt="Profile" 
            className="w-32 h-32 rounded-full object-cover mb-4 border"
          />
          
          <p><strong>Name:</strong> {savedUser.name}</p>
          <p><strong>Bio:</strong> {savedUser.bio}</p>
          <p className="text-xs text-gray-500 mt-2 break-all">
            <strong>Blob URL:</strong> {savedUser.profileImageUrl}
          </p>
        </div>
      )}
    </div>
  );
}