import { put } from '@vercel/blob';
import { NextResponse } from 'next/server';
// Import your database client (Example uses Prisma, but works for MongoDB/SQL too)
import { db } from '@/lib/db'; 

export async function POST(request: Request) {
  try {
    // 1. Parse the incoming form data (file + text data)
    const formData = await request.formData();
    const file = formData.get('profileImage') as File;
    const userName = formData.get('userName') as string;
    const userBio = formData.get('userBio') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 2. UPLOAD TO BLOB (Object Storage)
    // This uploads the file to Vercel's fast edge network
    const blob = await put(file.name, file, {
      access: 'public', // Makes the file accessible via a public URL
    });

    // 3. SAVE TO DATABASE
    // We save the TEXT data and the BLOB URL. We DO NOT save the file itself.
    const newUser = await db.user.create({
      data: {
        name: userName,
        bio: userBio,
        profileImageUrl: blob.url, // <--- THIS IS THE CONNECTION
        // blob.pathname // You can also save this if you need to delete it later
      },
    });

    // 4. Return the saved data to the frontend
    return NextResponse.json({ 
      success: true, 
      user: newUser,
      imageUrl: blob.url 
    });

  } catch (error) {
    console.error("Upload/DB Error:", error);
    return NextResponse.json({ error: 'Failed to save user data' }, { status: 500 });
  }
}